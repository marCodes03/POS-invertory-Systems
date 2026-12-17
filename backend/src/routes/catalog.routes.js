const express = require('express');
const router = express.Router();
const catalogController = require('../controllers/catalog.controller');
const { requireAuth, requireRole } = require('../middlewares/auth');

// Categories
router.get('/categories', catalogController.getCategories);
router.post('/categories', requireAuth, requireRole('ADMIN'), catalogController.createCategory);
router.put('/categories/:id', requireAuth, requireRole('ADMIN'), catalogController.updateCategory);

// Products
router.get('/products/sku/generate', requireAuth, catalogController.getNextSku);
router.get('/products', catalogController.getProducts);
router.get('/products/:id', catalogController.getProductById);
router.post('/products', requireAuth, requireRole('ADMIN'), catalogController.createProduct);
router.put('/products/:id', requireAuth, requireRole('ADMIN'), catalogController.updateProduct);

module.exports = router;
