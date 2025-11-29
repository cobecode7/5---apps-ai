const { 
  registerUser, 
  loginUser, 
  refreshAccessToken, 
  logoutUser,
  getUserProfile 
} = require('../services/auth');
const { userSchemas } = require('../middlewares/validation');

// Handle user registration
const register = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = userSchemas.register.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, email, password, phone } = value;

    // Register user
    const user = await registerUser({ name, email, password, phone });

    // Respond with user data (excluding password)
    const { password_hash, ...userWithoutPassword } = user;
    res.status(201).json({ user: userWithoutPassword });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Handle user login
const login = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = userSchemas.login.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { email, password } = value;

    // Login user
    const { user, accessToken, refreshToken } = await loginUser(email, password);

    // Set access token as httpOnly cookie
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 15 * 60 * 1000, // 15 minutes
      sameSite: 'strict',
    });

    // Respond with refresh token (to be stored by client if needed, or in Redis as implemented)
    res.json({ 
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, is_admin: user.is_admin },
      refreshToken // This can be stored in an httpOnly cookie too if preferred
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Refresh access token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    const { user, accessToken, refreshToken: newRefreshToken } = await refreshAccessToken(token);

    // Set new access token as httpOnly cookie
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 15 * 60 * 1000, // 15 minutes
      sameSite: 'strict',
    });

    res.json({ 
      message: 'Token refreshed successfully',
      user: { id: user.id, name: user.name, email: user.email, is_admin: user.is_admin },
      refreshToken: newRefreshToken
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Handle user logout
const logout = async (req, res) => {
  try {
    // Get refresh token either from request body or from a custom header
    // (since it might not be sent in cookies for security reasons)
    const { refreshToken: token } = req.body;

    // Logout user
    await logoutUser(token);

    // Clear access token cookie
    res.clearCookie('access_token');

    res.json({ message: 'Logout successful' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get user profile
const getProfile = async (req, res) => {
  try {
    const user = await getUserProfile(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password_hash, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getProfile
};