import { jest } from '@jest/globals';
import { mockDeep } from 'jest-mock-extended';

// Mock Prisma
const prismaMock = mockDeep();
jest.unstable_mockModule('../../src/prisma.js', () => ({
    __esModule: true,
    default: prismaMock,
    prisma: prismaMock
}));

// Mock Cache
jest.unstable_mockModule('../../src/utils/cache.js', () => ({
    invalidateCache: jest.fn().mockResolvedValue(true)
}));

const { createRegistration } = await import('../../src/controllers/registrationController.js');

describe('Registration Controller', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        jest.clearAllMocks();
        mockReq = {
            body: {},
            user: { id: 1 },
            app: {
                get: jest.fn().mockReturnValue({
                    to: jest.fn().mockReturnThis(),
                    emit: jest.fn()
                })
            }
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        mockNext = jest.fn();
    });

    describe('createRegistration', () => {
        it('should return 400 if registration is closed (Overselling Prevention / Registration Window Closed)', async () => {
            // Mock system settings indicating registration is closed
            prismaMock.systemSettings.findFirst.mockResolvedValue({
                isRegistrationOpen: false
            });

            await createRegistration(mockReq, mockRes, mockNext);

            expect(prismaMock.systemSettings.findFirst).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: false,
                    message: 'Registration is currently closed'
                })
            );
        });

        it('should return 400 if user already registered', async () => {
            // Registration is open
            prismaMock.systemSettings.findFirst.mockResolvedValue({
                isRegistrationOpen: true
            });

            // Mock existing registration
            prismaMock.registration.findFirst.mockResolvedValue({
                id: 'reg-123',
                userId: 1,
                registrationStatus: 'confirmed'
            });

            await createRegistration(mockReq, mockRes, mockNext);

            expect(prismaMock.registration.findFirst).toHaveBeenCalledWith({
                where: {
                    userId: 1,
                    registrationStatus: { not: 'cancelled' }
                }
            });
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: false,
                    message: 'You have already registered for the ceremony'
                })
            );
        });

        it('should successfully create a new registration', async () => {
            // Registration is open
            prismaMock.systemSettings.findFirst.mockResolvedValue({
                isRegistrationOpen: true
            });

            // No existing registration
            prismaMock.registration.findFirst.mockResolvedValue(null);

            // Mock create result
            prismaMock.registration.create.mockResolvedValue({
                id: 'new-reg-123',
                userId: 1,
                guestCount: 2,
                registrationStatus: 'confirmed',
                user: { fullName: 'Test User', studentId: 'GC123' }
            });

            mockReq.body = {
                parentName: 'Father Name',
                parentName2: 'Mother Name'
            };

            await createRegistration(mockReq, mockRes, mockNext);

            expect(prismaMock.registration.create).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: true,
                    message: 'Registration created successfully'
                })
            );
            
            // Verify Socket.io was called
            expect(mockReq.app.get).toHaveBeenCalledWith('io');
        });
    });
});
