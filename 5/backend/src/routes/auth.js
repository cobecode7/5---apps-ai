const express = require('express');
const { 
  register, 
  login, 
  refreshToken, 
  logout,
  getProfile 
} = require('../controllers/auth');
const { authenticateToken } = require('../middlewares/auth');

const router = express.Router();

// Register route
router.post('/register', register);

// Login route
router.post('/login', login);

// Refresh token route
router.post('/refresh', refreshToken);

// Logout route
router.post('/logout', logout);

// Get user profile (requires authentication)
router.get('/profile', authenticateToken, getProfile);

module.exports = router;