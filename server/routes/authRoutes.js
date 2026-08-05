const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const controller = require('../controllers/authController');

const router = express.Router();

router.post('/register', upload.single('profilePhoto'), asyncHandler(controller.register));
router.post('/login', asyncHandler(controller.login));
router.get('/me', requireAuth, asyncHandler(controller.getCurrentUser));
router.patch('/profile', requireAuth, upload.single('profilePhoto'), asyncHandler(controller.updateProfile));
router.patch('/change-password', requireAuth, asyncHandler(controller.changePassword));
router.get('/notifications', requireAuth, asyncHandler(controller.getNotifications));
router.patch('/notifications/:id/read', requireAuth, asyncHandler(controller.markNotificationRead));

module.exports = router;
