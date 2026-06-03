import express from 'express';
import { protect } from '../middleware/auth.js';
import { aiChat, aiChatReset, aiModerate, aiPublicChat, aiPublicChatReset } from '../controllers/aiController.js';
import { authorize } from '../middleware/auth.js';

const router = express.Router();

// Public AI Chatbot (unauthenticated)
router.post('/public-chat', aiPublicChat);
router.post('/public-chat/reset', aiPublicChatReset);

// All subsequent AI routes require authentication
router.use(protect);

// AI Chatbot (all authenticated users)
router.post('/chat', aiChat);
router.post('/chat/reset', aiChatReset);

// AI Content Moderation (staff & admin only)
router.post('/moderate', authorize('staff', 'admin'), aiModerate);

export default router;
