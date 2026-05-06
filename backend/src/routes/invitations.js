import express from 'express';
import { protect } from '../middleware/auth.js';
import {
    sendInvitation,
    getMyInvitations,
    handleRsvp,
    downloadCalendar
} from '../controllers/invitationController.js';

const router = express.Router();

// Public routes (no auth needed)
router.get('/rsvp/:token', handleRsvp);
router.get('/calendar.ics', downloadCalendar);

// Protected routes (student must be logged in)
router.post('/send', protect, sendInvitation);
router.get('/mine', protect, getMyInvitations);

export default router;
