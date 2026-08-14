import { PrismaClient } from '@prisma/client';
import { sendRefundEmail } from '../utils/emailService.js';

const prisma = new PrismaClient();

/**
 * Get all registrations with refund status
 */
export const getRefundStatus = async (req, res, next) => {
    try {
        const registrations = await prisma.registration.findMany({
            where: {
                registrationStatus: 'confirmed',
                user: { campus: req.user.campus }
            },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        studentId: true,
                        major: true,
                        payments: {
                            where: {
                                paymentType: 'gown_rental',
                                status: { in: ['completed', 'pending'] }
                            },
                            select: {
                                id: true,
                                amount: true,
                                transactionId: true,
                                status: true,
                                paymentType: true,
                                paymentMethod: true,
                                receiptUrl: true,
                                createdAt: true
                            }
                        },
                        gownCollections: {
                            orderBy: { createdAt: 'desc' },
                            take: 1
                        }
                    }
                }
            }
        });

        // Calculate refundable amount for each registration
        const data = registrations.map(reg => {
            const gownPayment = reg.user.payments.find(p => p.status === 'completed');
            const gownCollection = reg.user.gownCollections[0];
            
            // Refundable amount is either the deposit amount from collection record or the actual paid amount
            // We cap it at the deposit amount to ensure we only refund the gown part if they paid for other things
            const depositLimit = gownCollection ? gownCollection.depositAmount : 500000;
            
            return {
                ...reg,
                refundableAmount: gownPayment ? Math.min(gownPayment.amount, depositLimit) : 0,
                gownPaymentDetails: gownPayment || null
            };
        });

        res.status(200).json({
            success: true,
            data: data
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Process a refund for a registration
 */
export const processRefund = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { refundAmount, refundDate } = req.body;

        const existingRegistration = await prisma.registration.findUnique({
            where: { id },
            include: { user: { select: { campus: true } } }
        });

        if (!existingRegistration) {
            return res.status(404).json({ success: false, message: 'Registration not found' });
        }

        if (existingRegistration.user.campus !== req.user.campus) {
            return res.status(403).json({ success: false, message: 'Not authorized to process refund for another campus' });
        }

        const registration = await prisma.registration.update({
            where: { id },
            data: {
                isDepositRefunded: true,
                refundAmount: parseInt(refundAmount) || 0,
                refundDate: refundDate ? new Date(refundDate) : new Date()
            },
            include: { user: true }
        });

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to(registration.userId).emit('refund:processed', {
                amount: registration.refundAmount,
                timestamp: registration.refundDate
            });
            io.to(`ceremony_${req.user.campus}`).emit('finance:refund_processed', {
                registrationId: registration.id,
                amount: registration.refundAmount
            });
        }

        // Send Email Notification
        if (registration.user && registration.user.email) {
            await sendRefundEmail({
                email: registration.user.email,
                fullName: registration.user.fullName,
                amount: registration.refundAmount,
                studentId: registration.user.studentId
            });
        }

        res.status(200).json({
            success: true,
            message: 'Refund processed successfully',
            data: registration
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Bulk process refunds
 */
export const bulkProcessRefunds = async (req, res, next) => {
    try {
        const { registrationIds } = req.body;

        if (!Array.isArray(registrationIds) || registrationIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'registrationIds array is required'
            });
        }

        // Fetch all registrations and nested records in 1 query
        const registrations = await prisma.registration.findMany({
            where: {
                id: { in: registrationIds },
                isDepositRefunded: false,
                user: { campus: req.user.campus }
            },
            include: {
                user: {
                    include: {
                        payments: {
                            where: { paymentType: 'gown_rental', status: 'completed' }
                        },
                        gownCollections: {
                            orderBy: { createdAt: 'desc' },
                            take: 1
                        }
                    }
                }
            }
        });

        const updates = [];
        const results = [];

        for (const reg of registrations) {
            if (!reg.isDepositRefunded) {
                const gownPayment = reg.user.payments.find(p => p.status === 'completed');
                const gownCollection = reg.user.gownCollections[0];
                const depositLimit = gownCollection ? gownCollection.depositAmount : 500000;
                
                const refundAmount = gownPayment ? Math.min(gownPayment.amount, depositLimit) : 0;

                updates.push(
                    prisma.registration.update({
                        where: { id: reg.id },
                        data: {
                            isDepositRefunded: true,
                            refundAmount: refundAmount,
                            refundDate: new Date()
                        }
                    })
                );
            }
        }

        // Execute all updates in a single transaction
        if (updates.length > 0) {
            const updatedRegistrations = await prisma.$transaction(updates);
            results.push(...updatedRegistrations);
        }

        // Emit real-time update for bulk
        const io = req.app.get('io');
        if (io) {
            results.forEach(res => {
                io.to(res.userId).emit('refund:processed', {
                    amount: res.refundAmount,
                    timestamp: res.refundDate
                });
            });
            io.to(`ceremony_${req.user.campus}`).emit('finance:bulk_refunds', { count: results.length });
        }

        // Send Email Notifications
        for (const reg of registrations) {
            const updatedReg = results.find(r => r.id === reg.id);
            if (updatedReg && reg.user && reg.user.email) {
                // Send email asynchronously without blocking the response
                sendRefundEmail({
                    email: reg.user.email,
                    fullName: reg.user.fullName,
                    amount: updatedReg.refundAmount,
                    studentId: reg.user.studentId
                }).catch(err => console.error('Failed to send refund email:', err));
            }
        }

        res.status(200).json({
            success: true,
            message: `Processed ${results.length} refunds successfully`,
            data: results
        });
    } catch (error) {
        next(error);
    }
};
