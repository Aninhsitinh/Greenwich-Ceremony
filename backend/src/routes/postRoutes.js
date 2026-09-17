import express from 'express';
import {
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    toggleLikePost,
    addComment,
    deleteComment,
    getModerationQueue,
    approvePost,
    rejectPost
} from '../controllers/postController.js';
import { protect, optionalProtect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Moderation queue (must be before :id routes to avoid collision)
router.route('/moderation')
    .get(protect, authorize('staff', 'admin'), getModerationQueue);

// Specific campus endpoints (e.g. GET/POST /api/posts/HCM)
router.route('/:campus(HCM|HN|DN|CT)')
    .get(optionalProtect, getPosts)
    .post(protect, createPost);

router.route('/:id/approve')
    .put(protect, authorize('staff', 'admin'), approvePost);

router.route('/:id/reject')
    .put(protect, authorize('staff', 'admin'), rejectPost);

// Core Feed CRUD (Default root endpoints)
router.route('/')
    .get(optionalProtect, getPosts)
    .post(protect, createPost);

router.route('/:id')
    .get(optionalProtect, getPost)
    .put(protect, updatePost)
    .delete(protect, deletePost);

// Likes & Comments
router.route('/:id/like')
    .post(protect, toggleLikePost);

router.route('/:id/comments')
    .post(protect, addComment);

router.route('/:id/comments/:commentId')
    .delete(protect, deleteComment);

export default router;
