import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';
import { invalidateCache, withCache } from '../utils/cache.js';

// @desc    Create ceremony registration
// @route   POST /api/registrations
// @access  Private (Student)
export const createRegistration = async (req, res, next) => {
    try {
        const { ceremonyDate, specialRequirements, dietaryRequirements, specialNeeds, guestCount, parentName, parentRelation, parentName2, parentRelation2 } = req.body;

        // Check if registration is open
        const settings = await prisma.systemSettings.findUnique({ where: { campus: req.user.campus } });
        if (settings && !settings.isRegistrationOpen) {
            return res.status(400).json(
                formatResponse(false, 'Registration is currently closed')
            );
        }

        // Check if user already registered
        const existingRegistration = await prisma.registration.findFirst({
            where: {
                userId: req.user.id,
                registrationStatus: { not: 'cancelled' }
            }
        });

        if (existingRegistration) {
            return res.status(400).json(
                formatResponse(false, 'You have already registered for the ceremony')
            );
        }

        // Create registration
        const registration = await prisma.registration.create({
            data: {
                userId: req.user.id,
                ceremonyDate: ceremonyDate ? new Date(ceremonyDate) : new Date(),
                specialRequirements,
                dietaryRequirements,
                specialNeeds,
                parentName: parentName || null,
                parentRelation: parentRelation || null,
                parentName2: parentName2 || null,
                parentRelation2: parentRelation2 || null,
                guestCount: [parentName, parentName2].filter(Boolean).length,
                registrationStatus: 'confirmed',
                attendanceConfirmed: true,
            },
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true }
                }
            }
        });

        // Emit real-time update to staff
        const io = req.app.get('io');
        if (io) {
            io.to(`ceremony_${req.user.campus}`).emit('registration:created', {
                registrationId: registration.id,
                studentName: registration.user.fullName,
                studentId: registration.user.studentId,
                timestamp: new Date()
            });
        }

        // Invalidate stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');
        await invalidateCache('registration');

        res.status(201).json(
            formatResponse(true, 'Registration created successfully', { registration })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get my registration
// @route   GET /api/registrations/me
// @access  Private
export const getMyRegistration = async (req, res, next) => {
    try {
        const cacheKey = `registration:me:${req.user.id}`;
        const registrationRaw = await withCache(cacheKey, async () => {
            return await prisma.registration.findFirst({
                where: { userId: req.user.id },
                include: {
                    user: {
                        select: { fullName: true, email: true, studentId: true, profilePhoto: true }
                    },
                    gownCollections: {
                        orderBy: { createdAt: 'desc' },
                        take: 1,
                        include: {
                            collectionConfirmedBy: {
                                select: { fullName: true }
                            }
                        }
                    }
                }
            });
        }, 60); // 1 minute cache

        if (!registrationRaw) {
            return res.status(200).json(
                formatResponse(true, 'No registration found', { registration: null })
            );
        }

        const gown = registrationRaw.gownCollections?.[0] || {};
        const registration = {
            ...registrationRaw,
            invitationCollected: gown.invitationCollected || false,
            wristbandCollected: gown.wristbandCollected || false,
            collectionConfirmedAt: gown.collectionConfirmedAt || null,
            collectionConfirmedById: gown.collectionConfirmedById || null,
            collectionConfirmedBy: gown.collectionConfirmedBy || null
        };

        res.status(200).json(
            formatResponse(true, 'Registration retrieved successfully', { registration })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update registration
// @route   PUT /api/registrations/:id
// @access  Private
export const updateRegistration = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { specialRequirements, specialNeeds, guestCount, parentName, parentRelation, parentName2, parentRelation2 } = req.body;

        let registration = await prisma.registration.findUnique({
            where: { id },
            include: { user: { select: { campus: true } } }
        });

        if (!registration) {
            return res.status(404).json(
                formatResponse(false, 'Registration not found')
            );
        }

        // Check ownership (students can only update their own)
        if (req.user.role === 'student' && registration.userId !== req.user.id) {
            return res.status(403).json(
                formatResponse(false, 'Not authorized to update this registration')
            );
        }
        
        if (req.user.role !== 'student' && registration.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to update registration from another campus'));
        }

        const updatedData = {};
        if (specialRequirements) updatedData.specialRequirements = specialRequirements;
        if (specialNeeds !== undefined) updatedData.specialNeeds = specialNeeds;
        if (parentName !== undefined) updatedData.parentName = parentName || null;
        if (parentRelation !== undefined) updatedData.parentRelation = parentRelation || null;
        if (parentName2 !== undefined) updatedData.parentName2 = parentName2 || null;
        if (parentRelation2 !== undefined) updatedData.parentRelation2 = parentRelation2 || null;
        // guestCount = số lượng phụ huynh đã đăng ký tên
        const pn1 = parentName !== undefined ? parentName : registration.parentName;
        const pn2 = parentName2 !== undefined ? parentName2 : registration.parentName2;
        updatedData.guestCount = [pn1, pn2].filter(Boolean).length;

        // Lưu tên phụ huynh cũ để đối soát ghế
        const oldPn1 = registration.parentName;
        const oldPn2 = registration.parentName2;

        console.log('[UpdateRegistration Debug] BEFORE UPDATE:', {
            id,
            userId: registration.userId,
            oldPn1,
            oldPn2,
            requestBody: req.body
        });

        registration = await prisma.registration.update({
            where: { id },
            data: updatedData,
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true }
                }
            }
        });

        console.log('[UpdateRegistration Debug] AFTER UPDATE:', {
            newPn1: registration.parentName,
            newPn2: registration.parentName2,
            updatedData
        });

        // 🌟 Tự động đồng bộ tên phụ huynh vào danh sách ghế ngồi đã được gán bởi Staff
        if (parentName !== undefined || parentName2 !== undefined) {
            const activeGuestBookings = await prisma.seatBooking.findMany({
                where: {
                    userId: registration.userId,
                    seatType: 'guest',
                    status: { not: 'cancelled' }
                },
                orderBy: { createdAt: 'asc' }
            });

            console.log('[UpdateRegistration Debug] Active Guest Bookings found:', activeGuestBookings.length, activeGuestBookings.map(b => ({ id: b.id, seatNumber: b.seatNumber, guestName: b.guestName })));

            if (activeGuestBookings.length > 0) {
                for (let i = 0; i < activeGuestBookings.length; i++) {
                    const booking = activeGuestBookings[i];
                    let isParent1 = false;
                    let isParent2 = false;

                    // Khớp dựa trên tên cũ, text mặc định, hoặc thứ tự gán nếu không khớp gì cả
                    if (booking.guestName === oldPn1 || booking.guestName === 'Parent 1' || (oldPn1 && booking.guestName?.toLowerCase().includes(oldPn1.toLowerCase()))) {
                        isParent1 = true;
                    } else if (booking.guestName === oldPn2 || booking.guestName === 'Parent 2' || (oldPn2 && booking.guestName?.toLowerCase().includes(oldPn2.toLowerCase()))) {
                        isParent2 = true;
                    } else {
                        // Nếu không khớp tên cũ thì khớp theo thứ tự gán
                        if (i === 0) {
                            isParent1 = true;
                        } else if (i === 1) {
                            isParent2 = true;
                        }
                    }

                    console.log(`[UpdateRegistration Debug] Matching booking ${booking.id} (${booking.seatNumber}, current guestName: "${booking.guestName}"):`, { isParent1, isParent2 });

                    if (isParent1 && parentName !== undefined) {
                        const updatedSeat = await prisma.seatBooking.update({
                            where: { id: booking.id },
                            data: {
                                guestName: parentName || 'Parent 1',
                                guestRelation: parentRelation !== undefined ? parentRelation : booking.guestRelation
                            }
                        });
                        console.log(`[UpdateRegistration Debug] Updated Parent 1 seat ${booking.seatNumber} to:`, updatedSeat.guestName);
                    } else if (isParent2 && parentName2 !== undefined) {
                        const updatedSeat = await prisma.seatBooking.update({
                            where: { id: booking.id },
                            data: {
                                guestName: parentName2 || 'Parent 2',
                                guestRelation: parentRelation2 !== undefined ? parentRelation2 : booking.guestRelation
                            }
                        });
                        console.log(`[UpdateRegistration Debug] Updated Parent 2 seat ${booking.seatNumber} to:`, updatedSeat.guestName);
                    }
                }

                // Xóa cache ghế ngồi để sơ đồ trực quan được cập nhật ngay lập tức
                invalidateCache('seats:');

                // Phát tín hiệu Real-time cho các client đang xem sơ đồ ghế ngồi
                const io = req.app.get('io');
                if (io) {
                    io.to(`seats-live_${req.user.campus}`).emit('seats:updated', {
                        action: 'student_update_names',
                        userId: registration.userId
                    });
                }
            }
        }

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to(`ceremony_${req.user.campus}`).emit('registration:updated', {
                registrationId: registration.id,
                studentName: registration.user.fullName,
                studentId: registration.user.studentId,
                timestamp: new Date()
            });
            // Also notify the student's room
            io.to(registration.userId).emit('student:registration_updated', registration);
        }

        // Invalidate stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');
        await invalidateCache('registration');

        res.status(200).json(
            formatResponse(true, 'Registration updated successfully', { registration })
        );
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'Registration not found'));
        }
        next(error);
    }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/:id
// @access  Private
export const cancelRegistration = async (req, res, next) => {
    try {
        const { id } = req.params;

        const registration = await prisma.registration.findUnique({
            where: { id },
            include: { user: { select: { campus: true } } }
        });

        if (!registration) {
            return res.status(404).json(
                formatResponse(false, 'Registration not found')
            );
        }

        // Check ownership
        if (req.user.role === 'student' && registration.userId !== req.user.id) {
            return res.status(403).json(
                formatResponse(false, 'Not authorized to cancel this registration')
            );
        }

        if (req.user.role !== 'student' && registration.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to cancel registration from another campus'));
        }

        // Use a transaction to ensure all cleanup happens together
        await prisma.$transaction(async (tx) => {
            // 1. Update registration status
            await tx.registration.update({
                where: { id },
                data: {
                    registrationStatus: 'cancelled',
                    attendanceConfirmed: false,
                    isDepositRefunded: false,
                    refundAmount: 0
                }
            });

            // 2. Delete related tickets
            await tx.ticket.deleteMany({
                where: { userId: registration.userId }
            });

            // 3. Delete seat bookings (releases the seats)
            await tx.seatBooking.deleteMany({
                where: { userId: registration.userId }
            });

            // 4. Delete gown collections
            await tx.gownCollection.deleteMany({
                where: { userId: registration.userId }
            });

            // 5. Update payments status to cancelled
            await tx.payment.updateMany({
                where: { userId: registration.userId },
                data: { status: 'cancelled' }
            });

            // 6. Reset user journey status
            await tx.user.update({
                where: { id: registration.userId },
                data: {
                    journeyRegistrationCompleted: false,
                    journeyTicketGenerated: false,
                    journeySeatsBooked: false,
                    journeyGownCollected: false,
                    journeyPaymentCompleted: false,
                    journeyCurrentStep: 1
                }
            });
            // Notify staff/admin
            const io = req.app.get('io');
            if (io) {
                io.to(`ceremony_${req.user.campus}`).emit('registration:cancelled', {
                    registrationId: registration.id,
                    studentName: registration.user.fullName,
                    studentId: registration.user.studentId,
                    timestamp: new Date()
                });
                io.to(registration.userId).emit('student:registration_cancelled');
            }
        });

        // Invalidate stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');
        await invalidateCache('registration');

        res.status(200).json(
            formatResponse(true, 'Registration and all associated records cancelled successfully')
        );
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'Registration not found'));
        }
        next(error);
    }
};

// @desc    Get all registrations
// @route   GET /api/registrations
// @access  Private (Admin, Staff)
export const getAllRegistrations = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const parsedLimit = parseInt(limit);
        const parsedPage = parseInt(page);

        const where = {};
        if (status) {
            where.registrationStatus = status;
        }

        // Apply campus isolation for Admin/Staff
        if (req.user && req.user.campus) {
            where.user = { campus: req.user.campus };
        }

        const cacheKey = `registrations:all:${req.user?.campus || 'all'}:p${parsedPage}:l${parsedLimit}:s${status || 'all'}`;
        const cachedData = await withCache(cacheKey, async () => {
            const raw = await prisma.registration.findMany({
                where,
                include: {
                    user: {
                        select: { fullName: true, email: true, studentId: true, major: true, classOf: true }
                    },
                    gownCollections: {
                        orderBy: { createdAt: 'desc' },
                        take: 1,
                        include: {
                            collectionConfirmedBy: {
                                select: { fullName: true }
                            }
                        }
                    }
                },
                take: parsedLimit,
                skip: (parsedPage - 1) * parsedLimit,
                orderBy: { createdAt: 'desc' }
            });
            const totalCount = await prisma.registration.count({ where });
            return { raw, totalCount };
        }, 60); // 1 minute cache

        const registrationsRaw = cachedData.raw;
        const count = cachedData.totalCount;

        // Flatten logistics data from gownCollections[0] back to registration object for frontend compatibility
        const registrations = registrationsRaw.map(reg => {
            const gown = reg.gownCollections?.[0] || {};
            return {
                ...reg,
                invitationCollected: gown.invitationCollected || false,
                wristbandCollected: gown.wristbandCollected || false,
                collectionConfirmedAt: gown.collectionConfirmedAt || null,
                collectionConfirmedById: gown.collectionConfirmedById || null,
                collectionConfirmedBy: gown.collectionConfirmedBy || null
            };
        });

        res.status(200).json(
            formatResponse(true, 'Registrations retrieved successfully', {
                registrations: registrations,
                totalPages: Math.ceil(count / parsedLimit),
                currentPage: parsedPage,
                total: count,
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle registration status
// @route   PATCH /api/registrations/:id/status
// @access  Private (Admin, Staff)
export const toggleRegistrationStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['pending', 'confirmed'].includes(status)) {
            return res.status(400).json(
                formatResponse(false, 'Invalid status value. Must be pending or confirmed.')
            );
        }

        const registration = await prisma.registration.findUnique({
            where: { id },
            include: { user: { select: { campus: true } } }
        });

        if (!registration) {
            return res.status(404).json(
                formatResponse(false, 'Registration not found')
            );
        }

        if (registration.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to toggle registration status for another campus'));
        }

        const updatedData = {
            registrationStatus: status,
            attendanceConfirmed: status === 'confirmed'
        };

        if (status === 'confirmed') {
            updatedData.checkedInById = req.user.id;
            updatedData.checkedInAt = new Date();
        } else {
            updatedData.checkedInById = null;
            updatedData.checkedInAt = null;
        }

        const updatedRegistration = await prisma.registration.update({
            where: { id },
            data: updatedData,
            include: {
                user: {
                    select: { id: true, fullName: true, email: true, studentId: true }
                }
            }
        });

        // Create a notification for the student
        const notificationMessage = status === 'confirmed'
            ? 'Your registration has been confirmed and checked-in by staff.'
            : 'Your registration status has been reverted to pending.';

        const notification = await prisma.notification.create({
            data: {
                userId: updatedRegistration.user.id,
                title: 'Registration Status Updated',
                message: notificationMessage,
                type: 'registrationUpdate',
                relatedId: updatedRegistration.id,
            }
        });

        // Emit socket event if io is available
        const io = req.app.get('io');
        if (io) {
            io.to(updatedRegistration.user.id.toString()).emit('new_notification', notification);
        }

        // Emit real-time update
        if (io) {
            io.to(`ceremony_${req.user.campus}`).emit('registration:status_updated', {
                registrationId: updatedRegistration.id,
                status: updatedRegistration.registrationStatus,
                studentName: updatedRegistration.user.fullName,
                timestamp: new Date()
            });
            io.to(updatedRegistration.userId).emit('student:status_updated', { status: updatedRegistration.registrationStatus });
        }

        // Invalidate stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');
        await invalidateCache('registration');

        res.status(200).json(
            formatResponse(true, `Registration status updated to ${status}`, { registration: updatedRegistration })
        );
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'Registration not found'));
        }
        next(error);
    }
};

// @desc    Confirm registration
// @route   PUT /api/registrations/:id/confirm
// @access  Private (Admin)
export const confirmRegistration = async (req, res, next) => {
    try {
        const { id } = req.params;

        const registration = await prisma.registration.findUnique({
            where: { id },
            include: { user: { select: { campus: true } } }
        });

        if (!registration) {
            return res.status(404).json(
                formatResponse(false, 'Registration not found')
            );
        }

        if (registration.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to confirm registration for another campus'));
        }

        const updatedRegistration = await prisma.registration.update({
            where: { id },
            data: {
                registrationStatus: 'confirmed',
                attendanceConfirmed: true
            },
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true }
                }
            }
        });

        // Invalidate stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');
        await invalidateCache('registration');

        res.status(200).json(
            formatResponse(true, 'Registration confirmed successfully', { registration: updatedRegistration })
        );
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'Registration not found'));
        }
        next(error);
    }
};

// @desc    Update logistics status (Invitation/Wristband)
// @route   PATCH /api/registrations/:id/logistics
// @access  Private (Staff, Admin)
export const updateLogisticsStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { invitationCollected, wristbandCollected } = req.body;

        const registration = await prisma.registration.findUnique({
            where: { id },
            include: { user: true }
        });

        if (!registration) {
            return res.status(404).json(
                formatResponse(false, 'Registration not found')
            );
        }

        if (registration.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to update logistics for another campus'));
        }

        // Find or create GownCollection
        let gown = await prisma.gownCollection.findFirst({
            where: { userId: registration.userId },
            orderBy: { createdAt: 'desc' }
        });

        const updateData = {};
        if (invitationCollected !== undefined) updateData.invitationCollected = !!invitationCollected;
        if (wristbandCollected !== undefined) updateData.wristbandCollected = !!wristbandCollected;

        if (updateData.invitationCollected || updateData.wristbandCollected) {
            updateData.collectionConfirmedAt = new Date();
            updateData.collectionConfirmedById = req.user.id;
        } else {
            updateData.collectionConfirmedAt = null;
            updateData.collectionConfirmedById = null;
        }

        if (gown) {
            gown = await prisma.gownCollection.update({
                where: { id: gown.id },
                data: updateData,
                include: { collectionConfirmedBy: { select: { fullName: true } } }
            });
        } else {
            gown = await prisma.gownCollection.create({
                data: {
                    userId: registration.userId,
                    registrationId: registration.id,
                    size: 'M',
                    ...updateData,
                    scheduledDate: new Date()
                },
                include: { collectionConfirmedBy: { select: { fullName: true } } }
            });
        }

        // Flatten for frontend
        const updatedRegistration = {
            ...registration,
            invitationCollected: gown.invitationCollected,
            wristbandCollected: gown.wristbandCollected,
            collectionConfirmedAt: gown.collectionConfirmedAt,
            collectionConfirmedById: gown.collectionConfirmedById,
            collectionConfirmedBy: gown.collectionConfirmedBy
        };

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
            io.to(`ceremony_${req.user.campus}`).emit('logistics:updated', {
                registrationId: registration.id,
                studentId: registration.user.studentId,
                studentName: registration.user.fullName,
                invitationCollected: gown.invitationCollected,
                wristbandCollected: gown.wristbandCollected,
                collectionConfirmedAt: gown.collectionConfirmedAt,
                confirmedBy: req.user.fullName || 'Staff'
            });
            io.to(registration.userId).emit('student:logistics_updated', updatedRegistration);
        }

        // Invalidate stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');
        await invalidateCache('registration');

        res.status(200).json(
            formatResponse(true, 'Logistics status updated successfully', { registration: updatedRegistration })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Self confirm item collection
// @route   PUT /api/registrations/me/logistics
// @access  Private (Student)
export const confirmSelfCollection = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { invitationCollected, wristbandCollected } = req.body;

        const registration = await prisma.registration.findFirst({
            where: {
                userId,
                registrationStatus: { not: 'cancelled' }
            },
            include: { user: true }
        });

        if (!registration) {
            return res.status(404).json(
                formatResponse(false, 'Registration not found')
            );
        }

        let gown = await prisma.gownCollection.findFirst({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });

        const updateData = {
            invitationCollected: !!invitationCollected,
            wristbandCollected: !!wristbandCollected
        };

        if (updateData.invitationCollected || updateData.wristbandCollected) {
            updateData.collectionConfirmedAt = new Date();
        } else {
            updateData.collectionConfirmedAt = null;
            updateData.collectionConfirmedById = null;
        }

        if (gown) {
            gown = await prisma.gownCollection.update({
                where: { id: gown.id },
                data: updateData,
                include: { collectionConfirmedBy: { select: { fullName: true } } }
            });
        } else {
            gown = await prisma.gownCollection.create({
                data: {
                    userId,
                    registrationId: registration.id,
                    size: 'M',
                    ...updateData,
                    scheduledDate: new Date()
                },
                include: { collectionConfirmedBy: { select: { fullName: true } } }
            });
        }

        const updatedRegistration = {
            ...registration,
            invitationCollected: gown.invitationCollected,
            wristbandCollected: gown.wristbandCollected,
            collectionConfirmedAt: gown.collectionConfirmedAt,
            collectionConfirmedById: gown.collectionConfirmedById,
            collectionConfirmedBy: gown.collectionConfirmedBy
        };

        const io = req.app.get('io');
        if (io) {
            io.to(`ceremony_${req.user.campus}`).emit('logistics:updated', {
                registrationId: registration.id,
                studentId: registration.user.studentId,
                studentName: registration.user.fullName,
                invitationCollected: gown.invitationCollected,
                wristbandCollected: gown.wristbandCollected,
                collectionConfirmedAt: gown.collectionConfirmedAt,
                confirmedBy: 'Self Confirmed'
            });
            io.to(userId).emit('student:logistics_updated', updatedRegistration);
        }

        // Invalidate stats cache
        await invalidateCache('staff:dashboard_stats');
        await invalidateCache('mc:ceremony_overview');
        await invalidateCache('registration');

        res.status(200).json(
            formatResponse(true, 'Collection status updated successfully', { registration: updatedRegistration })
        );
    } catch (error) {
        next(error);
    }
};
