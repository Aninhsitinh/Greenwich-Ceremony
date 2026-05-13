import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';

/**
 * @desc    Xử lý quét mã QR để lấy đồ (Lễ phục + Vòng tay/Giấy mời)
 * @route   POST /api/scan/logistics
 * @access  Private (Staff, Admin)
 */
export const scanLogistics = async (req, res, next) => {
    try {
        const { userId, studentId } = req.body;
        
        if (!userId && !studentId) {
            return res.status(400).json(formatResponse(false, 'Missing userId or studentId'));
        }

        // Tìm User
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { id: userId },
                    { studentId: studentId }
                ]
            }
        });

        if (!user) {
            return res.status(404).json(formatResponse(false, 'Student not found'));
        }

        // 1. Cập nhật Registration (Vòng tay & Giấy mời)
        const registration = await prisma.registration.findFirst({
            where: { userId: user.id }
        });

        if (registration) {
            await prisma.registration.update({
                where: { id: registration.id },
                data: {
                    invitationCollected: true,
                    wristbandCollected: true,
                    collectionConfirmedAt: new Date(),
                    collectionConfirmedById: req.user.id
                }
            });
        }

        // 2. Cập nhật GownCollection (Lễ phục)
        const gown = await prisma.gownCollection.findFirst({
            where: { 
                userId: user.id,
                status: { not: 'returned' }
            },
            orderBy: { createdAt: 'desc' }
        });

        let gownStatus = 'Not found';
        if (gown) {
            await prisma.gownCollection.update({
                where: { id: gown.id },
                data: {
                    status: 'collected',
                    collectionDate: new Date()
                }
            });
            gownStatus = 'Collected';

            // Cập nhật journey status
            await prisma.user.update({
                where: { id: user.id },
                data: { journeyGownCollected: true }
            });
        }

        // Emit real-time update to student
        const io = req.app.get('io');
        if (io) {
            io.to(user.id).emit('logistics:collected', {
                invitation: true,
                wristband: true,
                gown: gownStatus
            });
        }

        res.status(200).json(formatResponse(true, 'Logistics (Gown & Wristband) updated successfully', {
            student: {
                fullName: user.fullName,
                studentId: user.studentId,
                major: user.major
            },
            logistics: {
                invitation: true,
                wristband: true,
                gown: gownStatus
            }
        }));
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Xử lý quét mã QR để trả đồ (Lễ phục) - Quick Return
 * @route   POST /api/scan/return
 * @access  Private (Staff, Admin)
 */
export const scanReturn = async (req, res, next) => {
    try {
        const { userId, studentId } = req.body;

        if (!userId && !studentId) {
            return res.status(400).json(formatResponse(false, 'Missing userId or studentId'));
        }

        // Tìm User
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { id: userId },
                    { studentId: studentId }
                ]
            }
        });

        if (!user) {
            return res.status(404).json(formatResponse(false, 'Student not found'));
        }

        // Tìm Gown để trả
        const gown = await prisma.gownCollection.findFirst({
            where: { 
                userId: user.id,
                status: 'collected'
            },
            orderBy: { createdAt: 'desc' }
        });

        if (!gown) {
            return res.status(400).json(formatResponse(false, 'No unreturned gown found for this student. Are you sure they collected it?'));
        }

        await prisma.gownCollection.update({
            where: { id: gown.id },
            data: {
                status: 'returned',
                returnDate: new Date()
            }
        });

        res.status(200).json(formatResponse(true, 'Gown returned successfully. Process complete.', {
            student: {
                fullName: user.fullName,
                studentId: user.studentId
            }
        }));
    } catch (error) {
        next(error);
    }
};
