const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staff.controller');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.get('/staff', requireAuth, requireRole('ADMIN'), staffController.getStaff);
router.post('/staff', requireAuth, requireRole('ADMIN'), staffController.createStaff);
router.put('/staff/:id', requireAuth, requireRole('ADMIN'), staffController.updateStaff);
router.post('/staff/:id/reset-password', requireAuth, requireRole('ADMIN'), staffController.resetPassword);

module.exports = router;
