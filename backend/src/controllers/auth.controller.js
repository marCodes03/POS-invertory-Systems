const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { JWT_SECRET } = require('../middlewares/auth');

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * POST /api/v1/auth/login
 * Body: { email, password }
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Please provide both email address and password.',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const result = await query(
      `SELECT u.id, u.name, u.email, u.password_hash, u.role_code, u.is_active, r.name AS role_name
       FROM users u
       JOIN roles r ON u.role_code = r.code
       WHERE LOWER(u.email) = $1`,
      [trimmedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid email or password. Please verify your credentials.',
          code: 'INVALID_CREDENTIALS',
        },
      });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'This account has been deactivated. Please contact your manager.',
          code: 'ACCOUNT_DEACTIVATED',
        },
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid email or password. Please verify your credentials.',
          code: 'INVALID_CREDENTIALS',
        },
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role_code: user.role_code,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role_code: user.role_code,
          role_name: user.role_name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.name, u.email, u.role_code, u.is_active, r.name AS role_name
       FROM users u
       JOIN roles r ON u.role_code = r.code
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User profile not found.',
          code: 'USER_NOT_FOUND',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/forgot-password
 * Body: { email }
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Please provide your account email address.',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    const trimmedEmail = email.trim().toLowerCase();
    const result = await query(
      `SELECT u.id, u.name, u.email, u.role_code, u.is_active, r.name AS role_name
       FROM users u
       JOIN roles r ON u.role_code = r.code
       WHERE LOWER(u.email) = $1`,
      [trimmedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          message: `No staff account found for "${trimmedEmail}". Please check the spelling or ask your administrator.`,
          code: 'USER_NOT_FOUND',
        },
      });
    }

    const user = result.rows[0];

    return res.status(200).json({
      success: true,
      data: {
        message: `Password reset request registered for ${user.name} (${user.role_name}).`,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role_name: user.role_name,
        },
        adminContact: 'admin@coppercrema.com',
        resetInstructions: 'Contact your Store Administrator (Alex Dizon) to set your new password under Staff & Access Control, or use the emergency supervisor credentials on this terminal.',
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  getMe,
  forgotPassword,
};
