import express from 'express';
import { protect } from '../middleware/auth.js';
import { 
    getConversations, 
    getMessages, 
    markAsRead, 
    createOrGetRoom, 
    searchUsers 
} from '../controllers/chatController.js';

const router = express.Router();

// Apply protection to all chat routes
router.use(protect);

// Conversations list for the logged-in user
router.get('/conversations', getConversations);

// Search users to start DMs
router.get('/users', searchUsers);

// Create or get DM room
router.post('/rooms', createOrGetRoom);

// Message retrieval & read state management
router.get('/:roomId/messages', getMessages);
router.put('/:roomId/read', markAsRead);

export default router;
