const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * JWT expiration time
 * @constant {string}
 */
const JWT_EXPIRE = '7d';

/**
 * Bcrypt salt rounds for password hashing
 * @constant {number}
 */
const SALT_ROUNDS = 12;

/**
 * Generate JWT token for user
 * @param {Object} user - User document
 * @returns {string} - Signed JWT token
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id.toString(),
      name: user.name,
      email: user.email
    },
    process.env.JWT_SECRET,
    { expiresIn: JWT_EXPIRE }
  );
};

/**
 * Format user object for response (removes sensitive data)
 * @param {Object} user - User document
 * @returns {Object} - Formatted user object
 */
const formatUserResponse = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt
});

/**
 * Register a new user
 * Validates input, hashes password with bcrypt (salt 12),
 * creates user, and returns JWT + user object
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Promise<void>}
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !name.trim()) {
      const error = new Error('Name is required');
      error.status = 400;
      throw error;
    }

    if (!email || !email.trim()) {
      const error = new Error('Email is required');
      error.status = 400;
      throw error;
    }

    if (!password) {
      const error = new Error('Password is required');
      error.status = 400;
      throw error;
    }

    if (password.length < 8) {
      const error = new Error('Password must be at least 8 characters');
      error.status = 400;
      throw error;
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      const error = new Error('Email already registered');
      error.status = 409;
      throw error;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash
    });

    // Generate token
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login existing user
 * Verifies credentials and returns JWT + user object (without password hash)
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * @returns {Promise<void>}
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !email.trim()) {
      const error = new Error('Email is required');
      error.status = 400;
      throw error;
    }

    if (!password) {
      const error = new Error('Password is required');
      error.status = 400;
      throw error;
    }

    // Find user with password hash
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      const error = new Error('Invalid credentials');
      error.status = 401;
      throw error;
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      const error = new Error('Invalid credentials');
      error.status = 401;
      throw error;
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current authenticated user
 * Protected route - returns req.user set by auth middleware
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {void}
 */
const getMe = (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
};

module.exports = {
  register,
  login,
  getMe
};
