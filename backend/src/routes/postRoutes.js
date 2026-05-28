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
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Moderation queue (must be before :id routes to avoid collision)
router.route('/moderation')
    .get(protect, authorize('staff', 'admin'), getModerationQueue);

router.route('/:id/approve')
    .put(protect, authorize('staff', 'admin'), approvePost);

router.route('/:id/reject')
    .put(protect, authorize('staff', 'admin'), rejectPost);

// Core Feed CRUD (Any authenticated user can fetch posts, create posts, or update/delete their own)
router.route('/')
    .get(getPosts)
    .post(protect, createPost);

router.route('/:id')
    .get(getPost)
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
