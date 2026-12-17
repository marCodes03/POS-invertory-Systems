const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settings.controller');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.get('/settings', requireAuth, settingsController.getSettings);
router.put('/settings', requireAuth, requireRole('ADMIN'), settingsController.updateSettings);
router.get('/dashboard/stats', requireAuth, settingsController.getDashboardStats);

module.exports = router;
