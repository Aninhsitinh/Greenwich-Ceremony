import express from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
    getAllUsers,
    updateUserRole,
    createStaffAccount,
    getAuditLogs,
    updateUser,
    deleteUser
} from '../controllers/adminController.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(protect);
router.use(restrictTo('admin'));

// User Management
router.get('/users', getAllUsers);
router.post('/users/staff', createStaffAccount);
router.patch('/users/:id/role', updateUserRole);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Audit Logs
router.get('/audit-logs', getAuditLogs);

// Export Reports
import { exportUnreturnedGowns, exportFinancialReport } from '../controllers/exportController.js';
router.get('/export/gowns', exportUnreturnedGowns);
router.get('/export/finance', exportFinancialReport);

export default router;
