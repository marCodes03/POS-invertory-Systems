const express = require('express');
const router = express.Router();
const suppliersController = require('../controllers/suppliers.controller');
const { requireAuth, requireRole } = require('../middlewares/auth');

// Suppliers
router.get('/suppliers', requireAuth, suppliersController.getSuppliers);
router.post('/suppliers', requireAuth, requireRole('ADMIN'), suppliersController.createSupplier);
router.put('/suppliers/:id', requireAuth, requireRole('ADMIN'), suppliersController.updateSupplier);

// Purchase Orders
router.get('/purchase-orders', requireAuth, suppliersController.getPurchaseOrders);
router.get('/purchase-orders/:id', requireAuth, suppliersController.getPurchaseOrderById);
router.post('/purchase-orders', requireAuth, requireRole('ADMIN'), suppliersController.createPurchaseOrder);
router.post('/purchase-orders/:id/receive', requireAuth, requireRole('ADMIN'), suppliersController.receivePurchaseOrder);

module.exports = router;
