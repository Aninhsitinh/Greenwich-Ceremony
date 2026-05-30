import { jest } from '@jest/globals';
import { mockDeep } from 'jest-mock-extended';
import bcrypt from 'bcryptjs';

// Mock Prisma
const prismaMock = mockDeep();
jest.unstable_mockModule('../../src/prisma.js', () => ({
    __esModule: true,
    default: prismaMock,
    prisma: prismaMock
}));

// Mock JWT
jest.unstable_mockModule('../../src/config/jwt.js', () => ({
    generateToken: jest.fn().mockReturnValue('mocked-jwt-token')
}));

// Import dynamically after mocks
const { login } = await import('../../src/controllers/authController.js');

describe('Auth Controller', () => {
    let mockReq;
    let mockRes;
    let mockNext;

    beforeEach(() => {
        jest.clearAllMocks();
        mockReq = {
            body: {}
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        mockNext = jest.fn();
    });

    describe('login', () => {
        it('should return 400 if email or password is missing', async () => {
            mockReq.body = { email: 'test@example.com' }; // missing password

            await login(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, message: 'Please provide email and password' })
            );
        });

        it('should return 401 if user is not found', async () => {
            mockReq.body = { email: 'nonexistent@example.com', password: 'password123' };
            prismaMock.user.findFirst.mockResolvedValue(null);

            await login(mockReq, mockRes, mockNext);

            expect(prismaMock.user.findFirst).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, message: 'Invalid credentials' })
            );
        });

        it('should return 401 if password does not match', async () => {
            mockReq.body = { email: 'test@example.com', password: 'wrongpassword' };
            
            const hashedPassword = await bcrypt.hash('correctpassword', 10);
            prismaMock.user.findFirst.mockResolvedValue({
                id: 1,
                email: 'test@example.com',
                password: hashedPassword,
                status: 'active'
            });

            await login(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, message: 'Invalid credentials' })
            );
        });

        it('should return 403 if account is inactive', async () => {
            mockReq.body = { email: 'test@example.com', password: 'password123' };
            
            const hashedPassword = await bcrypt.hash('password123', 10);
            prismaMock.user.findFirst.mockResolvedValue({
                id: 1,
                email: 'test@example.com',
                password: hashedPassword,
                status: 'inactive'
            });

            await login(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, message: 'Account is inactive or suspended' })
            );
        });

        it('should successfully log in an active user with correct credentials', async () => {
            mockReq.body = { email: 'test@example.com', password: 'password123' };
            
            const hashedPassword = await bcrypt.hash('password123', 10);
            prismaMock.user.findFirst.mockResolvedValue({
                id: 1,
                studentId: 'GCS12345',
                email: 'test@example.com',
                fullName: 'Test User',
                password: hashedPassword,
                status: 'active',
                role: 'student'
            });

            await login(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(
                expect.objectContaining({
                    success: true,
                    data: expect.objectContaining({
                        token: 'mocked-jwt-token',
                        user: expect.objectContaining({ email: 'test@example.com' })
                    })
                })
            );
        });
    });
});
