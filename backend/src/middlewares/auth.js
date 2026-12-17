const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'copper_crema_dev_jwt_secret_key_2026_super_secure!';

/**
 * Middleware: Verify Bearer JWT and attach authenticated user to req.user
 */
const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required. Please sign in to continue.',
          code: 'UNAUTHORIZED',
        },
      });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Your session has expired or the token is invalid. Please sign in again.',
          code: 'INVALID_TOKEN',
        },
      });
    }

    // Verify user is still active in database
    const userRes = await query(
      'SELECT id, name, email, role_code, is_active FROM users WHERE id = $1',
      [decoded.id]
    );

    if (userRes.rows.length === 0 || !userRes.rows[0].is_active) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Account not found or has been deactivated.',
          code: 'USER_INACTIVE',
        },
      });
    }

    req.user = userRes.rows[0];
    next();
  } catch (error) {
    console.error('[Auth Middleware Error]', error);
    return res.status(500).json({
      success: false,
      error: {
        message: 'Authentication failed due to an internal server error.',
        code: 'AUTH_INTERNAL_ERROR',
      },
    });
  }
};

/**
 * Middleware: Require one or more roles (e.g. requireRole('ADMIN'))
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required.',
          code: 'UNAUTHORIZED',
        },
      });
    }

    if (!roles.includes(req.user.role_code)) {
      return res.status(403).json({
        success: false,
        error: {
          message: `Access denied. This action requires ${roles.join(' or ')} privileges.`,
          code: 'FORBIDDEN',
        },
      });
    }

    next();
  };
};

module.exports = {
  requireAuth,
  requireRole,
  JWT_SECRET,
};
