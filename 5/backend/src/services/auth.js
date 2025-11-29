const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const redis = require('ioredis');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');

// Initialize Redis client for storing refresh tokens
const redisClient = new redis({
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT || 6379,
});

// Generate JWT tokens
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
  );

  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' }
  );

  return { accessToken, refreshToken };
};

// Register a new user
const registerUser = async ({ name, email, password, phone }) => {
  // Check if user already exists
  const existingUser = await User.query().where('email', email).first();
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Create new user
  const user = new User();
  user.name = name;
  user.email = email;
  user.phone = phone || null;
  await user.setPassword(password);

  const savedUser = await User.query().insert(user);
  return savedUser;
};

// Login user
const loginUser = async (email, password) => {
  // Find user by email
  const user = await User.query().where('email', email).first();
  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Verify password
  const isValidPassword = await user.verifyPassword(password);
  if (!isValidPassword) {
    throw new Error('Invalid email or password');
  }

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user);

  // Store refresh token in Redis
  const refreshTokenKey = `refresh:${refreshToken}`;
  await redisClient.setex(refreshTokenKey, 7 * 24 * 60 * 60, user.id); // 7 days expiry

  return { user, accessToken, refreshToken };
};

// Refresh access token
const refreshAccessToken = async (refreshToken) => {
  try {
    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

    // Check if refresh token exists in Redis
    const refreshTokenKey = `refresh:${refreshToken}`;
    const storedUserId = await redisClient.get(refreshTokenKey);
    
    if (!storedUserId || parseInt(storedUserId) !== decoded.userId) {
      throw new Error('Invalid refresh token');
    }

    // Get user
    const user = await User.query().findById(decoded.userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    // Update refresh token in Redis
    await redisClient.del(refreshTokenKey);
    const newRefreshTokenKey = `refresh:${newRefreshToken}`;
    await redisClient.setex(newRefreshTokenKey, 7 * 24 * 60 * 60, user.id); // 7 days expiry

    return { user, accessToken, refreshToken: newRefreshToken };
  } catch (err) {
    throw new Error('Could not refresh access token');
  }
};

// Logout user
const logoutUser = async (refreshToken) => {
  if (refreshToken) {
    const refreshTokenKey = `refresh:${refreshToken}`;
    await redisClient.del(refreshTokenKey);
  }
};

// Get user profile
const getUserProfile = async (userId) => {
  return await User.query().findById(userId);
};

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getUserProfile
};