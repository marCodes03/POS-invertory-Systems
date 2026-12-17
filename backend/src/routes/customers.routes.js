const express = require('express');
const router = express.Router();
const customersController = require('../controllers/customers.controller');
const { requireAuth } = require('../middlewares/auth');

router.get('/customers', requireAuth, customersController.getCustomers);
router.get('/customers/lookup/:phone', requireAuth, customersController.lookupCustomerByPhone);
router.get('/customers/:id', requireAuth, customersController.getCustomerById);
router.post('/customers', requireAuth, customersController.createCustomer);
router.put('/customers/:id', requireAuth, customersController.updateCustomer);

module.exports = router;
