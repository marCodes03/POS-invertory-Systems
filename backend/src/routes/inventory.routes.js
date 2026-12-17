const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventory.controller');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.get('/inventory', requireAuth, inventoryController.getInventory);
router.post('/inventory/adjust', requireAuth, requireRole('ADMIN'), inventoryController.adjustStock);
router.get('/inventory/movements', requireAuth, inventoryController.getMovements);

module.exports = router;
