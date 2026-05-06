import prisma from '../prisma.js';
import { formatResponse } from '../utils/helpers.js';
import { updateJourneyStatus } from '../utils/journeyHelpers.js';
import { withCache, invalidateCache, TTL } from '../utils/cache.js';

// @desc    Get available seats
// @route   GET /api/seats
// @access  Private
export const getAvailableSeats = async (req, res, next) => {
    try {
        // Cache key theo role — student và staff nhìn thấy dữ liệu khác nhau
        const cacheKey = `seats:available:${req.user.role}`;

        const result = await withCache(cacheKey, async () => {
            const booked = await prisma.seatBooking.findMany({
                where: { status: { not: 'cancelled' } },
                include: {
                    user: {
                        select: {
                            fullName: true,
                            studentId: true,
                            journeyPaymentCompleted: true
                        }
                    }
                }
            });

            const transformedBookedSeats = booked.map(seat => {
                let label = 'Occupied';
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
                    ...((req.user.role !== 'student') ? {
                        user: seat.user,
                        guestRelation: seat.guestRelation,
                        guestPhone: seat.guestPhone
                    } : {})
                };
            });

            // Settings được cache riêng bởi settingsController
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

// @desc    Book seat
// @route   POST /api/seats/book
// @access  Private (Student)
export const bookSeat = async (req, res, next) => {
    try {
        const { seatNumber, seatType, guestName, guestRelation, guestPhone } = req.body;

        // NEW FORMAT: Section-RowCol (e.g., L1-A1)
        if (!seatNumber.includes('-')) {
            return res.status(400).json(formatResponse(false, 'Invalid seat format. Expected Section-RowCol (e.g., L1-A1)'));
        }

        const [section, seatId] = seatNumber.split('-');
        const rowLetter = seatId.charAt(0).toLowerCase();
        const seatCol = parseInt(seatId.substring(1));
        const seatSubtype = (seatCol % 2 === 1) ? 1 : 2; // Odd: Student, Even: Guest

        // Enforce seatType based on seatSubtype
        if (seatSubtype === 1 && seatType !== 'student') {
            return res.status(400).json(formatResponse(false, 'Odd numbered seats must be booked as "student"'));
        }
        if (seatSubtype === 2 && seatType !== 'guest') {
            return res.status(400).json(formatResponse(false, 'Even numbered seats must be booked as "guest"'));
        }

        // Check if seat is already booked
        const existingBooking = await prisma.seatBooking.findFirst({
            where: {
                seatNumber,
                status: { not: 'cancelled' },
            }
        });

        if (existingBooking) {
            return res.status(400).json(formatResponse(false, 'Seat is already booked'));
        }

        // Logic for paired booking
        if (seatType === 'student') {
            // Check if student already has a seat
            const existingStudentSeat = await prisma.seatBooking.findFirst({
                where: {
                    userId: req.user.id,
                    seatType: 'student',
                    status: { not: 'cancelled' },
                }
            });
            if (existingStudentSeat) {
                return res.status(400).json(formatResponse(false, 'You have already booked your student seat'));
            }
        }

        if (seatType === 'guest') {
            // Check registration for guest count
            const registration = await prisma.registration.findFirst({
                where: { userId: req.user.id }
            });

            if (!registration) {
                return res.status(400).json(formatResponse(false, 'Please complete your registration first'));
            }

            if (registration.guestCount < 1) {
                return res.status(400).json(formatResponse(false, 'Your registration does not include guest seats'));
            }

            // Ensure they book the guest seat in THEIR group (the one matching their student seat)
            const myStudentSeat = await prisma.seatBooking.findFirst({
                where: {
                    userId: req.user.id,
                    seatType: 'student',
                    status: { not: 'cancelled' },
                }
            });

            if (!myStudentSeat) {
                return res.status(400).json(formatResponse(false, 'Please book your student seat first'));
            }

            // In new system, guest seat is usually (student seat number + 1) if student is odd
            const studentSeatNum = myStudentSeat.seatNumber;
            const [sSection, sSeatId] = studentSeatNum.split('-');
            const sRow = sSeatId.charAt(0).toLowerCase();
            const sCol = parseInt(sSeatId.substring(1));

            const expectedGuestCol = sCol + 1;
            const expectedGuestSeatId = `${sSection}-${sRow.toUpperCase()}${expectedGuestCol}`;

            if (seatNumber !== expectedGuestSeatId) {
                return res.status(400).json(formatResponse(false, `You must book guest seat ${expectedGuestSeatId} to match your student seat`));
            }

            const existingGuestSeat = await prisma.seatBooking.findFirst({
                where: {
                    userId: req.user.id,
                    seatType: 'guest',
                    status: { not: 'cancelled' },
                }
            });
            if (existingGuestSeat) {
                return res.status(400).json(formatResponse(false, 'You have already booked your guest seat'));
            }
        }

        // Create booking
        const booking = await prisma.seatBooking.create({
            data: {
                userId: req.user.id,
                seatNumber,
                seatType,
                seatSection: section,
                rowLetter,
                seatGroup: Math.ceil(seatCol / 2),
                guestName,
                guestRelation,
                guestPhone,
            },
            include: {
                user: {
                    select: { fullName: true, email: true, studentId: true }
                }
            }
        });

        // Update user journey status
        await updateJourneyStatus(req.user.id, { seatsBooked: true });

        // ✅ Invalidate seat cache sau khi có booking mới
        invalidateCache('seats:');

        res.status(201).json(formatResponse(true, 'Seat booked successfully', { booking }));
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
                user: {
                    select: { fullName: true, email: true, studentId: true }
                }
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

        const booking = await prisma.seatBooking.findUnique({
            where: { id }
        });

        if (!booking) {
            return res.status(404).json(
                formatResponse(false, 'Booking not found')
            );
        }

        // Check ownership
        if (req.user.role === 'student' && booking.userId !== req.user.id) {
            return res.status(403).json(
                formatResponse(false, 'Not authorized to cancel this booking')
            );
        }

        await prisma.seatBooking.update({
            where: { id },
            data: { status: 'cancelled' }
        });

        // ✅ Invalidate seat cache sau khi cancel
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
        if (status) {
            where.status = status;
        }
        if (seatType) {
            where.seatType = seatType;
        }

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

        const booking = await prisma.seatBooking.findUnique({
            where: { id }
        });

        if (!booking) {
            return res.status(404).json(formatResponse(false, 'Booking not found'));
        }

        // Check if the new seat is already taken by someone else (optional: you may allow overlaps for event day shuffling, but best to warn or prevent)
        const existingBooking = await prisma.seatBooking.findFirst({
            where: {
                seatNumber: newSeatNumber,
                status: { not: 'cancelled' },
                id: { not: id } // Exclude the current booking
            }
        });

        if (existingBooking) {
            return res.status(400).json(formatResponse(false, `Seat ${newSeatNumber} is already booked by another attendee`));
        }

        const updatedBooking = await prisma.seatBooking.update({
            where: { id },
            data: { seatNumber: newSeatNumber },
            include: { user: { select: { fullName: true } } }
        });

        // Optional: Broadcast changes to sockets if you want live seat updates everywhere
        const io = req.app.get('io');
        if (io) {
            io.to('ceremony').emit('ceremony:queue_updated', {
                message: `Seat updated for ${updatedBooking.user.fullName}`
            });
        }

        res.status(200).json(
            formatResponse(true, 'Seat updated successfully', { booking: updatedBooking })
        );
    } catch (error) {
        next(error);
    }
};
