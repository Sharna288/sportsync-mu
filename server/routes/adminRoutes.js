const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const controller = require('../controllers/adminController');

const router = express.Router();
router.use(requireAuth, requireAdmin);
router.get('/dashboard', asyncHandler(controller.dashboard));
router.get('/users', asyncHandler(controller.listUsers));
router.patch('/users/:id/status', asyncHandler(controller.changeMemberStatus));
router.patch('/users/:id/role', asyncHandler(controller.changeUserRole));
router.get('/login-history', asyncHandler(controller.loginHistory));
router.get('/activity-logs', asyncHandler(controller.activityLogs));
router.get('/exports/:type', asyncHandler(controller.exportData));

module.exports = router;
