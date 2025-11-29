const express = require('express');
const { 
  createOrderController,
  getUserOrdersController,
  getOrderByIdController
} = require('../controllers/orders');
const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

// Routes that require authentication
router.post('/create', authenticateToken, createOrderController);
router.get('/', authenticateToken, getUserOrdersController);
router.get('/:id', authenticateToken, getOrderByIdController);

module.exports = router;