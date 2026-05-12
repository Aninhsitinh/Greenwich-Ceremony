import express from 'express';
import { body } from 'express-validator';
import {
    getAvailableSeats,
    getMyBookings,
    cancelBooking,
    getAllBookings,
    adminUpdateSeat,
    staffAssignSeats,
    dragMoveSeat,
    getStudentSeatInfo,
} from '../controllers/seatController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// ── Validation rules ──
const assignSeatsValidation = [
    body('userId').notEmpty().withMessage('userId is required'),
    body('studentSeatNumber').optional().notEmpty(),
    body('parentSeat1Number').optional().notEmpty(),
    body('parentSeat2Number').optional().notEmpty(),
];

const dragMoveValidation = [
    body('targetSeatNumber').notEmpty().withMessage('targetSeatNumber is required'),
];

// ── Student routes (read-only) ──
router.get('/', protect, getAvailableSeats);
router.get('/my-bookings', protect, getMyBookings);
router.delete('/:id', protect, authorize('admin', 'staff'), cancelBooking); // chỉ staff mới cancel được

// ── Staff / Admin routes ──
router.get('/all', protect, authorize('admin', 'staff', 'mc'), getAllBookings);
router.post('/staff-assign', protect, authorize('admin', 'staff'), assignSeatsValidation, validate, staffAssignSeats);
router.patch('/:id/drag-move', protect, authorize('admin', 'staff'), dragMoveValidation, validate, dragMoveSeat);
router.patch('/:id/admin-update', protect, authorize('admin', 'staff', 'mc'), adminUpdateSeat);
router.get('/student-info/:userId', protect, authorize('admin', 'staff'), getStudentSeatInfo);

export default router;
