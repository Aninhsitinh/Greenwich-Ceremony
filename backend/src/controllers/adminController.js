import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';

// @desc    Get all users with their roles, statuses, and creation dates
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res, next) => {
    try {
        const { role, search, page = 1, limit = 20 } = req.query;

        const where = { campus: req.user.campus };
        if (role) where.role = role;

        if (search) {
            const searchLower = search.toLowerCase();
            where.OR = [
                { fullName: { contains: searchLower, mode: 'insensitive' } },
                { email: { contains: searchLower, mode: 'insensitive' } },
                { studentId: { contains: searchLower, mode: 'insensitive' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                studentId: true,
                email: true,
                fullName: true,
                role: true,
                profilePhoto: true,
                phone: true,
                major: true,
                classOf: true,
                status: true,
                jobTitle: true,
                journeyRegistrationCompleted: true,
                journeyTicketGenerated: true,
                journeySeatsBooked: true,
                journeyGownCollected: true,
                journeyPaymentCompleted: true,
                journeyCurrentStep: true,
                createdAt: true,
                updatedAt: true
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: parseInt(limit)
        });

        const total = await prisma.user.count({ where });

        res.status(200).json(
            formatResponse(true, 'Users retrieved successfully', {
                users,
                pagination: {
                    current: parseInt(page),
                    total: Math.ceil(total / parseInt(limit)),
                    count: users.length,
                    totalItems: total
                }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update a user's role
// @route   PATCH /api/admin/users/:id/role
// @access  Private (Admin)
export const updateUserRole = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['student', 'staff', 'admin', 'mc'].includes(role)) {
            return res.status(400).json(
                formatResponse(false, 'Invalid role provided.')
            );
        }

        const user = await prisma.user.findUnique({
            where: { id }
        });

        if (!user) {
            return res.status(404).json(formatResponse(false, 'User not found.'));
        }

        if (user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Forbidden: You cannot modify users from another campus.'));
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: { role },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true
            }
        });

        res.status(200).json(
            formatResponse(true, `User role successfully updated to ${role}`, { user: updatedUser })
        );
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'User not found.'));
        }
        next(error);
    }
};

// @desc    Create a new staff account with default password
// @route   POST /api/admin/users/staff
// @access  Private (Admin)
export const createStaffAccount = async (req, res, next) => {
    try {
        const { email, fullName } = req.body;

        if (!email || !fullName) {
            return res.status(400).json(formatResponse(false, 'Please provide email and full name.'));
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return res.status(400).json(formatResponse(false, 'An account with this email already exists.'));
        }

        // Create the staff user with Google Auth Provider
        const newStaff = await prisma.user.create({
            data: {
                email,
                fullName,
                authProvider: 'google',
                role: 'staff',
                campus: req.user.campus
            },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                createdAt: true
            }
        });

        res.status(201).json(
            formatResponse(true, 'Staff account created successfully and ready for Google Login', { user: newStaff })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin)
export const getAuditLogs = async (req, res, next) => {
    try {
        const { action, userId, search, page = 1, limit = 50 } = req.query;
        const parsedPage = parseInt(page) || 1;
        const parsedLimit = parseInt(limit) || 50;

        const where = {
            user: { campus: req.user.campus }
        };
        if (action) where.action = action;
        if (userId) where.userId = userId;

        if (search) {
            where.OR = [
                { details: { contains: search, mode: 'insensitive' } },
                { user: { fullName: { contains: search, mode: 'insensitive' } } }
            ];
        }

        const skip = (parsedPage - 1) * parsedLimit;

        const logs = await prisma.auditLog.findMany({
            where,
            include: {
                user: { select: { fullName: true, email: true, role: true } }
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: parsedLimit
        });

        const total = await prisma.auditLog.count({ where });

        res.status(200).json(
            formatResponse(true, 'Audit logs retrieved successfully', {
                logs,
                pagination: {
                    current: parsedPage,
                    total: Math.ceil(total / parsedLimit),
                    count: logs.length,
                    totalItems: total
                }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update a user's details
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
export const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { fullName, email, studentId, phone, major, classOf, status, jobTitle } = req.body;

        const user = await prisma.user.findUnique({
            where: { id }
        });

        if (!user) {
            return res.status(404).json(formatResponse(false, 'User not found.'));
        }

        if (user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Forbidden: You cannot modify users from another campus.'));
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: {
                fullName: fullName || undefined,
                email: email || undefined,
                studentId: studentId || undefined,
                phone: phone !== undefined ? phone : undefined,
                major: major || undefined,
                classOf: classOf ? parseInt(classOf) : undefined,
                status: status || undefined,
                jobTitle: jobTitle !== undefined ? jobTitle : undefined
            },
            select: {
                id: true,
                studentId: true,
                email: true,
                fullName: true,
                role: true,
                phone: true,
                major: true,
                classOf: true,
                status: true,
                jobTitle: true
            }
        });

        res.status(200).json(
            formatResponse(true, 'User successfully updated.', { user: updatedUser })
        );
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(400).json(formatResponse(false, 'Email or Student ID already exists.'));
        }
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'User not found.'));
        }
        next(error);
    }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
export const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.findUnique({
            where: { id }
        });

        if (!user) {
            return res.status(404).json(formatResponse(false, 'User not found.'));
        }

        if (user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Forbidden: You cannot delete users from another campus.'));
        }

        await prisma.$transaction(async (tx) => {
            // Delete dependent records
            await tx.chatMessage.deleteMany({ where: { OR: [{ senderId: id }, { receiverId: id }] } });
            await tx.gownCollection.deleteMany({ where: { userId: id } });
            await tx.notification.deleteMany({ where: { userId: id } });
            await tx.payment.deleteMany({ where: { userId: id } });
            await tx.photoGallery.deleteMany({ where: { uploadedById: id } });
            await tx.post.deleteMany({ where: { authorId: id } });
            await tx.processionQueue.deleteMany({ where: { userId: id } });
            await tx.registration.deleteMany({ where: { userId: id } });
            await tx.seatBooking.deleteMany({ where: { userId: id } });
            await tx.ticket.deleteMany({ where: { userId: id } });
            await tx.announcement.deleteMany({ where: { publishedById: id } });

            // Nullify optional relations
            await tx.ticket.updateMany({ where: { scannedById: id }, data: { scannedById: null } });
            await tx.registration.updateMany({ where: { checkedInById: id }, data: { checkedInById: null } });

            // Finally, delete the user
            await tx.user.delete({ where: { id } });
        });

        res.status(200).json(formatResponse(true, 'User deleted successfully.'));
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'User not found.'));
        }
        next(error);
    }
};
