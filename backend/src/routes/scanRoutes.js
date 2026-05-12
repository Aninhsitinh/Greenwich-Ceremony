import express from 'express';
import { scanLogistics, scanReturn } from '../controllers/scanController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Tất cả các route scan đều yêu cầu Staff hoặc Admin
router.use(protect);
router.use(authorize('staff', 'admin'));

router.post('/logistics', scanLogistics);
router.post('/return', scanReturn);

export default router;
