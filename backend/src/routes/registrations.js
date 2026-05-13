import express from 'express';
import { body } from 'express-validator';
import {
    createRegistration,
    getMyRegistration,
    updateRegistration,
    cancelRegistration,
    getAllRegistrations,
    confirmRegistration,
    toggleRegistrationStatus,
    updateLogisticsStatus,
    confirmSelfCollection,
} from '../controllers/registrationController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// Validation rules
const createRegistrationValidation = [
    body('ceremonyDate').isISO8601().withMessage('Please provide a valid ceremony date'),
];

// Routes
router.post('/', protect, authorize('student'), createRegistrationValidation, validate, createRegistration);
router.get('/me', protect, getMyRegistration);
router.put('/me/logistics', protect, authorize('student'), confirmSelfCollection);
router.get('/', protect, authorize('admin', 'staff'), getAllRegistrations);
router.put('/:id', protect, updateRegistration);
router.delete('/:id', protect, cancelRegistration);
router.patch('/:id/status', protect, authorize('admin', 'staff'), toggleRegistrationStatus);
router.put('/:id/confirm', protect, authorize('admin'), confirmRegistration);
router.patch('/:id/logistics', protect, authorize('staff', 'admin'), updateLogisticsStatus);

export default router;
