import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';
import { updateJourneyStatus } from '../utils/journeyHelpers.js';
import { withCache, invalidateCache, TTL } from '../utils/cache.js';

// ── Vùng phụ huynh: 4 cụm ngoài cùng (L-Outer, L-Inner, R-Inner, R-Outer) ──
// Vùng học sinh: 2 cụm trung tâm (C-Left, C-Right)
const PARENT_SECTIONS = new Set(['L1', 'L2', 'R1', 'R2']);
const STUDENT_SECTIONS = new Set(['CL', 'CR']);
const SECTIONS = ['L1', 'L2', 'CL', 'CR', 'R1', 'R2'];
const SECTION_ROWS = { 'L1': 10, 'L2': 10, 'CL': 12, 'CR': 12, 'R1': 10, 'R2': 10 };
const SECTION_COLS = { 'L1': 14, 'L2': 14, 'CL': 13, 'CR': 13, 'R1': 14, 'R2': 14 };
const ROW_LABELS = 'ABCDEFGHIJKLMNOPQRST'.split('');

/**
 * Kiểm tra ghế có thuộc vùng phụ huynh không
 * Format: "L1-A1", "CL-C5", ...
 */
function isParentZone(seatNumber) {
    if (!seatNumber || !seatNumber.includes('-')) return false;
    const section = seatNumber.split('-')[0].toUpperCase();
    return PARENT_SECTIONS.has(section);
}

function isStudentZone(seatNumber) {
    if (!seatNumber || !seatNumber.includes('-')) return false;
    const section = seatNumber.split('-')[0].toUpperCase();
    return STUDENT_SECTIONS.has(section);
}

/**
 * Tìm 1 ghế trống trong vùng phụ huynh (L1, L2, R1, R2)
 */
async function findAvailableParentSeat(campus = 'HCM', excludeSeatNumbers = []) {
    const occupied = await prisma.seatBooking.findMany({
        where: { 
            status: { not: 'cancelled' },
            user: { campus }
        },
        select: { seatNumber: true }
    });
    const occupiedSet = new Set([
        ...occupied.map(b => b.seatNumber),
        ...excludeSeatNumbers
    ]);

    for (const section of ['L1', 'L2', 'R1', 'R2']) {
        const rows = ROW_LABELS.slice(0, SECTION_ROWS[section]);
        const cols = SECTION_COLS[section];
        for (const row of rows) {
            for (let col = 1; col <= cols; col++) {
                const seatId = `${section}-${row}${col}`;
                if (!occupiedSet.has(seatId)) return seatId;
            }
        }
    }
    return null;
}

/**
 * Tìm 1 ghế trống trong vùng học sinh (CL, CR)
 */
async function findAvailableStudentSeat(campus = 'HCM', excludeSeatNumbers = []) {
    const occupied = await prisma.seatBooking.findMany({
        where: { 
            status: { not: 'cancelled' },
            user: { campus }
        },
        select: { seatNumber: true }
    });
    const occupiedSet = new Set([
        ...occupied.map(b => b.seatNumber),
        ...excludeSeatNumbers
    ]);

    for (const section of ['CL', 'CR']) {
        const rows = ROW_LABELS.slice(0, SECTION_ROWS[section]);
        const cols = SECTION_COLS[section];
        for (const row of rows) {
            for (let col = 1; col <= cols; col++) {
                const seatId = `${section}-${row}${col}`;
                if (!occupiedSet.has(seatId)) return seatId;
            }
        }
    }
    return null;
}

// Helper: tạo booking record
async function createSeatBooking(tx, { userId, seatNumber, seatType, guestName, guestRelation }) {
    if (!seatNumber || !seatNumber.includes('-')) {
        throw new Error(`Invalid seat number format: ${seatNumber}`);
    }
    const [section, seatIdPart] = seatNumber.split('-');
    if (!seatIdPart) {
        throw new Error(`Invalid seat number format: ${seatNumber}`);
    }
    
    // Parse row and column (e.g., A1 -> row A, col 1)
    const rowLetter = seatIdPart.charAt(0).toLowerCase();
    const seatColStr = seatIdPart.substring(1);
    const seatCol = parseInt(seatColStr);
    
    if (isNaN(seatCol)) {
        throw new Error(`Invalid seat column in: ${seatNumber}`);
    }

    return tx.seatBooking.create({
        data: {
            userId,
            seatNumber,
            seatType,
            seatSection: section,
            rowLetter,
            seatGroup: Math.ceil(seatCol / 2),
            guestName: guestName || null,
            guestRelation: guestRelation || null,
        }
    });
}

// ══════════════════════════════════════════════════════════════════

// @desc    Get available seats
// @route   GET /api/seats
// @access  Private
export const getAvailableSeats = async (req, res, next) => {
    try {
        const campus = req.user.campus;
        const cacheKey = `seats:available:${campus}:${req.user.role}`;

        const result = await withCache(cacheKey, async () => {
            const booked = await prisma.seatBooking.findMany({
                where: { 
                    status: { not: 'cancelled' },
                    user: { campus: req.user?.campus || 'HCM' }
                },
                include: {
                    user: {
                        select: {
                            fullName: true,
                            studentId: true,
                            major: true,
                            journeyPaymentCompleted: true,
                            registrations: {
                                select: {
                                    parentName: true,
                                    parentRelation: true,
                                    parentName2: true,
                                    parentRelation2: true,
                                    guestCount: true
                                },
                                take: 1,
                                orderBy: { createdAt: 'desc' }
                            }
                        }
                    }
                }
            });

            // Group guest bookings by userId for stable ordering
            const guestBookingsByUser = {};
            booked.forEach(b => {
                if (b.seatType === 'guest') {
                    if (!guestBookingsByUser[b.userId]) {
                        guestBookingsByUser[b.userId] = [];
                    }
                    guestBookingsByUser[b.userId].push(b);
                }
            });
            // Sort guest bookings for each user to have stable order (by createdAt asc, then id asc)
            Object.keys(guestBookingsByUser).forEach(uId => {
                guestBookingsByUser[uId].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || a.id.localeCompare(b.id));
            });

            const transformedBookedSeats = [];

            for (const seat of booked) {
                let label = 'Occupied';
                const reg = seat.user?.registrations?.[0];

                let resolvedGuestName = seat.guestName;
                let resolvedGuestRelation = seat.guestRelation;

                if (seat.seatType === 'guest' && seat.user) {
                    const userGuests = guestBookingsByUser[seat.userId] || [];
                    const guestIndex = userGuests.findIndex(b => b.id === seat.id);
                    if (guestIndex === 0) {
                        resolvedGuestName = reg?.parentName || seat.guestName || 'Parent 1';
                        resolvedGuestRelation = reg?.parentRelation || seat.guestRelation || 'parent';
                    } else if (guestIndex === 1) {
                        resolvedGuestName = reg?.parentName2 || seat.guestName || 'Parent 2';
                        resolvedGuestRelation = reg?.parentRelation2 || seat.guestRelation || 'parent';
                    }

                }

                if (seat.user) {
                    if (req.user.role !== 'student') {
                        if (seat.seatType === 'guest') {
                            label = resolvedGuestName || `Parent of ${seat.user.fullName}`;
                        } else {
                            label = seat.user.fullName;
                        }
                    } else {
                        if (seat.userId === req.user.id && seat.seatType === 'guest') {
                            label = resolvedGuestName;
                        } else {
                            label = seat.user.journeyPaymentCompleted
                                ? seat.user.fullName
                                : (seat.user.studentId || 'Registered');
                        }
                    }
                }

                transformedBookedSeats.push({
                    id: seat.id,
                    seatNumber: seat.seatNumber,
                    seatType: seat.seatType,
                    guestName: resolvedGuestName,
                    occupant: label,
                    studentId: seat.user?.studentId,
                    studentName: seat.user?.fullName || null,
                    isPaid: seat.user?.journeyPaymentCompleted || false,
                    isParentZone: isParentZone(seat.seatNumber),
                    parentName: seat.seatType === 'guest' ? resolvedGuestName : (reg?.parentName || null),
                    parentRelation: seat.seatType === 'guest' ? resolvedGuestRelation : (reg?.parentRelation || null),
                    parentName2: seat.seatType === 'guest' ? null : (reg?.parentName2 || null),
                    parentRelation2: seat.seatType === 'guest' ? null : (reg?.parentRelation2 || null),
                    ...(req.user.role !== 'student' ? {
                        user: seat.user,
                        major: seat.user?.major,
                        guestRelation: resolvedGuestRelation,
                        guestPhone: seat.guestPhone,
                    } : {})
                });
            }

            const settings = await prisma.systemSettings.findFirst({ where: { campus } });
            const capacity = settings ? settings.venueCapacity : 872;

            return {
                bookedSeats: transformedBookedSeats,
                totalCapacity: capacity,
                availableSeats: capacity - transformedBookedSeats.length,
            };
        }, TTL.SEATS);

        res.status(200).json(formatResponse(true, 'Seats retrieved successfully', result));
    } catch (error) {
        next(error);
    }
};

// @desc    Get my bookings (student view — read-only, seat assigned by staff)
// @route   GET /api/seats/my-bookings
// @access  Private
export const getMyBookings = async (req, res, next) => {
    try {
        // Check payment status from DB to ensure accuracy
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { journeyPaymentCompleted: true }
        });

        // If payment is not completed, do not return seats
        if (!user?.journeyPaymentCompleted) {
            return res.status(200).json(
                formatResponse(true, 'Please complete payment to view your seating information.', { bookings: [] })
            );
        }

        const bookings = await prisma.seatBooking.findMany({
            where: {
                userId: req.user.id,
                status: { not: 'cancelled' },
            },
            include: {
                user: { select: { fullName: true, email: true, studentId: true } }
            },
            orderBy: { createdAt: 'asc' }
        });

        // Fetch registration to get parent details
        const reg = await prisma.registration.findFirst({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' }
        });

        const guestBookings = bookings.filter(b => b.seatType === 'guest');

        const resolvedBookings = [];
        for (const b of bookings) {
            if (b.seatType === 'guest') {
                const idx = guestBookings.findIndex(gb => gb.id === b.id);
                let resolvedGuestName = b.guestName;
                let resolvedGuestRelation = b.guestRelation;

                if (idx === 0) {
                    resolvedGuestName = reg?.parentName || b.guestName || 'Parent 1';
                    resolvedGuestRelation = reg?.parentRelation || b.guestRelation || 'parent';
                } else if (idx === 1) {
                    resolvedGuestName = reg?.parentName2 || b.guestName || 'Parent 2';
                    resolvedGuestRelation = reg?.parentRelation2 || b.guestRelation || 'parent';
                }


                resolvedBookings.push({
                    ...b,
                    guestName: resolvedGuestName,
                    guestRelation: resolvedGuestRelation
                });
            } else {
                resolvedBookings.push(b);
            }
        }

        res.status(200).json(
            formatResponse(true, 'Bookings retrieved successfully', { bookings: resolvedBookings })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Cancel booking (Staff/Admin only for student bookings, student can cancel guest)
// @route   DELETE /api/seats/:id
// @access  Private
export const cancelBooking = async (req, res, next) => {
    try {
        const { id } = req.params;

        const booking = await prisma.seatBooking.findUnique({ 
            where: { id },
            include: { user: { select: { campus: true } } }
        });

        if (!booking) {
            return res.status(404).json(formatResponse(false, 'Booking not found'));
        }

        if (req.user.role !== 'student' && booking.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to cancel booking from another campus'));
        }

        // Students cannot cancel their own seats anymore — only staff can
        if (req.user.role === 'student') {
            return res.status(403).json(formatResponse(false, 'Seat assignment is managed by staff. Please contact a staff member.'));
        }

        await prisma.seatBooking.update({
            where: { id },
            data: { status: 'cancelled' }
        });

        invalidateCache('seats:');
        invalidateCache('staff:dashboard_stats');
        invalidateCache('mc:ceremony_overview');

        // Notify the student in real-time
        const io = req.app.get('io');
        if (io) {
            io.to(booking.userId).emit('seats:assigned', {
                action: 'cancelled',
                seatNumber: booking.seatNumber,
                timestamp: new Date()
            });
            io.to(`seats-live_${req.user.campus}`).emit('seats:updated', { action: 'cancel', bookingId: id });
        }

        res.status(200).json(formatResponse(true, 'Booking cancelled successfully'));
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(formatResponse(false, 'Booking not found'));
        }
        next(error);
    }
};

// @desc    Get all bookings
// @route   GET /api/seats/all
// @access  Private (Admin, Staff)
export const getAllBookings = async (req, res, next) => {
    try {
        const { status, seatType, page = 1, limit = 20 } = req.query;
        const parsedLimit = parseInt(limit);
        const parsedPage = parseInt(page);

        const where = { user: { campus: req.user.campus } };
        if (status) where.status = status;
        if (seatType) where.seatType = seatType;

        const bookings = await withCache(
            `seats:all:${req.user.campus}:p${parsedPage}:l${parsedLimit}:s${status || 'all'}:t${seatType || 'all'}`,
            async () => {
                const data = await prisma.seatBooking.findMany({
                    where,
                    include: { user: { select: { fullName: true, email: true, studentId: true } } },
                    take: parsedLimit,
                    skip: (parsedPage - 1) * parsedLimit,
                    orderBy: { createdAt: 'desc' }
                });
                const count = await prisma.seatBooking.count({ where });
                return { bookings: data, count };
            },
            TTL.SEATS
        );

        res.status(200).json(
            formatResponse(true, 'Bookings retrieved successfully', {
                bookings: bookings.bookings,
                totalPages: Math.ceil(bookings.count / parsedLimit),
                currentPage: parsedPage,
                total: bookings.count,
            })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Staff assigns seats for a student + up to 2 parents
// @route   POST /api/seats/staff-assign
// @access  Private (Staff, Admin)
// @desc    Staff assigns or re-assigns seats for a student and their parents
// @route   POST /api/seats/staff-assign
// @access  Private (Staff, Admin)
export const staffAssignSeats = async (req, res, next) => {
    try {
        let {
            userId,
            studentSeatNumber,   
            parentSeat1Number,   
            parentSeat2Number,   
        } = req.body;

        if (!userId) {
            return res.status(400).json(formatResponse(false, 'userId is required'));
        }

        // Clean and Normalize inputs
        studentSeatNumber = studentSeatNumber?.trim().toUpperCase();
        parentSeat1Number = parentSeat1Number?.trim().toUpperCase();
        parentSeat2Number = parentSeat2Number?.trim().toUpperCase();

        // Validate: at least one seat
        if (!studentSeatNumber && !parentSeat1Number && !parentSeat2Number) {
            return res.status(400).json(formatResponse(false, 'At least one seat number is required'));
        }

        // Validate zones
        if (studentSeatNumber && !isStudentZone(studentSeatNumber)) {
            return res.status(400).json(formatResponse(false, 'Student seat must be in CL/CR zone'));
        }
        if (parentSeat1Number && !isParentZone(parentSeat1Number)) {
            return res.status(400).json(formatResponse(false, 'Parent seat 1 must be in L1/L2/R1/R2 zone'));
        }
        if (parentSeat2Number && !isParentZone(parentSeat2Number)) {
            return res.status(400).json(formatResponse(false, 'Parent seat 2 must be in L1/L2/R1/R2 zone'));
        }

        // Check for duplicates in request
        const uniqueRequested = new Set([studentSeatNumber, parentSeat1Number, parentSeat2Number].filter(Boolean));
        const requestedCount = [studentSeatNumber, parentSeat1Number, parentSeat2Number].filter(Boolean).length;
        if (uniqueRequested.size !== requestedCount) {
            return res.status(400).json(formatResponse(false, 'Duplicate seat numbers in request'));
        }

        // Fetch registration for metadata
        const registration = await prisma.registration.findFirst({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { campus: true } } }
        });

        if (registration && registration.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to assign seats for a student from another campus'));
        }

        // Check if seats are occupied by OTHER users
        const seatsToCheck = Array.from(uniqueRequested);
        const existingBookings = await prisma.seatBooking.findMany({
            where: {
                seatNumber: { in: seatsToCheck },
                status: { not: 'cancelled' },
                userId: { not: userId },
                user: { campus: req.user.campus }
            }
        });

        if (existingBookings.length > 0) {
            const taken = existingBookings.map(b => b.seatNumber).join(', ');
            return res.status(400).json(formatResponse(false, `Seats already occupied by others: ${taken}`));
        }

        const results = await prisma.$transaction(async (tx) => {
            const created = {};

            // 1. Cancel ALL current active seats for this user before re-assigning.
            await tx.seatBooking.updateMany({
                where: { userId, status: { not: 'cancelled' } },
                data: { status: 'cancelled' }
            });

            // 2. Create Student Seat
            if (studentSeatNumber) {
                created.studentBooking = await createSeatBooking(tx, {
                    userId, seatNumber: studentSeatNumber, seatType: 'student'
                });
            }

            // 3. Create Parent 1 Seat
            if (parentSeat1Number) {
                created.parent1Booking = await createSeatBooking(tx, {
                    userId,
                    seatNumber: parentSeat1Number,
                    seatType: 'guest',
                    guestName: registration?.parentName || 'Parent 1',
                    guestRelation: registration?.parentRelation || 'parent',
                });
            }

            // 4. Create Parent 2 Seat
            if (parentSeat2Number) {
                created.parent2Booking = await createSeatBooking(tx, {
                    userId,
                    seatNumber: parentSeat2Number,
                    seatType: 'guest',
                    guestName: registration?.parentName2 || 'Parent 2',
                    guestRelation: registration?.parentRelation2 || 'parent',
                });
            }

            return created;
        });

        // Update journey status
        if (studentSeatNumber) {
            await updateJourneyStatus(userId, { seatsBooked: true });
        }
        
        invalidateCache('seats:');
        invalidateCache('staff:dashboard_stats');
        invalidateCache('mc:ceremony_overview');

        const io = req.app.get('io');
        if (io) {
            io.to(`seats-live_${req.user.campus}`).emit('seats:updated', {
                action: 'staff_assign',
                userId,
                ...results
            });
            // Notify the student directly so their dashboard/seat page updates in real-time
            io.to(userId).emit('seats:assigned', {
                action: 'staff_assign',
                studentSeat: studentSeatNumber || null,
                parentSeat1: parentSeat1Number || null,
                parentSeat2: parentSeat2Number || null,
                timestamp: new Date()
            });
        }

        res.status(201).json(formatResponse(true, 'Seats assigned successfully', results));
    } catch (error) {
        console.error('[staffAssignSeats Error]:', error);
        if (error.message.includes('Invalid seat')) {
            return res.status(400).json(formatResponse(false, error.message));
        }
        next(error);
    }
};

// @desc    Staff drag-moves a booking from one seat to another (swap if target occupied)
// @route   PATCH /api/seats/:id/drag-move
// @access  Private (Staff, Admin)
export const dragMoveSeat = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { targetSeatNumber } = req.body;

        if (!targetSeatNumber) {
            return res.status(400).json(formatResponse(false, 'targetSeatNumber is required'));
        }

        const sourceBooking = await prisma.seatBooking.findUnique({ 
            where: { id },
            include: { user: { select: { campus: true } } }
        });
        if (!sourceBooking) {
            return res.status(404).json(formatResponse(false, 'Booking not found'));
        }
        if (sourceBooking.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to move seats for a student from another campus'));
        }

        const sourceSeatNumber = sourceBooking.seatNumber;

        // Validate zone constraints
        if (sourceBooking.seatType === 'student' && isParentZone(targetSeatNumber)) {
            return res.status(400).json(formatResponse(false, 'Student seats cannot be moved to parent zone (L/R outer sections)'));
        }
        if (sourceBooking.seatType === 'student' && !isStudentZone(targetSeatNumber)) {
            return res.status(400).json(formatResponse(false, 'Student seats must remain in C-Left or C-Right zone'));
        }
        if (sourceBooking.seatType === 'guest' && !isParentZone(targetSeatNumber)) {
            return res.status(400).json(formatResponse(false, 'Parent seats must remain in parent zone (L-Outer, L-Inner, R-Inner, R-Outer)'));
        }

        const targetBooking = await prisma.seatBooking.findFirst({
            where: { 
                seatNumber: targetSeatNumber, 
                status: { not: 'cancelled' },
                user: { campus: req.user.campus } 
            }
        });

        const [tSection, tSeatId] = targetSeatNumber.split('-');
        const tRowLetter = tSeatId.charAt(0).toLowerCase();
        const tSeatCol = parseInt(tSeatId.substring(1));

        if (targetBooking) {
            // SWAP
            const [sSection, sSeatId] = sourceSeatNumber.split('-');
            const sRowLetter = sSeatId.charAt(0).toLowerCase();
            const sSeatCol = parseInt(sSeatId.substring(1));

            await prisma.$transaction([
                prisma.seatBooking.update({
                    where: { id: sourceBooking.id },
                    data: { seatNumber: targetSeatNumber, seatSection: tSection, rowLetter: tRowLetter, seatGroup: Math.ceil(tSeatCol / 2) }
                }),
                prisma.seatBooking.update({
                    where: { id: targetBooking.id },
                    data: { seatNumber: sourceSeatNumber, seatSection: sSection, rowLetter: sRowLetter, seatGroup: Math.ceil(sSeatCol / 2) }
                }),
            ]);
        } else {
            // MOVE
            await prisma.seatBooking.update({
                where: { id: sourceBooking.id },
                data: { seatNumber: targetSeatNumber, seatSection: tSection, rowLetter: tRowLetter, seatGroup: Math.ceil(tSeatCol / 2) }
            });
        }

        invalidateCache('seats:');
        invalidateCache('staff:dashboard_stats');
        invalidateCache('mc:ceremony_overview');

        const io = req.app.get('io');
        if (io) {
            io.to(`seats-live_${req.user.campus}`).emit('seats:updated', {
                action: targetBooking ? 'swap' : 'move',
                sourceId: id,
                sourceSeat: sourceSeatNumber,
                targetSeat: targetSeatNumber,
                swappedId: targetBooking?.id || null,
            });
            // Notify affected student(s) in real-time
            io.to(sourceBooking.userId).emit('seats:assigned', {
                action: targetBooking ? 'swap' : 'move',
                oldSeat: sourceSeatNumber,
                newSeat: targetSeatNumber,
                timestamp: new Date()
            });
            if (targetBooking && targetBooking.userId !== sourceBooking.userId) {
                io.to(targetBooking.userId).emit('seats:assigned', {
                    action: 'swap',
                    oldSeat: targetSeatNumber,
                    newSeat: sourceSeatNumber,
                    timestamp: new Date()
                });
            }
        }

        res.status(200).json(formatResponse(true,
            targetBooking ? 'Seats swapped successfully' : 'Seat moved successfully',
            { sourceSeat: sourceSeatNumber, targetSeat: targetSeatNumber }
        ));
    } catch (error) {
        next(error);
    }
};

// @desc    Admin update seat number
// @route   PATCH /api/seats/:id/admin-update
// @access  Private (Admin, Staff, MC)
export const adminUpdateSeat = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { newSeatNumber } = req.body;

        if (!newSeatNumber) {
            return res.status(400).json(formatResponse(false, 'newSeatNumber is required'));
        }

        const booking = await prisma.seatBooking.findUnique({ 
            where: { id },
            include: { user: { select: { campus: true } } }
        });
        if (!booking) {
            return res.status(404).json(formatResponse(false, 'Booking not found'));
        }
        if (booking.user.campus !== req.user.campus) {
            return res.status(403).json(formatResponse(false, 'Not authorized to modify seat from another campus'));
        }

        const existingBooking = await prisma.seatBooking.findFirst({
            where: { 
                seatNumber: newSeatNumber, 
                status: { not: 'cancelled' }, 
                id: { not: id },
                user: { campus: req.user.campus }
            }
        });
        if (existingBooking) {
            return res.status(400).json(formatResponse(false, `Seat ${newSeatNumber} is already booked`));
        }

        const [section, seatId] = newSeatNumber.split('-');
        const rowLetter = seatId?.charAt(0).toLowerCase();
        const seatCol = parseInt(seatId?.substring(1));

        const updatedBooking = await prisma.seatBooking.update({
            where: { id },
            data: { seatNumber: newSeatNumber, seatSection: section, rowLetter, seatGroup: Math.ceil(seatCol / 2) },
            include: { user: { select: { fullName: true } } }
        });

        invalidateCache('seats:');
        invalidateCache('staff:dashboard_stats');
        invalidateCache('mc:ceremony_overview');

        const io = req.app.get('io');
        if (io) {
            io.to(`seats-live_${req.user.campus}`).emit('seats:updated', {
                action: 'admin_update', bookingId: id, newSeatNumber, occupant: updatedBooking.user?.fullName
            });
            // Notify the student in real-time
            io.to(booking.userId).emit('seats:assigned', {
                action: 'admin_update',
                oldSeat: booking.seatNumber,
                newSeat: newSeatNumber,
                timestamp: new Date()
            });
        }

        res.status(200).json(formatResponse(true, 'Seat updated successfully', { booking: updatedBooking }));
    } catch (error) {
        next(error);
    }
};

// @desc    Get full student info (seats + parents)
// @route   GET /api/seats/student-info/:userId
// @access  Private (Staff, Admin)
export const getStudentSeatInfo = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const user = await prisma.user.findFirst({
            where: { id: userId, campus: req.user?.campus || 'HCM' },
            select: {
                id: true, fullName: true, studentId: true, major: true, email: true, phone: true, classOf: true,
                journeyPaymentCompleted: true,
                registrations: {
                    select: {
                        parentName: true, parentRelation: true,
                        parentName2: true, parentRelation2: true,
                        guestCount: true, registrationStatus: true,
                    },
                    orderBy: { createdAt: 'desc' }, take: 1,
                },
                seatBookings: {
                    where: { status: { not: 'cancelled' } },
                    select: { id: true, seatNumber: true, seatType: true, guestName: true, guestRelation: true }
                }
            }
        });

        if (!user) return res.status(404).json(formatResponse(false, 'Student not found'));

        const reg = user.registrations?.[0];
        const studentSeat = user.seatBookings.find(b => b.seatType === 'student');
        const parentSeats = user.seatBookings.filter(b => b.seatType === 'guest');

        res.status(200).json(formatResponse(true, 'Student info retrieved', {
            id: user.id,
            fullName: user.fullName,
            studentId: user.studentId,
            major: user.major,
            email: user.email,
            phone: user.phone,
            classOf: user.classOf,
            isPaid: user.journeyPaymentCompleted || false,
            studentSeat: studentSeat ? { id: studentSeat.id, seatNumber: studentSeat.seatNumber } : null,
            parentSeats: parentSeats.map(p => ({ id: p.id, seatNumber: p.seatNumber, guestName: p.guestName, guestRelation: p.guestRelation })),
            parentName: reg?.parentName || null,
            parentRelation: reg?.parentRelation || null,
            parentName2: reg?.parentName2 || null,
            parentRelation2: reg?.parentRelation2 || null,
            guestCount: reg?.guestCount ?? 2,
            registrationStatus: reg?.registrationStatus || null,
        }));
    } catch (error) {
        next(error);
    }
};
