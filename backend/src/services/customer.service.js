const { query } = require('../config/db');

/**
 * Service: Customer CRM & Loyalty Management
 */
class CustomerService {
  /**
   * Get Paginated Customers
   */
  async getCustomers({ search, limit = 50, offset = 0 }) {
    let whereClauses = ['c.is_active = true'];
    const params = [];

    if (search) {
      params.push(`%${search.trim().toLowerCase()}%`);
      whereClauses.push(`(LOWER(c.name) LIKE $${params.length} OR c.phone LIKE $${params.length} OR LOWER(c.email) LIKE $${params.length})`);
    }

    const whereSql = whereClauses.join(' AND ');

    const countSql = `SELECT COUNT(*) AS total FROM customers c WHERE ${whereSql}`;
    const countRes = await query(countSql, params);
    const total = parseInt(countRes.rows[0].total, 10);

    params.push(parseInt(limit, 10));
    const limitIdx = params.length;
    params.push(parseInt(offset, 10));
    const offsetIdx = params.length;

    const sql = `
      SELECT c.*,
             g.name AS gender_name,
             (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id AND o.status_code = 'COMPLETED') AS total_orders,
             (SELECT MAX(created_at) FROM orders o WHERE o.customer_id = c.id) AS last_order_at
      FROM customers c
      LEFT JOIN genders g ON c.gender_code = g.code
      WHERE ${whereSql}
      ORDER BY c.loyalty_points DESC, c.name ASC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const result = await query(sql, params);
    return {
      customers: result.rows,
      total,
    };
  }

  /**
   * Lookup Customer by exact or partial phone number
   */
  async lookupByPhone(phone) {
    const cleanPhone = phone.trim();
    const result = await query(
      `SELECT c.*, g.name AS gender_name
       FROM customers c
       LEFT JOIN genders g ON c.gender_code = g.code
       WHERE (c.phone = $1 OR c.phone LIKE $2) AND c.is_active = true
       LIMIT 1`,
      [cleanPhone, `%${cleanPhone}%`]
    );

    if (result.rows.length === 0) {
      const err = new Error('Customer not found.');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    return result.rows[0];
  }

  /**
   * Get Single Customer with Recent Order History
   */
  async getCustomerById(id) {
    const custRes = await query(
      `SELECT c.*, g.name AS gender_name
       FROM customers c
       LEFT JOIN genders g ON c.gender_code = g.code
       WHERE c.id = $1`,
      [id]
    );

    if (custRes.rows.length === 0) {
      const err = new Error('Customer not found.');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    const ordersRes = await query(
      `SELECT id, order_number, total_amount, payment_method_code, status_code, created_at
       FROM orders
       WHERE customer_id = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [id]
    );

    return {
      ...custRes.rows[0],
      orders: ordersRes.rows,
    };
  }

  /**
   * Create Customer
   */
  async createCustomer({ name, phone, email, genderCode }) {
    if (!name || !name.trim() || !phone || !phone.trim()) {
      const err = new Error('Customer name and phone number are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    try {
      const result = await query(
        `INSERT INTO customers (name, phone, email, gender_code)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [name.trim(), phone.trim(), email?.trim() || null, genderCode || 'PREFER_NOT_TO_SAY']
      );
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        const err = new Error('A customer with this phone number already exists.');
        err.statusCode = 409;
        err.code = 'DUPLICATE_PHONE';
        throw err;
      }
      throw error;
    }
  }

  /**
   * Update Customer
   */
  async updateCustomer(id, { name, phone, email, genderCode, isActive }) {
    const existing = await query('SELECT * FROM customers WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      const err = new Error('Customer not found.');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    try {
      const result = await query(
        `UPDATE customers
         SET name = COALESCE($1, name),
             phone = COALESCE($2, phone),
             email = COALESCE($3, email),
             gender_code = COALESCE($4, gender_code),
             is_active = COALESCE($5, is_active),
             updated_at = NOW()
         WHERE id = $6
         RETURNING *`,
        [name?.trim(), phone?.trim(), email?.trim(), genderCode, isActive, id]
      );
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        const err = new Error('A customer with this phone number already exists.');
        err.statusCode = 409;
        err.code = 'DUPLICATE_PHONE';
        throw err;
      }
      throw error;
    }
  }
}

module.exports = new CustomerService();
