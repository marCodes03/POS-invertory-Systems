const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const catalogRoutes = require('./catalog.routes');
const inventoryRoutes = require('./inventory.routes');
const ordersRoutes = require('./orders.routes');
const customersRoutes = require('./customers.routes');
const suppliersRoutes = require('./suppliers.routes');
const staffRoutes = require('./staff.routes');
const settingsRoutes = require('./settings.routes');

// Mount domain routes
router.use('/auth', authRoutes);
router.use('/', catalogRoutes);
router.use('/', inventoryRoutes);
router.use('/', ordersRoutes);
router.use('/', customersRoutes);
router.use('/', suppliersRoutes);
router.use('/', staffRoutes);
router.use('/', settingsRoutes);

module.exports = router;
