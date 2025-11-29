const express = require('express');
const { 
  getProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  deleteProductController
} = require('../controllers/products');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/', getProductsController);
router.get('/:id', getProductByIdController);

// Admin-only routes
router.post('/', authenticateToken, requireAdmin, createProductController);
router.put('/:id', authenticateToken, requireAdmin, updateProductController);
router.delete('/:id', authenticateToken, requireAdmin, deleteProductController);

module.exports = router;