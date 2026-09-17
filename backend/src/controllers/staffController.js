import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';
import { logAuditAction } from '../utils/auditLogger.js';
import ExcelJS from 'exceljs';
import { withCache, invalidateCache, TTL } from '../utils/cache.js';

/**
 * Helper to resolve gown size ID to display name (e.g. '3' -> 'L')
 * Uses campus SystemSettings.gownSizes config
 */
const resolveSizeName = (sizeId, gownSizesConfig) => {
    if (!sizeId || sizeId === 'N/A') return 'N/A';
    if (Array.isArray(gownSizesConfig) && gownSizesConfig.length > 0) {
        const found = gownSizesConfig.find(s => String(s.id) === String(sizeId));
        return found ? found.name : sizeId;
    }
    return sizeId;
};

// @desc    Get dashboard statistics for staff
// @route   GET /api/staff/statistics
// @access  Private (Staff, Admin)
export const getDashboardStatistics = async (req, res, next) => {
    try {
        const cacheKey = `staff:dashboard_stats:${req.user.campus}`;
        const statsData = await withCache(cacheKey, async () => {
            // Load campus settings for venue capacity and gown sizes
            const campusSettings = await prisma.systemSettings.findUnique({ where: { campus: req.user.campus } });
            const gownSizesConfig = campusSettings?.gownSizes || [];

            // Total students
            const totalStudents = await prisma.user.count({ where: { role: 'student', campus: req.user.campus } });

            // Registration statistics
            const totalRegistrations = await prisma.registration.count({ where: { user: { campus: req.user.campus } } });
            const confirmedRegistrations = await prisma.registration.count({
                where: {
                    registrationStatus: { in: ['pending', 'confirmed'] },
                    user: { campus: req.user.campus }
                }
            });
            const registrationRate = totalStudents > 0
                ? Math.round((totalRegistrations / totalStudents) * 100)
                : 0;

            // Ticket statistics
            const totalTickets = await prisma.ticket.count({ where: { user: { campus: req.user.campus } } });
            const ticketGenerationRate = totalStudents > 0
                ? Math.round((totalTickets / totalStudents) * 100)
                : 0;

            // Seat statistics
            const totalSeatsBooked = await prisma.seatBooking.count({
                where: { status: { not: 'cancelled' }, user: { campus: req.user.campus } }
            });
            const totalCapacity = campusSettings?.venueCapacity || 872;

            const availableSeats = Math.max(0, totalCapacity - totalSeatsBooked);
            const occupancyRate = totalCapacity > 0 ? Math.round((totalSeatsBooked / totalCapacity) * 100) : 0;

            // Gown collection stats from GownCollection table
            const gownsCollected = await prisma.gownCollection.count({ where: { status: 'collected', user: { campus: req.user.campus } } });
            const gownCollectionRate = totalRegistrations > 0
                ? Math.round((gownsCollected / totalRegistrations) * 100)
                : 0;

            // Recent registrations (last 7 days)
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const recentRegistrations = await prisma.registration.count({
                where: { createdAt: { gte: sevenDaysAgo }, user: { campus: req.user.campus } }
            });

            // Gown size distribution from GownCollection table with resolved size names
            const gownSizeGroup = await prisma.gownCollection.groupBy({
                by: ['size'],
                where: { user: { campus: req.user.campus } },
                _count: { size: true }
            });

            const gownSizeDistribution = gownSizeGroup.map(g => ({
                size: resolveSizeName(g.size, gownSizesConfig),
                count: g._count.size
            }));

            // Attendance confirmation rate
            const attendanceConfirmed = await prisma.registration.count({
                where: { attendanceConfirmed: true, user: { campus: req.user.campus } }
            });
            const confirmationRate = totalRegistrations > 0
                ? Math.round((attendanceConfirmed / totalRegistrations) * 100)
                : 0;

            // Majors Distribution
            const majorGroup = await prisma.user.groupBy({
                by: ['major'],
                where: { role: 'student', campus: req.user.campus },
                _count: { id: true }
            });
            const majorsDistribution = majorGroup.map(m => ({
                major: m.major || 'Unknown',
                count: m._count.id
            })).sort((a, b) => b.count - a.count);

            // Registration Timeline (last 7 days)
            const registrationTimeline = [];
            for (let i = 6; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                date.setHours(0, 0, 0, 0);
                
                const nextDate = new Date(date);
                nextDate.setDate(nextDate.getDate() + 1);

                const count = await prisma.registration.count({
                    where: {
                        createdAt: {
                            gte: date,
                            lt: nextDate
                        },
                        user: { campus: req.user.campus }
                    }
                });

                registrationTimeline.push({
                    date: date.toISOString().split('T')[0], // YYYY-MM-DD
                    count
                });
            }

            return {
                overview: {
                    totalStudents,
                    totalRegistrations,
                    confirmedRegistrations,
                    registrationRate,
                    totalTickets,
                    ticketGenerationRate,
                    recentRegistrations
                },
                seats: {
                    totalCapacity,
                    totalBooked: totalSeatsBooked,
                    available: availableSeats,
                    occupancyRate
                },
                gowns: {
                    totalCollected: gownsCollected,
                    collectionRate: gownCollectionRate,
                    sizeDistribution: gownSizeDistribution
                },
                attendance: {
                    confirmed: attendanceConfirmed,
                    confirmationRate
                },
                charts: {
                    majorsDistribution,
                    registrationTimeline
                }
            };
        }, TTL.STATS);

        res.status(200).json(
            formatResponse(true, 'Statistics retrieved successfully', statsData)
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get recent registrations list
// @route   GET /api/staff/registrations/recent
// @access  Private (Staff, Admin)
export const getRecentRegistrations = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;

        const registrations = await prisma.registration.findMany({
            where: { user: { campus: req.user.campus } },
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: limit
        });

        const mappedRegistrations = registrations.map(r => ({ ...r, userId: r.user }));

        res.status(200).json(
            formatResponse(true, 'Recent registrations retrieved', {
                registrations: mappedRegistrations,
                count: registrations.length
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get all registrations with filters
// @route   GET /api/staff/registrations
// @access  Private (Staff, Admin)
export const getAllRegistrations = async (req, res, next) => {
    try {
        const { status, gownSize, page = 1, limit = 20 } = req.query;
        const parsedLimit = parseInt(limit);
        const parsedPage = parseInt(page);

        const campusSettings = await prisma.systemSettings.findUnique({ where: { campus: req.user.campus } });
        const gownSizesConfig = campusSettings?.gownSizes || [];

        const where = { user: { campus: req.user.campus } };
        if (status) where.registrationStatus = status;
        if (gownSize) {
            let matchingSizes = [String(gownSize)];
            if (Array.isArray(gownSizesConfig)) {
                const found = gownSizesConfig.find(s => s.name?.toUpperCase() === String(gownSize).toUpperCase() || String(s.id) === String(gownSize));
                if (found) {
                    matchingSizes = [String(found.id), found.name];
                }
            }
            where.gownCollections = {
                some: {
                    size: { in: matchingSizes }
                }
            };
        }

        const skip = (parsedPage - 1) * parsedLimit;

        const registrations = await prisma.registration.findMany({
            where,
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true, phone: true, major: true }
                },
                gownCollections: {
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: parsedLimit
        });

        const mappedRegistrations = registrations.map(r => {
            const gown = r.gownCollections?.[0] || {};
            return { 
                ...r, 
                userId: r.user,
                gownSize: resolveSizeName(gown.size, gownSizesConfig),
                gownCollected: gown.status === 'collected',
                invitationCollected: gown.invitationCollected || false,
                wristbandCollected: gown.wristbandCollected || false
            };
        });

        const total = await prisma.registration.count({ where });

        res.status(200).json(
            formatResponse(true, 'Registrations retrieved', {
                registrations: mappedRegistrations,
                pagination: {
                    current: parsedPage,
                    total: Math.ceil(total / parsedLimit),
                    count: registrations.length,
                    totalItems: total
                }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get gown collection list with statistics
// @route   GET /api/staff/gown-collection
// @access  Private (Staff, Admin)
export const getGownCollectionList = async (req, res, next) => {
    try {
        const { size, status, search, page = 1, limit = 20 } = req.query;
        const parsedLimit = parseInt(limit);
        const parsedPage = parseInt(page);

        const where = { user: { campus: req.user.campus } };
        if (size) where.size = size;
        if (status) where.status = status;

        if (search) {
            where.user = {
                ...where.user,
                OR: [
                    { fullName: { contains: search, mode: 'insensitive' } },
                    { studentId: { contains: search, mode: 'insensitive' } }
                ]
            };
        }

        const skip = (parsedPage - 1) * parsedLimit;

        // Get gown collections with user and registration details
        const gownCollections = await prisma.gownCollection.findMany({
            where,
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true, phone: true }
                },
                registration: {
                    select: { ceremonyDate: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: parsedLimit
        });

        const total = await prisma.gownCollection.count({ where });

        // Get statistics
        const totalGowns = await prisma.gownCollection.count({ where: { user: { campus: req.user.campus } } });
        const collectedGowns = await prisma.gownCollection.count({ where: { status: 'collected', user: { campus: req.user.campus } } });
        const pendingGowns = await prisma.gownCollection.count({ where: { status: 'pending', user: { campus: req.user.campus } } });
        const scheduledGowns = await prisma.gownCollection.count({ where: { status: 'scheduled', user: { campus: req.user.campus } } });

        // Load campus settings for gown sizes
        const campusSettings = await prisma.systemSettings.findUnique({ where: { campus: req.user.campus } });
        const gownSizesConfig = campusSettings?.gownSizes || [];

        // Size distribution
        const sizeGroup = await prisma.gownCollection.groupBy({
            by: ['size', 'status'],
            where: { user: { campus: req.user.campus } },
            _count: { id: true }
        });

        const uniqueSizes = [...new Set(sizeGroup.map(g => g.size || 'Unknown'))];

        const sizeDistribution = uniqueSizes.map(sizeStr => {
            const sizeStats = sizeGroup.filter(g => (g.size || 'Unknown') === sizeStr);
            const totalForSize = sizeStats.reduce((sum, g) => sum + g._count.id, 0);
            const collectedForSize = sizeStats.find(g => g.status === 'collected')?._count.id || 0;
            const pendingForSize = sizeStats.find(g => g.status === 'pending')?._count.id || 0;

            const displayName = resolveSizeName(sizeStr, gownSizesConfig);

            return {
                id: sizeStr,
                name: displayName,
                total: totalForSize,
                collected: collectedForSize,
                pending: pendingForSize
            };
        }).sort((a, b) => (a.name || a.id).localeCompare(b.name || b.id));

        const mappedGowns = gownCollections.map(gc => ({
            ...gc,
            userId: gc.user,
            sizeName: resolveSizeName(gc.size, gownSizesConfig)
        }));

        res.status(200).json(
            formatResponse(true, 'Gown collection data retrieved', {
                gownCollections: mappedGowns,
                statistics: {
                    total: totalGowns,
                    collected: collectedGowns,
                    pending: pendingGowns,
                    scheduled: scheduledGowns,
                    collectionRate: totalGowns > 0 ? Math.round((collectedGowns / totalGowns) * 100) : 0,
                    sizeDistribution
                },
                pagination: {
                    current: parsedPage,
                    total: Math.ceil(total / parsedLimit),
                    count: gownCollections.length,
                    totalItems: total
                }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update gown collection status
// @route   PATCH /api/staff/gown-collection/:gownCollectionId
// @access  Private (Staff, Admin)
export const updateGownStatus = async (req, res, next) => {
    try {
        const { gownCollectionId } = req.params;
        const { status } = req.body;

        // Valid status transitions
        const validStatuses = ['pending', 'scheduled', 'collected', 'returned'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json(
                formatResponse(false, 'Invalid status value')
            );
        }

        const updateData = { status };

        // Set collectionDate when status changes to 'collected'
        if (status === 'collected') {
            updateData.collectionDate = new Date();
        }

        // Set returnDate when status changes to 'returned'
        if (status === 'returned') {
            updateData.returnDate = new Date();
        }

        let gownCollection;
        try {
            const existingGown = await prisma.gownCollection.findUnique({
                where: { id: gownCollectionId },
                include: { user: { select: { campus: true } } }
            });

            if (!existingGown) {
                return res.status(404).json(formatResponse(false, 'Gown collection record not found'));
            }

            if (existingGown.user.campus !== req.user.campus) {
                return res.status(403).json(formatResponse(false, 'Not authorized to modify records from another campus'));
            }

            gownCollection = await prisma.gownCollection.update({
                where: { id: gownCollectionId },
                data: updateData,
                include: {
                    user: {
                        select: { id: true, fullName: true, email: true, studentId: true }
                    },
                    registration: {
                        select: { ceremonyDate: true }
                    }
                }
            });
        } catch (error) {
            if (error.code === 'P2025') {
                return res.status(404).json(formatResponse(false, 'Gown collection record not found'));
            }
            throw error;
        }

        // Create notification for student
        const notificationMessage = status === 'collected'
            ? 'Your graduation gown has been marked as collected.'
            : status === 'returned'
                ? 'Your graduation gown has been marked as returned.'
                : `Your graduation gown collection status has been updated to ${status}.`;

        const notification = await prisma.notification.create({
            data: {
                userId: gownCollection.user.id,
                title: 'Gown Collection Update',
                message: notificationMessage,
                type: 'system',
                relatedId: gownCollection.id,
            }
        });

        const io = req.app.get('io');
        if (io) {
            io.to(gownCollection.user.id.toString()).emit('new_notification', notification);
        }

        // Audit Log
        await logAuditAction({
            userId: req.user.id,
            action: 'GOWN_STATUS_UPDATED',
            details: { newStatus: status, studentName: gownCollection.user.fullName },
            targetId: gownCollection.id,
            targetModel: 'GownCollection',
            ipAddress: req.ip
        });

        // Invalidate dashboard statistics cache
        await invalidateCache('staff:dashboard_stats');

        res.status(200).json(
            formatResponse(true, 'Gown collection status updated successfully', {
                gownCollection
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get seat management data with statistics
// @route   GET /api/staff/seat-management
// @access  Private (Staff, Admin)
export const getSeatManagementData = async (req, res, next) => {
    try {
        const { seatType, page = 1, limit = 50 } = req.query;
        const parsedLimit = parseInt(limit);
        const parsedPage = parseInt(page);

        const where = { status: { not: 'cancelled' }, user: { campus: req.user.campus } };
        if (seatType) where.seatType = seatType;

        const skip = (parsedPage - 1) * parsedLimit;

        const cacheKey = `staff:seat_management:${req.user.campus}:p${parsedPage}:l${parsedLimit}:t${seatType || 'all'}`;
        const result = await withCache(cacheKey, async () => {
            // Get seat bookings with user details
            const seats = await prisma.seatBooking.findMany({
                where,
                include: {
                    user: {
                        select: { fullName: true, email: true, studentId: true, phone: true }
                    }
                },
                orderBy: { seatNumber: 'asc' },
                skip,
                take: parsedLimit
            });

            const total = await prisma.seatBooking.count({ where });

            // Statistics
            const settings = await prisma.systemSettings.findUnique({ where: { campus: req.user.campus } });
            const totalCapacity = settings?.venueCapacity || 500;

            const totalBooked = await prisma.seatBooking.count({ where: { status: { not: 'cancelled' }, user: { campus: req.user.campus } } });
            const guestSeats = await prisma.seatBooking.count({ where: { seatType: 'guest', status: { not: 'cancelled' }, user: { campus: req.user.campus } } });
            const studentSeats = await prisma.seatBooking.count({ where: { seatType: 'student', status: { not: 'cancelled' }, user: { campus: req.user.campus } } });

            const mappedSeats = seats.map(s => ({ ...s, userId: s.user }));

            return {
                seats: mappedSeats,
                statistics: {
                    totalCapacity,
                    totalBooked,
                    available: totalCapacity - totalBooked,
                    occupancyRate: Math.round((totalBooked / totalCapacity) * 100),
                    guestSeats,
                    studentSeats
                },
                pagination: {
                    current: parsedPage,
                    total: Math.ceil(total / parsedLimit),
                    count: seats.length,
                    totalItems: total
                }
            };
        }, TTL.SEATS);

        res.status(200).json(
            formatResponse(true, 'Seat management data retrieved', result)
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get student list with filters and search
// @route   GET /staff/students
// @access  Private (Staff, Admin)
export const getStudentList = async (req, res, next) => {
    try {
        const { major, status, search, page = 1, limit = 20 } = req.query;
        const parsedLimit = parseInt(limit);
        const parsedPage = parseInt(page);

        const where = { role: 'student', campus: req.user.campus };

        // Apply filters
        if (status) where.status = status;
        if (major) where.major = { contains: major, mode: 'insensitive' };

        if (search) {
            where.OR = [
                { fullName: { contains: search, mode: 'insensitive' } },
                { studentId: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } }
            ];
        }

        const skip = (parsedPage - 1) * parsedLimit;

        // Get students
        let students = await prisma.user.findMany({
            where,
            select: {
                id: true,
                fullName: true,
                email: true,
                studentId: true,
                phone: true,
                major: true,
                classOf: true,
                status: true,
                profilePhoto: true
            },
            orderBy: { fullName: 'asc' },
            skip,
            take: parsedLimit
        });

        // Get registration data and seat booking data for each student
        const studentIds = students.map(s => s.id);

        const registrations = await prisma.registration.findMany({
            where: { userId: { in: studentIds } },
            select: {
                userId: true,
                registrationStatus: true,
                attendanceConfirmed: true,
                checkedInAt: true,
                checkedInBy: {
                    select: { fullName: true }
                }
            }
        });

        const gownCollections = await prisma.gownCollection.findMany({
            where: { userId: { in: studentIds } },
            orderBy: { createdAt: 'desc' },
            include: {
                collectionConfirmedBy: { select: { fullName: true } }
            }
        });

        const seatBookings = await prisma.seatBooking.findMany({
            where: { userId: { in: studentIds }, status: { not: 'cancelled' } },
            select: {
                userId: true,
                seatNumber: true,
                seatType: true,
                guestName: true,
                guestRelation: true,
                status: true
            }
        });

        // Load gownSizes config from settings to resolve id → display name
        const campusSettings = await prisma.systemSettings.findUnique({ where: { campus: req.user.campus } });
        const gownSizesConfig = campusSettings?.gownSizes || [];
        const resolveSizeName = (sizeId) => {
            if (!sizeId || sizeId === 'N/A') return 'N/A';
            if (Array.isArray(gownSizesConfig) && gownSizesConfig.length > 0) {
                const found = gownSizesConfig.find(s => String(s.id) === String(sizeId));
                return found ? found.name : sizeId;
            }
            return sizeId;
        };

        // Map registration and seat booking data to students
        students = students.map(student => {
            const registration = registrations.find(r => r.userId === student.id);
            const gown = gownCollections.find(g => g.userId === student.id) || {};
            const seats = seatBookings.filter(s => s.userId === student.id);
            return {
                ...student,
                registration: registration ? {
                    ...registration,
                    gownSize: resolveSizeName(gown.size),
                    gownCollected: gown.status === 'collected',
                    invitationCollected: gown.invitationCollected || false,
                    wristbandCollected: gown.wristbandCollected || false,
                    collectionConfirmedAt: gown.collectionConfirmedAt || null,
                    collectionConfirmedBy: gown.collectionConfirmedBy || null
                } : null,
                seatBookings: seats,
                seatsBooked: seats.length > 0
            };
        });


        const total = await prisma.user.count({ where });

        // Statistics
        const totalStudents = await prisma.user.count({ where: { role: 'student', campus: req.user.campus } });
        const activeStudents = await prisma.user.count({ where: { role: 'student', status: 'active', campus: req.user.campus } });
        const registeredStudents = await prisma.registration.count({ where: { user: { campus: req.user.campus } } });
        const confirmedStudents = await prisma.registration.count({ where: { attendanceConfirmed: true, user: { campus: req.user.campus } } });

        res.status(200).json(
            formatResponse(true, 'Student list retrieved', {
                students,
                statistics: {
                    total: totalStudents,
                    active: activeStudents,
                    registered: registeredStudents,
                    confirmed: confirmedStudents,
                    registrationRate: totalStudents > 0 ? Math.round((registeredStudents / totalStudents) * 100) : 0
                },
                pagination: {
                    current: parsedPage,
                    total: Math.ceil(total / parsedLimit),
                    count: students.length,
                    totalItems: total
                }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle student status (active/inactive)
// @route   PATCH /api/staff/students/:id/status
// @access  Private (Staff, Admin)
export const toggleStudentStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['active', 'inactive'].includes(status)) {
            return res.status(400).json(
                formatResponse(false, 'Invalid status value. Must be active or inactive.')
            );
        }

        const student = await prisma.user.findFirst({
            where: { id, campus: req.user.campus }
        });

        if (!student) {
            return res.status(404).json(
                formatResponse(false, 'Student not found')
            );
        }

        if (student.role !== 'student') {
            return res.status(400).json(
                formatResponse(false, 'Cannot change status of non-student users from this endpoint')
            );
        }

        const updatedStudent = await prisma.user.update({
            where: { id },
            data: { status }
        });

        // Create a notification for the student
        const notification = await prisma.notification.create({
            data: {
                userId: student.id,
                title: 'Account Status Updated',
                message: `Your account status has been updated to ${status} by a staff member.`,
                type: 'system'
            }
        });

        // Emit socket event if io is available
        const io = req.app.get('io');
        if (io) {
            io.to(student.id.toString()).emit('new_notification', notification);
        }

        // Audit Log
        await logAuditAction({
            userId: req.user.id,
            action: 'STUDENT_STATUS_TOGGLED',
            details: { newStatus: status, studentName: student.fullName },
            targetId: student.id,
            targetModel: 'User',
            ipAddress: req.ip
        });

        // Invalidate dashboard statistics cache
        await invalidateCache('staff:dashboard_stats');

        res.status(200).json(
            formatResponse(true, `Student status updated to ${status}`, {
                student: { id: student.id, status: updatedStudent.status }
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get staff profile
// @route   GET /staff/profile
// @access  Private (Staff, Admin)
export const getStaffProfile = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id }
        });

        if (!user) {
            return res.status(404).json(
                formatResponse(false, 'User not found')
            );
        }

        delete user.password;

        res.status(200).json(
            formatResponse(true, 'Profile retrieved successfully', {
                user
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Update staff profile
// @route   PATCH /staff/profile
// @access  Private (Staff, Admin)
export const updateStaffProfile = async (req, res, next) => {
    try {
        const { fullName, phone, email, profilePhoto, jobTitle } = req.body;

        // Build update object with only provided fields
        const updateFields = {};
        if (fullName) updateFields.fullName = fullName;
        if (phone) updateFields.phone = phone;
        if (email) updateFields.email = email;
        if (profilePhoto) updateFields.profilePhoto = profilePhoto;
        if (jobTitle) updateFields.jobTitle = jobTitle;

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: updateFields
        });

        delete user.password;

        res.status(200).json(
            formatResponse(true, 'Profile updated successfully', {
                user
            })
        );
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'User not found'));
        }
        next(error);
    }
};

// @desc    Get a specific user's payment and invoice history
// @route   GET /api/staff/students/:id/payments
// @access  Private (Staff, Admin)
export const getUserPayments = async (req, res, next) => {
    try {
        const { id } = req.params;

        const payments = await prisma.payment.findMany({
            where: { userId: id, user: { campus: req.user.campus } },
            orderBy: { createdAt: 'desc' }
        });

        const mappedPayments = payments.map(p => ({ ...p }));

        res.status(200).json(
            formatResponse(true, 'User payment history retrieved', { payments: mappedPayments })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Export student list to Excel
// @route   GET /api/staff/export/students
// @access  Private (Staff, Admin)
export const exportStudentList = async (req, res, next) => {
    try {
        const students = await prisma.user.findMany({
            where: { role: 'student', campus: req.user.campus },
            select: {
                id: true,
                studentId: true,
                fullName: true,
                email: true,
                phone: true,
                major: true,
                classOf: true,
                status: true,
                registrations: {
                    select: {
                        registrationStatus: true,
                        attendanceConfirmed: true
                    }
                },
                gownCollections: {
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            },
            orderBy: { studentId: 'asc' }
        });

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Students List');

        sheet.columns = [
            { header: 'Student ID', key: 'studentId', width: 15 },
            { header: 'Full Name', key: 'fullName', width: 30 },
            { header: 'Email', key: 'email', width: 30 },
            { header: 'Phone', key: 'phone', width: 15 },
            { header: 'Major', key: 'major', width: 30 },
            { header: 'Status', key: 'status', width: 15 },
            { header: 'Reg. Status', key: 'regStatus', width: 15 },
            { header: 'Gown Size', key: 'gownSize', width: 10 },
            { header: 'Gown Collected', key: 'gownCollected', width: 15 },
            { header: 'Invitation', key: 'invitation', width: 15 },
            { header: 'Wristband', key: 'wristband', width: 15 },
            { header: 'Checked In', key: 'checkedIn', width: 15 },
        ];

        // Add a styled header row
        sheet.getRow(1).font = { bold: true };
        sheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE0E0E0' }
        };

        const campusSettings = await prisma.systemSettings.findUnique({ where: { campus: req.user.campus } });
        const gownSizesConfig = campusSettings?.gownSizes || [];

        students.forEach(student => {
            const reg = student.registrations[0] || {};
            const gown = student.gownCollections?.[0] || {};
            sheet.addRow({
                studentId: student.studentId || 'N/A',
                fullName: student.fullName,
                email: student.email,
                phone: student.phone || 'N/A',
                major: student.major || 'N/A',
                status: student.status,
                regStatus: reg.registrationStatus || 'Not Registered',
                gownSize: resolveSizeName(gown.size, gownSizesConfig),
                gownCollected: gown.status === 'collected' ? 'Yes' : 'No',
                invitation: gown.invitationCollected ? 'Yes' : 'No',
                wristband: gown.wristbandCollected ? 'Yes' : 'No',
                checkedIn: reg.attendanceConfirmed ? 'Yes' : 'No'
            });
        });

        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader(
            'Content-Disposition',
            'attachment; filename=' + 'students_export.xlsx'
        );

        await workbook.xlsx.write(res);
        res.end();
        
        // Log action
        await logAuditAction({
            userId: req.user.id,
            action: 'EXPORTED_STUDENTS',
            ipAddress: req.ip
        });

    } catch (error) {
        next(error);
    }
};
