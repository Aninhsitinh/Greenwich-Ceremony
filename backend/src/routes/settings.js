import express from 'express';
import { body } from 'express-validator';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { protect, optionalProtect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const updateValidation = [
    body('ceremonyDate').optional({ nullable: true, checkFalsy: false }).isString().withMessage('Invalid date format'),
    body('registrationDeadline').optional({ nullable: true, checkFalsy: false }).isString().withMessage('Invalid date format'),
    body('gownCollectionStartDate').optional({ nullable: true, checkFalsy: false }).isString(),
    body('gownCollectionEndDate').optional({ nullable: true, checkFalsy: false }).isString(),
    body('rehearsalDate').optional({ nullable: true, checkFalsy: false }).isString(),
    body('maxGuestPerStudent').optional({ nullable: true }).isInt({ min: 0 }).withMessage('Must be a positive integer'),
    body('venueCapacity').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Must be at least 1'),
    body('isRegistrationOpen').optional({ nullable: true }),
    body('ceremonyLocation').optional({ nullable: true }).isString(),
    body('ceremonyMapLink').optional({ nullable: true }).isString(),
    body('rehearsalLocation').optional({ nullable: true }).isString(),
    body('rehearsalMapLink').optional({ nullable: true }).isString(),
    body('gownCollectionLocation').optional({ nullable: true }).isString(),
    body('gownCollectionMapLink').optional({ nullable: true }).isString(),
    validate
];

// Campus-specific endpoints (e.g. /api/settings/HCM)
router.get('/:campus(HCM|HN|DN|CT)', optionalProtect, getSettings);
router.put('/:campus(HCM|HN|DN|CT)', protect, authorize('admin'), updateValidation, updateSettings);

// Public route to get settings (used by LandingPage for fetching venue/dates info without login)
router.get('/public', optionalProtect, getSettings);
router.get('/public/:campus(HCM|HN|DN|CT)', optionalProtect, getSettings);

// Default route fallback
router.get('/', optionalProtect, getSettings);
router.put('/', protect, authorize('admin'), updateValidation, updateSettings);

export default router;
