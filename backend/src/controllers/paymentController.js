import prisma from '../prisma.js';
import { formatResponse, generateOTP } from '../utils/helpers.js';
import { sendPaymentOTP, sendPaymentReceiptEmail } from '../utils/emailService.js';
import { invalidateCache } from '../utils/cache.js';

// @desc    Create a new payment
// @route   POST /api/payments
// @access  Private
export const createPayment = async (req, res, next) => {
    try {
        const { amount, paymentType, paymentMethod, transactionId, status, items, notes, receiptUrl } = req.body;

        // Ràng buộc quy trình: Sinh viên chỉ được thanh toán thành công 1 lần cho mỗi loại dịch vụ
        const existingCompletedPayment = await prisma.payment.findFirst({
            where: {
                userId: req.user.id,
                paymentType,
                status: 'completed'
            }
        });

        if (existingCompletedPayment) {
            return res.status(400).json(
                formatResponse(false, 'You have already completed the payment for this service.')
            );
        }

        const payment = await prisma.payment.create({
            data: {
                userId: req.user.id,
                amount,
                paymentType,
                paymentMethod,
                transactionId,
                status: status || 'pending',
                receiptUrl: receiptUrl || null,
                items: items || [],
                notes,
            }
        });

        // Invalidate dashboard/mc overview stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');

        res.status(201).json(
            formatResponse(true, 'Payment created successfully', { payment })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Send Payment OTP
// @route   POST /api/payments/otp
// @access  Public
export const sendOTP = async (req, res, next) => {
    try {
        const { email, amount, provider } = req.body;

        if (!email) {
            return res.status(400).json(formatResponse(false, 'Email is required'));
        }

        const otp = generateOTP(6);

        await sendPaymentOTP({
            email,
            otp,
            amount: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0),
            provider: provider || 'Card Payment'
        });

        res.status(200).json(
            formatResponse(true, 'OTP sent successfully')
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get my payments
// @route   GET /api/payments/my-payments
// @access  Private
export const getMyPayments = async (req, res, next) => {
    try {
        const payments = await prisma.payment.findMany({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' }
        });

        const totalPaid = payments
            .filter(p => p.status === 'completed')
            .reduce((sum, p) => sum + p.amount, 0);

        const pendingAmount = payments
            .filter(p => p.status === 'pending')
            .reduce((sum, p) => sum + p.amount, 0);

        const mappedPayments = payments;

        res.status(200).json(
            formatResponse(true, 'Payments retrieved successfully', {
                payments: mappedPayments,
                summary: {
                    totalPaid,
                    pendingAmount,
                    paymentCount: payments.length
                }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Private
export const getPaymentById = async (req, res, next) => {
    try {
        // Always include user so campus check below doesn't crash
        const payment = await prisma.payment.findUnique({
            where: { id: req.params.id },
            include: { user: { select: { id: true, campus: true } } }
        });

        if (!payment) {
            return res.status(404).json(
                formatResponse(false, 'Payment not found')
            );
        }

        // Check ownership & campus
        if (req.user.role === 'student' && payment.userId !== req.user.id) {
            return res.status(403).json(
                formatResponse(false, 'Not authorized to view this payment')
            );
        }
        
        if (req.user.role !== 'student' && payment.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to view payment from another campus'));
        }

        res.status(200).json(
            formatResponse(true, 'Payment retrieved successfully', { payment })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update payment status (Admin/Staff)
// @route   PUT /api/payments/:id
// @access  Private (Admin, Staff)
export const updatePaymentStatus = async (req, res, next) => {
    try {
        const { status, transactionId, receiptUrl } = req.body;

        const payment = await prisma.payment.findUnique({
            where: { id: req.params.id },
            include: { user: true }
        });

        if (!payment) {
            return res.status(404).json(
                formatResponse(false, 'Payment not found')
            );
        }

        if (payment.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to modify payment from another campus'));
        }

        const updatedData = {};
        if (status) updatedData.status = status;
        if (transactionId) updatedData.transactionId = transactionId;
        if (receiptUrl) updatedData.receiptUrl = receiptUrl;

        const updatedPayment = await prisma.payment.update({
            where: { id: payment.id },
            data: updatedData
        });

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to(payment.userId).emit('payment:updated', updatedPayment);
            if (status === 'completed') {
                io.to(`ceremony_${req.user.campus}`).emit('payment:completed', {
                    userId: payment.userId,
                    amount: payment.amount,
                    timestamp: new Date()
                });
            }
        }

        // ✅ Nếu status chuyển sang 'completed', cập nhật journeyPaymentCompleted cho User
        if (status === 'completed' && payment.status !== 'completed') {
            await prisma.user.update({
                where: { id: payment.userId },
                data: { journeyPaymentCompleted: true }
            });

            // Send Email Notification
            if (payment.user && payment.user.email) {
                await sendPaymentReceiptEmail({
                    email: payment.user.email,
                    fullName: payment.user.fullName,
                    amount: payment.amount,
                    paymentType: payment.paymentType,
                    paymentMethod: payment.paymentMethod,
                    transactionId: transactionId || payment.transactionId,
                    studentId: payment.user.studentId
                });
            }
        }

        // Invalidate dashboard/mc overview stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');

        res.status(200).json(
            formatResponse(true, 'Payment status updated successfully', { payment: updatedPayment })
        );
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'Payment not found'));
        }
        next(error);
    }
};

// @desc    Get all payments (Admin/Staff)
// @route   GET /api/payments
// @access  Private (Admin, Staff)
export const getAllPayments = async (req, res, next) => {
    try {
        const { status, paymentType, page = 1, limit = 20 } = req.query;
        const parsedLimit = parseInt(limit);
        const parsedPage = parseInt(page);

        const where = {};
        if (status) where.status = status;
        if (paymentType) where.paymentType = paymentType;
        
        if (req.user && req.user.campus) {
            where.user = { campus: req.user.campus };
        }

        const payments = await prisma.payment.findMany({
            where,
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true }
                }
            },
            take: parsedLimit,
            skip: (parsedPage - 1) * parsedLimit,
            orderBy: { createdAt: 'desc' }
        });

        const count = await prisma.payment.count({ where });

        // Calculate totals using aggregations scoped to campus
        const totals = await prisma.payment.groupBy({
            by: ['status'],
            where,
            _sum: { amount: true },
            _count: { id: true }
        });

        const completedStats = totals.find(t => t.status === 'completed') || { _sum: { amount: 0 }, _count: { id: 0 } };
        const pendingStats = totals.find(t => t.status === 'pending') || { _sum: { amount: 0 }, _count: { id: 0 } };

        const mappedPayments = payments;

        res.status(200).json(
            formatResponse(true, 'Payments retrieved successfully', {
                payments: mappedPayments,
                totalPages: Math.ceil(count / parsedLimit),
                currentPage: parsedPage,
                total: count,
                summary: {
                    totalReceived: completedStats._sum.amount,
                    totalPending: pendingStats._sum.amount,
                    completedCount: completedStats._count.id,
                    pendingCount: pendingStats._count.id
                }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Generate payment receipt
// @route   GET /api/payments/:id/receipt
// @access  Private
export const generateReceipt = async (req, res, next) => {
    try {
        const payment = await prisma.payment.findUnique({
            where: { id: req.params.id },
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true, campus: true }
                }
            }
        });

        if (!payment) {
            return res.status(404).json(
                formatResponse(false, 'Payment not found')
            );
        }

        // Check ownership
        if (req.user.role === 'student' && payment.userId !== req.user.id) {
            return res.status(403).json(
                formatResponse(false, 'Not authorized to access this receipt')
            );
        }
        
        if (req.user.role !== 'student' && payment.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to access receipt from another campus'));
        }

        // Dynamic campus address for receipt footer
        const CAMPUS_ADDRESSES = {
            HCM: '20 Cong Hoa, Ward 12, Tan Binh District, Ho Chi Minh City',
            HN:  'Golden Park Building, 2 Pham Van Bach, Yen Hoa, Cau Giay, Hanoi',
            DN:  '658 Ngo Quyen, An Hai Bac, Son Tra District, Da Nang',
            CT:  '160 30/4 Street, An Phu, Ninh Kieu District, Can Tho'
        };

        // Generate receipt data
        const receipt = {
            receiptNumber: `RCP-${(payment.transactionId || payment.id).slice(-8).toUpperCase()}`,
            date: payment.createdAt,
            student: {
                name: payment.user.fullName,
                email: payment.user.email,
                studentId: payment.user.studentId
            },
            payment: {
                amount: payment.amount,
                type: payment.paymentType,
                method: payment.paymentMethod,
                transactionId: payment.transactionId,
                status: payment.status
            },
            institution: {
                name: 'FPT Greenwich Vietnam',
                campus: payment.user.campus,
                address: CAMPUS_ADDRESSES[payment.user.campus] || 'Greenwich Vietnam',
                phone: '(028) 7300 6789',
                email: 'greenwichvietnamgraduation@gmail.com'
            }
        };

        res.status(200).json(
            formatResponse(true, 'Receipt generated successfully', { receipt })
        );
    } catch (error) {
        next(error);
    }
};
