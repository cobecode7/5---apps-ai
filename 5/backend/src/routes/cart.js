const express = require('express');
const { 
  getCartController,
  addItemToCartController,
  removeItemFromCartController,
  updateCartItemQuantityController,
  clearCartController
} = require('../controllers/cart');
const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

// Routes that require authentication
router.get('/', authenticateToken, getCartController);
router.post('/add', authenticateToken, addItemToCartController);
router.delete('/items/:productId', authenticateToken, removeItemFromCartController);
router.put('/items/:productId', authenticateToken, updateCartItemQuantityController);
router.delete('/clear', authenticateToken, clearCartController);

module.exports = router;