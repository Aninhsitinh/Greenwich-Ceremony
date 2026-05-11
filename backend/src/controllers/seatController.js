import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';
import { updateJourneyStatus } from '../utils/journeyHelpers.js';
import { withCache, invalidateCache, TTL } from '../utils/cache.js';

// ── Hàng và vùng phụ huynh ──
const PARENT_ROWS = ['A', 'B'];
const SECTIONS = ['L1', 'L2', 'CL', 'CR', 'R1', 'R2'];
const SECTION_COLS = { 'L1': 14, 'L2': 14, 'CL': 13, 'CR': 13, 'R1': 14, 'R2': 14 };

function isParentZone(seatNumber) {
    if (!seatNumber || !seatNumber.includes('-')) return false;
    const [, seatId] = seatNumber.split('-');
    const row = seatId.charAt(0).toUpperCase();
    return PARENT_ROWS.includes(row);
}

// Tìm 1 ghế trống ngẫu nhiên trong vùng phụ huynh
async function findAvailableParentSeat(excludeSeatNumbers = []) {
    const occupied = await prisma.seatBooking.findMany({
        where: { status: { not: 'cancelled' } },
        select: { seatNumber: true }
    });
    const occupiedSet = new Set([
        ...occupied.map(b => b.seatNumber),
        ...excludeSeatNumbers
    ]);

    for (const section of SECTIONS) {
        for (const row of PARENT_ROWS) {
            for (let col = 1; col <= SECTION_COLS[section]; col++) {
                const seatId = `${section}-${row}${col}`;
                if (!occupiedSet.has(seatId)) return seatId;
            }
        }
    }
    return null; // Không còn chỗ trống
}

// @desc    Get available seats
// @route   GET /api/seats
// @access  Private
export const getAvailableSeats = async (req, res, next) => {
    try {
        const cacheKey = `seats:available:${req.user.role}`;

        const result = await withCache(cacheKey, async () => {
            const booked = await prisma.seatBooking.findMany({
                where: { status: { not: 'cancelled' } },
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
                                    guestCount: true
                                },
                                take: 1,
                                orderBy: { createdAt: 'desc' }
                            }
                        }
                    }
                }
            });

            const transformedBookedSeats = booked.map(seat => {
                let label = 'Occupied';
                const reg = seat.user?.registrations?.[0];
                if (seat.user) {
                    if (req.user.role !== 'student') {
                        label = seat.user.fullName;
                    } else {
                        label = seat.user.journeyPaymentCompleted
                            ? seat.user.fullName
                            : (seat.user.studentId || 'Registered');
                    }
                }
                return {
                    id: seat.id,
                    seatNumber: seat.seatNumber,
                    seatType: seat.seatType,
                    guestName: seat.guestName,
                    occupant: label,
                    studentId: seat.user?.studentId,
                    isPaid: seat.user?.journeyPaymentCompleted || false,
                    isParentZone: isParentZone(seat.seatNumber),
                    ...((req.user.role !== 'student') ? {
                        user: seat.user,
                        major: seat.user?.major,
                        guestRelation: seat.guestRelation,
                        guestPhone: seat.guestPhone,
                        parentName: reg?.parentName || seat.guestName,
                        parentRelation: reg?.parentRelation || seat.guestRelation,
                    } : {})
                };
            });

            const settings = await prisma.systemSettings.findFirst();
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

// @desc    Book seat (Student only — student seat only, parent auto-assigned)
// @route   POST /api/seats/book
// @access  Private (Student)
export const bookSeat = async (req, res, next) => {
    try {
        const { seatNumber } = req.body;

        // Chỉ cho phép book seatType = 'student'
        const seatType = 'student';

        if (!seatNumber || !seatNumber.includes('-')) {
            return res.status(400).json(formatResponse(false, 'Invalid seat format. Expected Section-RowCol (e.g., L1-C1)'));
        }

        // Không được chọn ghế trong vùng phụ huynh (Hàng A/B)
        if (isParentZone(seatNumber)) {
            return res.status(400).json(formatResponse(false, 'Rows A and B are reserved for parents. Please select a seat from Row C onwards.'));
        }

        const [section, seatId] = seatNumber.split('-');
        const rowLetter = seatId.charAt(0).toLowerCase();
        const seatCol = parseInt(seatId.substring(1));

        // Kiểm tra ghế đã được book chưa
        const existingBooking = await prisma.seatBooking.findFirst({
            where: { seatNumber, status: { not: 'cancelled' } }
        });
        if (existingBooking) {
            return res.status(400).json(formatResponse(false, 'Seat is already booked'));
        }

        // Kiểm tra sinh viên đã có ghế chưa
        const existingStudentSeat = await prisma.seatBooking.findFirst({
            where: { userId: req.user.id, seatType: 'student', status: { not: 'cancelled' } }
        });
        if (existingStudentSeat) {
            return res.status(400).json(formatResponse(false, 'You have already booked your student seat'));
        }

        // Tạo booking ghế sinh viên
        const booking = await prisma.seatBooking.create({
            data: {
                userId: req.user.id,
                seatNumber,
                seatType,
                seatSection: section,
                rowLetter,
                seatGroup: Math.ceil(seatCol / 2),
            },
            include: {
                user: { select: { fullName: true, email: true, studentId: true } }
            }
        });

        // Tự động gán ghế phụ huynh nếu sinh viên có đăng ký phụ huynh
        let parentBooking = null;
        const registration = await prisma.registration.findFirst({
            where: { userId: req.user.id },
            orderBy: { createdAt: 'desc' }
        });

        if (registration?.parentName) {
            // Kiểm tra PH chưa có ghế
            const existingParentSeat = await prisma.seatBooking.findFirst({
                where: {
                    userId: req.user.id,
                    seatType: 'guest',
                    status: { not: 'cancelled' }
                }
            });

            if (!existingParentSeat) {
                const parentSeatNumber = await findAvailableParentSeat([seatNumber]);
                if (parentSeatNumber) {
                    const [pSection, pSeatId] = parentSeatNumber.split('-');
                    const pRowLetter = pSeatId.charAt(0).toLowerCase();
                    const pSeatCol = parseInt(pSeatId.substring(1));

                    parentBooking = await prisma.seatBooking.create({
                        data: {
                            userId: req.user.id,
                            seatNumber: parentSeatNumber,
                            seatType: 'guest',
                            seatSection: pSection,
                            rowLetter: pRowLetter,
                            seatGroup: Math.ceil(pSeatCol / 2),
                            guestName: registration.parentName,
                            guestRelation: registration.parentRelation || 'parent',
                        }
                    });
                }
            }
        }

        await updateJourneyStatus(req.user.id, { seatsBooked: true });
        invalidateCache('seats:');

        res.status(201).json(formatResponse(true, 'Seat booked successfully', {
            booking,
            parentBooking: parentBooking || null,
            message: parentBooking
                ? `Your student seat and parent seat (${parentBooking.seatNumber}) have been booked. Staff will arrange the final parent seat.`
                : 'Your student seat has been booked.'
        }));
    } catch (error) {
        next(error);
    }
};

// @desc    Get my bookings
// @route   GET /api/seats/my-bookings
// @access  Private
export const getMyBookings = async (req, res, next) => {
    try {
        const bookings = await prisma.seatBooking.findMany({
            where: {
                userId: req.user.id,
                status: { not: 'cancelled' },
            },
            include: {
                user: { select: { fullName: true, email: true, studentId: true } }
            }
        });

        res.status(200).json(
            formatResponse(true, 'Bookings retrieved successfully', { bookings })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Cancel booking
// @route   DELETE /api/seats/:id
// @access  Private
export const cancelBooking = async (req, res, next) => {
    try {
        const { id } = req.params;

        const booking = await prisma.seatBooking.findUnique({ where: { id } });

        if (!booking) {
            return res.status(404).json(formatResponse(false, 'Booking not found'));
        }

        if (req.user.role === 'student' && booking.userId !== req.user.id) {
            return res.status(403).json(formatResponse(false, 'Not authorized to cancel this booking'));
        }

        await prisma.seatBooking.update({
            where: { id },
            data: { status: 'cancelled' }
        });

        invalidateCache('seats:');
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

        const where = {};
        if (status) where.status = status;
        if (seatType) where.seatType = seatType;

        const bookings = await withCache(
            `seats:all:p${parsedPage}:l${parsedLimit}:s${status || 'all'}:t${seatType || 'all'}`,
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

// @desc    Staff assigns a parent seat (gán ghế hàng A/B cho phụ huynh của 1 SV)
// @route   POST /api/seats/staff-assign-parent
// @access  Private (Staff, Admin)
export const staffAssignParentSeat = async (req, res, next) => {
    try {
        const { userId, seatNumber } = req.body;

        if (!userId || !seatNumber) {
            return res.status(400).json(formatResponse(false, 'userId and seatNumber are required'));
        }

        if (!isParentZone(seatNumber)) {
            return res.status(400).json(formatResponse(false, 'Parent seats must be in Row A or B'));
        }

        // Kiểm tra ghế trống
        const existingBooking = await prisma.seatBooking.findFirst({
            where: { seatNumber, status: { not: 'cancelled' } }
        });
        if (existingBooking) {
            return res.status(400).json(formatResponse(false, `Seat ${seatNumber} is already occupied`));
        }

        // Lấy thông tin registration
        const registration = await prisma.registration.findFirst({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });

        // Huỷ ghế PH cũ nếu có
        await prisma.seatBooking.updateMany({
            where: { userId, seatType: 'guest', status: { not: 'cancelled' } },
            data: { status: 'cancelled' }
        });

        const [section, seatId] = seatNumber.split('-');
        const rowLetter = seatId.charAt(0).toLowerCase();
        const seatCol = parseInt(seatId.substring(1));

        const booking = await prisma.seatBooking.create({
            data: {
                userId,
                seatNumber,
                seatType: 'guest',
                seatSection: section,
                rowLetter,
                seatGroup: Math.ceil(seatCol / 2),
                guestName: registration?.parentName || 'Parent',
                guestRelation: registration?.parentRelation || 'parent',
            }
        });

        invalidateCache('seats:');

        // Emit realtime update
        const io = req.app.get('io');
        if (io) {
            io.to('seats-live').emit('seats:updated', {
                action: 'parent_assigned',
                booking: { ...booking, seatNumber }
            });
        }

        res.status(201).json(formatResponse(true, 'Parent seat assigned successfully', { booking }));
    } catch (error) {
        next(error);
    }
};

// @desc    Staff drag-moves a booking from one seat to another (swap if target is occupied)
// @route   PATCH /api/seats/:id/drag-move
// @access  Private (Staff, Admin)
export const dragMoveSeat = async (req, res, next) => {
    try {
        const { id } = req.params;         // Booking đang được kéo
        const { targetSeatNumber } = req.body; // Ghế đích

        if (!targetSeatNumber) {
            return res.status(400).json(formatResponse(false, 'targetSeatNumber is required'));
        }

        const sourceBooking = await prisma.seatBooking.findUnique({ where: { id } });
        if (!sourceBooking) {
            return res.status(404).json(formatResponse(false, 'Booking not found'));
        }

        const sourceSeatNumber = sourceBooking.seatNumber;

        // Kiểm tra ghế đích có ai không
        const targetBooking = await prisma.seatBooking.findFirst({
            where: { seatNumber: targetSeatNumber, status: { not: 'cancelled' } }
        });

        const [tSection, tSeatId] = targetSeatNumber.split('-');
        const tRowLetter = tSeatId.charAt(0).toLowerCase();
        const tSeatCol = parseInt(tSeatId.substring(1));

        // Kiểm tra ràng buộc: Ghế SV không được kéo vào hàng A/B; Ghế PH phải ở hàng A/B
        if (sourceBooking.seatType === 'student' && isParentZone(targetSeatNumber)) {
            return res.status(400).json(formatResponse(false, 'Student seats cannot be moved to parent zone (Row A/B)'));
        }
        if (sourceBooking.seatType === 'guest' && !isParentZone(targetSeatNumber)) {
            return res.status(400).json(formatResponse(false, 'Parent seats must remain in Row A or B'));
        }

        if (targetBooking) {
            // SWAP: Hoán đổi vị trí 2 booking
            const [sSection, sSeatId] = sourceSeatNumber.split('-');
            const sRowLetter = sSeatId.charAt(0).toLowerCase();
            const sSeatCol = parseInt(sSeatId.substring(1));

            await prisma.$transaction([
                prisma.seatBooking.update({
                    where: { id: sourceBooking.id },
                    data: {
                        seatNumber: targetSeatNumber,
                        seatSection: tSection,
                        rowLetter: tRowLetter,
                        seatGroup: Math.ceil(tSeatCol / 2),
                    }
                }),
                prisma.seatBooking.update({
                    where: { id: targetBooking.id },
                    data: {
                        seatNumber: sourceSeatNumber,
                        seatSection: sSection,
                        rowLetter: sRowLetter,
                        seatGroup: Math.ceil(sSeatCol / 2),
                    }
                }),
            ]);
        } else {
            // MOVE: Chỉ di chuyển source
            await prisma.seatBooking.update({
                where: { id: sourceBooking.id },
                data: {
                    seatNumber: targetSeatNumber,
                    seatSection: tSection,
                    rowLetter: tRowLetter,
                    seatGroup: Math.ceil(tSeatCol / 2),
                }
            });
        }

        invalidateCache('seats:');

        // Emit realtime
        const io = req.app.get('io');
        if (io) {
            io.to('seats-live').emit('seats:updated', {
                action: targetBooking ? 'swap' : 'move',
                sourceId: id,
                sourceSeat: sourceSeatNumber,
                targetSeat: targetSeatNumber,
                swappedId: targetBooking?.id || null,
            });
        }

        res.status(200).json(formatResponse(true,
            targetBooking ? 'Seats swapped successfully' : 'Seat moved successfully',
            { sourceSeat: sourceSeatNumber, targetSeat: targetSeatNumber }
        ));
    } catch (error) {
        next(error);
    }
};

// @desc    Update a booking's seat number (Staff/Admin)
// @route   PATCH /api/seats/:id/admin-update
// @access  Private (Admin, Staff, MC)
export const adminUpdateSeat = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { newSeatNumber } = req.body;

        if (!newSeatNumber) {
            return res.status(400).json(formatResponse(false, 'newSeatNumber is required'));
        }

        const booking = await prisma.seatBooking.findUnique({ where: { id } });
        if (!booking) {
            return res.status(404).json(formatResponse(false, 'Booking not found'));
        }

        const existingBooking = await prisma.seatBooking.findFirst({
            where: {
                seatNumber: newSeatNumber,
                status: { not: 'cancelled' },
                id: { not: id }
            }
        });

        if (existingBooking) {
            return res.status(400).json(formatResponse(false, `Seat ${newSeatNumber} is already booked by another attendee`));
        }

        const [section, seatId] = newSeatNumber.split('-');
        const rowLetter = seatId?.charAt(0).toLowerCase();
        const seatCol = parseInt(seatId?.substring(1));

        const updatedBooking = await prisma.seatBooking.update({
            where: { id },
            data: {
                seatNumber: newSeatNumber,
                seatSection: section,
                rowLetter,
                seatGroup: Math.ceil(seatCol / 2),
            },
            include: { user: { select: { fullName: true } } }
        });

        invalidateCache('seats:');

        const io = req.app.get('io');
        if (io) {
            io.to('seats-live').emit('seats:updated', {
                action: 'admin_update',
                bookingId: id,
                newSeatNumber,
                occupant: updatedBooking.user?.fullName
            });
        }

        res.status(200).json(
            formatResponse(true, 'Seat updated successfully', { booking: updatedBooking })
        );
    } catch (error) {
        next(error);
    }
};

// @desc    Get full student info for a seat (Staff)
// @route   GET /api/seats/student-info/:userId
// @access  Private (Staff, Admin)
export const getStudentSeatInfo = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                fullName: true,
                studentId: true,
                major: true,
                email: true,
                phone: true,
                classOf: true,
                registrations: {
                    select: {
                        parentName: true,
                        parentRelation: true,
                        guestCount: true,
                        registrationStatus: true,
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
                seatBookings: {
                    where: { status: { not: 'cancelled' } },
                    select: { seatNumber: true, seatType: true, guestName: true }
                }
            }
        });

        if (!user) {
            return res.status(404).json(formatResponse(false, 'Student not found'));
        }

        const reg = user.registrations?.[0];
        const studentSeat = user.seatBookings.find(b => b.seatType === 'student');
        const parentSeat = user.seatBookings.find(b => b.seatType === 'guest');

        res.status(200).json(formatResponse(true, 'Student info retrieved', {
            id: user.id,
            fullName: user.fullName,
            studentId: user.studentId,
            major: user.major,
            email: user.email,
            phone: user.phone,
            classOf: user.classOf,
            studentSeat: studentSeat?.seatNumber || null,
            parentSeat: parentSeat?.seatNumber || null,
            parentName: reg?.parentName || parentSeat?.guestName || null,
            parentRelation: reg?.parentRelation || null,
            registrationStatus: reg?.registrationStatus || null,
        }));
    } catch (error) {
        next(error);
    }
};
