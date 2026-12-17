const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

/**
 * GET /api/v1/staff
 */
const getStaff = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT u.id, u.name, u.email, u.role_code, u.is_active, u.created_at,
              r.name AS role_name,
              (SELECT COUNT(*) FROM orders o WHERE o.cashier_id = u.id) AS orders_processed
       FROM users u
       JOIN roles r ON u.role_code = r.code
       ORDER BY u.created_at ASC`
    );
    res.status(200).json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/staff
 */
const createStaff = async (req, res, next) => {
  try {
    const { name, email, password, role_code } = req.body;

    if (!name || !email || !password || !role_code) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Name, email, password, and role are required.',
          code: 'VALIDATION_ERROR',
        },
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Password must be at least 8 characters long.',
          code: 'WEAK_PASSWORD',
        },
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (name, email, password_hash, role_code, is_active)
       VALUES ($1, $2, $3, $4, true)
       RETURNING id, name, email, role_code, is_active, created_at`,
      [name.trim(), email.trim().toLowerCase(), hashedPassword, role_code]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        error: { message: 'A user with this email address already exists.', code: 'DUPLICATE_EMAIL' },
      });
    }
    next(error);
  }
};

/**
 * PUT /api/v1/staff/:id
 */
const updateStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, role_code, is_active } = req.body;

    const existing = await query('SELECT * FROM users WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Staff member not found.', code: 'NOT_FOUND' },
      });
    }

    const result = await query(
      `UPDATE users
       SET name = COALESCE($1, name),
           role_code = COALESCE($2, role_code),
           is_active = COALESCE($3, is_active),
           updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, email, role_code, is_active, updated_at`,
      [name?.trim(), role_code, is_active, id]
    );

    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/staff/:id/reset-password
 */
const resetPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const new_password = req.body.new_password || req.body.newPassword;

    if (!new_password || new_password.length < 8) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'New password must be at least 8 characters long.',
          code: 'WEAK_PASSWORD',
        },
      });
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);

    const result = await query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email`,
      [hashedPassword, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Staff member not found.', code: 'NOT_FOUND' },
      });
    }

    res.status(200).json({
      success: true,
      data: { message: 'Password has been successfully updated.' },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStaff,
  createStaff,
  updateStaff,
  resetPassword,
};
