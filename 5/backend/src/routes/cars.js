const express = require('express');
const { 
  getCarsController,
  createCarController,
  getCarByIdController,
  updateCarController,
  deleteCarController
} = require('../controllers/cars');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');

const router = express.Router();

// Public route to get all cars
router.get('/', getCarsController);

// Admin-only routes
router.post('/', authenticateToken, requireAdmin, createCarController);
router.get('/:id', getCarByIdController);
router.put('/:id', authenticateToken, requireAdmin, updateCarController);
router.delete('/:id', authenticateToken, requireAdmin, deleteCarController);

module.exports = router;