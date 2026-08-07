import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';
import jwt from 'jsonwebtoken';
import { invalidateCache } from '../utils/cache.js';

/**
 * @desc    Xử lý quét mã QR để lấy đồ (Lễ phục + Vòng tay/Giấy mời)
 * @route   POST /api/scan/logistics
 * @access  Private (Staff, Admin)
 */
export const scanLogistics = async (req, res, next) => {
    try {
        const { userId, studentId, size } = req.body;
        
        if (!userId && !studentId) {
            return res.status(400).json(formatResponse(false, 'Missing userId or studentId'));
        }

        let resolvedUserId = userId;

        // If the scanned studentId is actually a ticket number or dynamic JWT, resolve it
        let finalTicketNumber = studentId;
        if (finalTicketNumber && finalTicketNumber.startsWith('eyJ')) {
            try {
                const decoded = jwt.verify(finalTicketNumber, process.env.JWT_SECRET);
                if (decoded && decoded.ticketNumber) {
                    finalTicketNumber = decoded.ticketNumber;
                }
            } catch (err) {
                // Ignore JWT decoding error here and treat as raw text
            }
        }

        if (finalTicketNumber && (finalTicketNumber.startsWith('GRAD-') || finalTicketNumber.startsWith('TICKET-'))) {
            const ticket = await prisma.ticket.findUnique({
                where: { ticketNumber: finalTicketNumber }
            });
            if (ticket) {
                resolvedUserId = ticket.userId;
            }
        }

        // Build dynamic search criteria to prevent Prisma crash on undefined/null values
        const searchConditions = [];
        if (resolvedUserId) searchConditions.push({ id: resolvedUserId });
        if (studentId) searchConditions.push({ studentId: studentId });

        // Tìm User
        const user = await prisma.user.findFirst({
            where: {
                AND: [
                    { OR: searchConditions },
                    { campus: req.user.campus }
                ]
            }
        });

        if (!user) {
            return res.status(404).json(formatResponse(false, 'Student not found'));
        }

        // 1. Tìm hoặc tạo GownCollection record
        let gown = await prisma.gownCollection.findFirst({
            where: { 
                userId: user.id,
                status: { not: 'returned' }
            },
            orderBy: { createdAt: 'desc' }
        });

        const collectionData = {
            invitationCollected: true,
            wristbandCollected: true,
            status: 'collected',
            collectionDate: new Date(),
            collectionConfirmedAt: new Date(),
            collectionConfirmedById: req.user.id
        };

        if (gown) {
            gown = await prisma.gownCollection.update({
                where: { id: gown.id },
                data: collectionData
            });
        } else {
            // Lấy registrationId từ bảng Registration
            const registration = await prisma.registration.findFirst({
                where: { userId: user.id }
            });

            if (!registration) {
                return res.status(400).json(formatResponse(false, 'Student must register first'));
            }

            gown = await prisma.gownCollection.create({
                data: {
                    userId: user.id,
                    registrationId: registration.id,
                    size: size || 'M', // Fallback to M if not provided
                    ...collectionData,
                    scheduledDate: new Date(),
                    depositAmount: 500000,
                    depositPaid: false
                }
            });
        }

        // Cập nhật journey status cho User
        await prisma.user.update({
            where: { id: user.id },
            data: { journeyGownCollected: true }
        });

        let gownStatus = 'Collected';

        // Emit real-time update to student
        const io = req.app.get('io');
        if (io) {
            io.to(user.id).emit('logistics:collected', {
                invitation: true,
                wristband: true,
                gown: gownStatus
            });
        }

        // Invalidate dashboard statistics cache
        await invalidateCache('staff:dashboard_stats');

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

        let resolvedUserId = userId;

        // If the scanned studentId is actually a ticket number or dynamic JWT, resolve it
        let finalTicketNumber = studentId;
        if (finalTicketNumber && finalTicketNumber.startsWith('eyJ')) {
            try {
                const decoded = jwt.verify(finalTicketNumber, process.env.JWT_SECRET);
                if (decoded && decoded.ticketNumber) {
                    finalTicketNumber = decoded.ticketNumber;
                }
            } catch (err) {
                // Ignore JWT decoding error here and treat as raw text
            }
        }

        if (finalTicketNumber && (finalTicketNumber.startsWith('GRAD-') || finalTicketNumber.startsWith('TICKET-'))) {
            const ticket = await prisma.ticket.findUnique({
                where: { ticketNumber: finalTicketNumber }
            });
            if (ticket) {
                resolvedUserId = ticket.userId;
            }
        }

        // Build dynamic search criteria to prevent Prisma crash on undefined/null values
        const searchConditions = [];
        if (resolvedUserId) searchConditions.push({ id: resolvedUserId });
        if (studentId) searchConditions.push({ studentId: studentId });

        // Tìm User
        const user = await prisma.user.findFirst({
            where: {
                AND: [
                    { OR: searchConditions },
                    { campus: req.user.campus }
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

        // Invalidate dashboard statistics cache
        await invalidateCache('staff:dashboard_stats');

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
