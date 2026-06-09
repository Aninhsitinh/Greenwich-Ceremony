import express from 'express';
import { body } from 'express-validator';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// Public route to get settings (needed for dashboard/countdown)
// Alternatively, could be protected if only logged-in users see dashboard
router.get('/', getSettings);

const updateValidation = [
    body('ceremonyDate').optional().isISO8601().withMessage('Invalid date format'),
    body('registrationDeadline').optional().isISO8601().withMessage('Invalid date format'),
    body('maxGuestPerStudent').optional().isInt({ min: 0 }).withMessage('Must be a positive integer'),
    body('venueCapacity').optional().isInt({ min: 1 }).withMessage('Must be at least 1'),
    body('isRegistrationOpen').optional().isBoolean(),
    body('ceremonyLocation').optional().isString().trim().notEmpty(),
    body('gownCollectionStartDate').optional().isISO8601(),
    body('gownCollectionEndDate').optional().isISO8601(),
    validate
];

// Protected route to update settings (Admin/Staff only)
router.put('/', protect, authorize('admin'), updateValidation, updateSettings);

export default router;
