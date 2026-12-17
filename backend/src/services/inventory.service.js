const { pool, query } = require('../config/db');

/**
 * Service: Inventory Management & Stock Movements
 * Encapsulates stock audits, write-offs, restocks, and movement history.
 */
class InventoryService {
  /**
   * Get Paginated Inventory Stock Status
   */
  async getInventory({ status, search, limit = 50, offset = 0 }) {
    let whereClauses = ['p.is_active = true'];
    const params = [];

    if (status === 'OUT_OF_STOCK') {
      whereClauses.push('p.stock_quantity = 0');
    } else if (status === 'LOW_STOCK') {
      whereClauses.push('p.stock_quantity > 0 AND p.stock_quantity <= p.reorder_threshold');
    } else if (status === 'IN_STOCK') {
      whereClauses.push('p.stock_quantity > p.reorder_threshold');
    }

    if (search) {
      params.push(`%${search.trim().toLowerCase()}%`);
      whereClauses.push(`(LOWER(p.name) LIKE $${params.length} OR LOWER(p.sku) LIKE $${params.length})`);
    }

    const whereSql = whereClauses.join(' AND ');

    // Total Count
    const countSql = `
      SELECT COUNT(*) AS total
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE ${whereSql}
    `;
    const countRes = await query(countSql, params);
    const total = parseInt(countRes.rows[0].total, 10);

    // Paginated Items
    params.push(parseInt(limit, 10));
    const limitIdx = params.length;
    params.push(parseInt(offset, 10));
    const offsetIdx = params.length;

    const sql = `
      SELECT p.id AS product_id,
             p.name AS product_name,
             p.sku,
             p.cost_price,
             p.selling_price,
             p.stock_quantity,
             p.reorder_threshold,
             c.name AS category_name,
             c.color_hex AS category_color,
             CASE 
               WHEN p.stock_quantity = 0 THEN 'OUT_OF_STOCK'
               WHEN p.stock_quantity <= p.reorder_threshold THEN 'LOW_STOCK'
               ELSE 'IN_STOCK'
             END AS stock_status,
             (SELECT created_at FROM stock_movements sm WHERE sm.product_id = p.id ORDER BY created_at DESC LIMIT 1) AS last_movement_at
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE ${whereSql}
      ORDER BY p.stock_quantity ASC, p.name ASC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const result = await query(sql, params);
    return {
      items: result.rows,
      total,
    };
  }

  /**
   * Adjust Physical Stock with Mandatory Audit Ledger Entry
   */
  async adjustStock({ productId, movementTypeCode, quantity, reasonNotes, userId }) {
    if (!productId || !movementTypeCode || quantity === undefined) {
      const err = new Error('Product, movement type, and quantity are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 0) {
      const err = new Error('Quantity must be a positive integer.');
      err.statusCode = 400;
      err.code = 'INVALID_QUANTITY';
      throw err;
    }

    // Reason notes check for deductions & corrections
    if (['DAMAGE', 'EXPIRED', 'AUDIT_CORRECTION'].includes(movementTypeCode)) {
      if (!reasonNotes || reasonNotes.trim().length < 5) {
        const err = new Error('Adjustment reason note is required (minimum 5 characters).');
        err.statusCode = 400;
        err.code = 'REASON_REQUIRED';
        throw err;
      }
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Pessimistic Lock on product stock
      const prodRes = await client.query(
        `SELECT id, name, sku, stock_quantity FROM products WHERE id = $1 FOR UPDATE`,
        [productId]
      );

      if (prodRes.rows.length === 0) {
        const err = new Error('Product not found.');
        err.statusCode = 404;
        err.code = 'NOT_FOUND';
        throw err;
      }

      const currentStock = prodRes.rows[0].stock_quantity;
      let newStock = currentStock;
      let delta = 0;

      switch (movementTypeCode) {
        case 'RESTOCK':
          delta = qty;
          newStock = currentStock + delta;
          break;
        case 'DAMAGE':
        case 'EXPIRED':
          delta = -qty;
          newStock = currentStock + delta;
          if (newStock < 0) {
            const err = new Error(`Cannot deduct ${qty} items. Only ${currentStock} in stock.`);
            err.statusCode = 400;
            err.code = 'INSUFFICIENT_STOCK';
            throw err;
          }
          break;
        case 'AUDIT_CORRECTION':
          delta = qty - currentStock;
          newStock = qty;
          break;
        default: {
          const err = new Error(`Invalid movement type: ${movementTypeCode}`);
          err.statusCode = 400;
          err.code = 'INVALID_TYPE';
          throw err;
        }
      }

      // Update product stock balance
      await client.query(
        `UPDATE products SET stock_quantity = $1, updated_at = NOW() WHERE id = $2`,
        [newStock, productId]
      );

      // Write immutable audit ledger entry
      const movementRes = await client.query(
        `INSERT INTO stock_movements (
           product_id, movement_type_code, quantity_delta, balance_before, balance_after, user_id, reason_notes
         ) VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [productId, movementTypeCode, delta, currentStock, newStock, userId, reasonNotes?.trim() || null]
      );

      await client.query('COMMIT');

      return {
        product: {
          id: productId,
          name: prodRes.rows[0].name,
          sku: prodRes.rows[0].sku,
          stock_quantity: newStock,
          previous_stock: currentStock,
          delta,
        },
        movement: movementRes.rows[0],
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get Paginated Stock Movement History
   */
  async getMovements({ productId, movementTypeCode, limit = 50, offset = 0 }) {
    let whereClauses = ['1=1'];
    const params = [];

    if (productId) {
      params.push(productId);
      whereClauses.push(`sm.product_id = $${params.length}`);
    }

    if (movementTypeCode) {
      params.push(movementTypeCode);
      whereClauses.push(`sm.movement_type_code = $${params.length}`);
    }

    const whereSql = whereClauses.join(' AND ');

    // Total Count
    const countSql = `
      SELECT COUNT(*) AS total
      FROM stock_movements sm
      WHERE ${whereSql}
    `;
    const countRes = await query(countSql, params);
    const total = parseInt(countRes.rows[0].total, 10);

    // Paginated Items
    params.push(parseInt(limit, 10));
    const limitIdx = params.length;
    params.push(parseInt(offset, 10));
    const offsetIdx = params.length;

    const sql = `
      SELECT sm.*, 
             p.name AS product_name, 
             p.sku AS product_sku,
             u.name AS user_name,
             mt.name AS movement_type_name
      FROM stock_movements sm
      JOIN products p ON sm.product_id = p.id
      JOIN movement_types mt ON sm.movement_type_code = mt.code
      LEFT JOIN users u ON sm.user_id = u.id
      WHERE ${whereSql}
      ORDER BY sm.created_at DESC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const result = await query(sql, params);
    return {
      movements: result.rows,
      total,
    };
  }
}

module.exports = new InventoryService();
