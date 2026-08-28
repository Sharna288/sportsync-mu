const express = require('express');
const { asyncHandler } = require('../middleware/asyncHandler');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const controller = require('../controllers/clubController');

const router = express.Router();
const adminOnly = [requireAuth, requireAdmin];

router.get('/committee', asyncHandler(controller.listCommittee));
router.post('/committee', ...adminOnly, upload.single('photo'), asyncHandler(controller.createCommitteeMember));
router.patch('/committee/:id', ...adminOnly, upload.single('photo'), asyncHandler(controller.updateCommitteeMember));
router.delete('/committee/:id', ...adminOnly, asyncHandler(controller.deleteCommitteeMember));

router.get('/events', asyncHandler(controller.listEvents));
router.post('/events', ...adminOnly, upload.single('coverImage'), asyncHandler(controller.createEvent));
router.patch('/events/:id', ...adminOnly, upload.single('coverImage'), asyncHandler(controller.updateEvent));
router.delete('/events/:id', ...adminOnly, asyncHandler(controller.deleteEvent));

router.get('/notices', asyncHandler(controller.listNotices));
router.post('/notices', ...adminOnly, asyncHandler(controller.createNotice));
router.patch('/notices/:id', ...adminOnly, asyncHandler(controller.updateNotice));
router.delete('/notices/:id', ...adminOnly, asyncHandler(controller.deleteNotice));

router.post('/events/:eventId/register', requireAuth, asyncHandler(controller.registerForEvent));
router.get('/registrations/mine', requireAuth, asyncHandler(controller.listMyRegistrations));
router.get('/registrations', ...adminOnly, asyncHandler(controller.listRegistrations));
router.patch('/registrations/:id', ...adminOnly, asyncHandler(controller.updateRegistration));

router.get('/gallery', asyncHandler(controller.listGallery));
router.post('/gallery', ...adminOnly, upload.array('images', 12), asyncHandler(controller.createGalleryItem));
router.patch('/gallery/:id', ...adminOnly, upload.array('images', 12), asyncHandler(controller.updateGalleryItem));
router.delete('/gallery/:id', ...adminOnly, asyncHandler(controller.deleteGalleryItem));

router.get('/achievements', asyncHandler(controller.listAchievements));
router.post('/achievements', ...adminOnly, upload.single('image'), asyncHandler(controller.createAchievement));
router.patch('/achievements/:id', ...adminOnly, upload.single('image'), asyncHandler(controller.updateAchievement));
router.delete('/achievements/:id', ...adminOnly, asyncHandler(controller.deleteAchievement));

module.exports = router;
