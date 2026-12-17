const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders.controller');
const { requireAuth, requireRole } = require('../middlewares/auth');

router.post('/orders', requireAuth, ordersController.createOrder);
router.get('/orders', requireAuth, ordersController.getOrders);
router.get('/orders/:id', requireAuth, ordersController.getOrderById);
router.post('/orders/:id/void', requireAuth, requireRole('ADMIN'), ordersController.voidOrder);

module.exports = router;
