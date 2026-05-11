import express from 'express';
import { body } from 'express-validator';
import {
    getAvailableSeats,
    bookSeat,
    getMyBookings,
    cancelBooking,
    getAllBookings,
    adminUpdateSeat,
    staffAssignParentSeat,
    dragMoveSeat,
    getStudentSeatInfo,
} from '../controllers/seatController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// Validation rules
const bookSeatValidation = [
    body('seatNumber').notEmpty().withMessage('Seat number is required'),
];

const assignParentValidation = [
    body('userId').notEmpty().withMessage('userId is required'),
    body('seatNumber').notEmpty().withMessage('seatNumber is required'),
];

const dragMoveValidation = [
    body('targetSeatNumber').notEmpty().withMessage('targetSeatNumber is required'),
];

// ── Routes ──
router.get('/', protect, getAvailableSeats);
router.post('/book', protect, authorize('student'), bookSeatValidation, validate, bookSeat);
router.get('/my-bookings', protect, getMyBookings);
router.delete('/:id', protect, cancelBooking);
router.get('/all', protect, authorize('admin', 'staff', 'mc'), getAllBookings);

// Staff routes
router.post('/staff-assign-parent', protect, authorize('admin', 'staff'), assignParentValidation, validate, staffAssignParentSeat);
router.patch('/:id/drag-move', protect, authorize('admin', 'staff'), dragMoveValidation, validate, dragMoveSeat);
router.patch('/:id/admin-update', protect, authorize('admin', 'staff', 'mc'), adminUpdateSeat);
router.get('/student-info/:userId', protect, authorize('admin', 'staff'), getStudentSeatInfo);

export default router;
