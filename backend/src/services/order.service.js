const { pool, query } = require('../config/db');

/**
 * Service: Order & POS Checkout Processing
 * Encapsulates ACID checkout, supervisor voids, and sales history.
 */
class OrderService {
  /**
   * Atomic ACID POS Checkout Transaction
   */
  async createOrder({
    cashierId,
    items,
    customerId,
    paymentMethodCode = 'CASH',
    discountPct = 0,
    amountTendered = 0,
    cardAuthRef = null,
  }) {
    if (!cashierId) {
      const err = new Error('Cashier session not identified.');
      err.statusCode = 401;
      err.code = 'UNAUTHORIZED';
      throw err;
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      const err = new Error('Order must contain at least one item.');
      err.statusCode = 400;
      err.code = 'EMPTY_CART';
      throw err;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Fetch store VAT rate
      const settingsRes = await client.query('SELECT tax_rate_pct FROM store_settings WHERE id = 1');
      const taxRatePct = parseFloat(settingsRes.rows[0]?.tax_rate_pct || 12.00);

      // 2. Lock product rows and validate inventory
      const processedItems = [];
      let subtotal = 0;

      for (const item of items) {
        const { product_id, quantity } = item;
        const qty = parseInt(quantity, 10);

        if (!product_id || isNaN(qty) || qty <= 0) {
          const err = new Error('Invalid product or quantity in order items.');
          err.statusCode = 400;
          err.code = 'INVALID_ITEM';
          throw err;
        }

        // Pessimistic Row Lock
        const prodRes = await client.query(
          `SELECT id, name, sku, stock_quantity, selling_price, cost_price, is_active
           FROM products
           WHERE id = $1 FOR UPDATE`,
          [product_id]
        );

        if (prodRes.rows.length === 0 || !prodRes.rows[0].is_active) {
          const err = new Error(`Product ${product_id} is unavailable or not found.`);
          err.statusCode = 404;
          err.code = 'PRODUCT_UNAVAILABLE';
          throw err;
        }

        const product = prodRes.rows[0];

        // Zero-Floor Inventory Guard
        if (product.stock_quantity - qty < 0) {
          const err = new Error(`Insufficient stock for "${product.name}". Requested: ${qty}, In Stock: ${product.stock_quantity}.`);
          err.statusCode = 400;
          err.code = 'INSUFFICIENT_STOCK';
          err.productId = product.id;
          err.available = product.stock_quantity;
          throw err;
        }

        const unitPrice = parseFloat(product.selling_price);
        const unitCost = parseFloat(product.cost_price);
        const lineTotal = unitPrice * qty;

        subtotal += lineTotal;

        processedItems.push({
          product,
          quantity: qty,
          unitCost,
          unitPrice,
          lineTotal,
        });
      }

      // 3. Compute Totals (Philippine BIR VAT-inclusive standard per ADR-010)
      const discountPercent = Math.max(0, Math.min(100, parseFloat(discountPct) || 0));
      const discountAmount = Math.round((subtotal * (discountPercent / 100)) * 100) / 100;
      const totalAmount = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
      const taxAmount = Math.round((totalAmount - (totalAmount / (1 + (taxRatePct / 100)))) * 100) / 100;

      const tendered = parseFloat(amountTendered) || totalAmount;
      if (tendered < totalAmount && paymentMethodCode === 'CASH') {
        const err = new Error(`Amount tendered (₱${tendered.toFixed(2)}) is less than total payable (₱${totalAmount.toFixed(2)}).`);
        err.statusCode = 400;
        err.code = 'UNDERPAID';
        throw err;
      }

      const changeAmount = Math.max(0, Math.round((tendered - totalAmount) * 100) / 100);

      // 4. Generate Collision-Safe Sequential Order Number via Stored Sequence Function (ADR-002)
      const seqRes = await client.query('SELECT get_next_order_number() AS order_number');
      const orderNumber = seqRes.rows[0].order_number;

      // 5. Insert Order Header
      const orderRes = await client.query(
        `INSERT INTO orders (
           order_number, cashier_id, customer_id, payment_method_code, subtotal,
           discount_pct, discount_amount, tax_amount, total_amount, amount_tendered,
           change_amount, card_auth_ref, status_code
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'COMPLETED')
         RETURNING *`,
        [
          orderNumber,
          cashierId,
          customerId || null,
          paymentMethodCode,
          subtotal,
          discountPercent,
          discountAmount,
          taxAmount,
          totalAmount,
          tendered,
          changeAmount,
          cardAuthRef || null,
        ]
      );

      const orderId = orderRes.rows[0].id;

      // 6. Insert Order Items, Update Product Inventory, and Append Stock Movements
      const savedItems = [];
      for (const item of processedItems) {
        const itemRes = await client.query(
          `INSERT INTO order_items (
             order_id, product_id, item_name, quantity, unit_cost_at_sale, unit_price_at_sale, line_total
           ) VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING *`,
          [
            orderId,
            item.product.id,
            item.product.name,
            item.quantity,
            item.unitCost,
            item.unitPrice,
            item.lineTotal,
          ]
        );
        savedItems.push(itemRes.rows[0]);

        const newStock = item.product.stock_quantity - item.quantity;

        // Deduct physical inventory
        await client.query(
          `UPDATE products SET stock_quantity = $1, updated_at = NOW() WHERE id = $2`,
          [newStock, item.product.id]
        );

        // Append immutable audit movement
        await client.query(
          `INSERT INTO stock_movements (
             product_id, movement_type_code, quantity_delta, balance_before, balance_after,
             user_id, order_id, reason_notes
           ) VALUES ($1, 'SALE', $2, $3, $4, $5, $6, $7)`,
          [
            item.product.id,
            -item.quantity,
            item.product.stock_quantity,
            newStock,
            cashierId,
            orderId,
            `POS Checkout Order: ${orderNumber}`,
          ]
        );
      }

      // 7. Update Customer Loyalty Points and Total Spend if customer attached
      let customerData = null;
      if (customerId) {
        const earnedPoints = Math.floor(totalAmount); // 1 pt per ₱1
        const custRes = await client.query(
          `UPDATE customers
           SET loyalty_points = loyalty_points + $1,
               total_spent = total_spent + $2,
               updated_at = NOW()
           WHERE id = $3
           RETURNING id, name, phone, loyalty_points, total_spent`,
          [earnedPoints, totalAmount, customerId]
        );
        if (custRes.rows.length > 0) {
          customerData = custRes.rows[0];
        }
      }

      await client.query('COMMIT');

      return {
        order: orderRes.rows[0],
        items: savedItems,
        customer: customerData,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Admin Supervisor Void with Automatic Restock and Loyalty Reversal
   */
  async voidOrder({ orderId, adminId, reason }) {
    if (!reason || reason.trim().length < 5) {
      const err = new Error('Void reason is mandatory and must be at least 5 characters.');
      err.statusCode = 400;
      err.code = 'REASON_REQUIRED';
      throw err;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Fetch and Lock Order
      const orderRes = await client.query(
        `SELECT * FROM orders WHERE id = $1 FOR UPDATE`,
        [orderId]
      );

      if (orderRes.rows.length === 0) {
        const err = new Error('Order not found.');
        err.statusCode = 404;
        err.code = 'NOT_FOUND';
        throw err;
      }

      const order = orderRes.rows[0];
      if (order.status_code === 'CANCELLED') {
        const err = new Error('Order has already been voided.');
        err.statusCode = 400;
        err.code = 'ALREADY_VOIDED';
        throw err;
      }

      // 2. Fetch line items to restore
      const itemsRes = await client.query(
        `SELECT * FROM order_items WHERE order_id = $1`,
        [orderId]
      );

      for (const item of itemsRes.rows) {
        const prodRes = await client.query(
          `SELECT id, name, stock_quantity FROM products WHERE id = $1 FOR UPDATE`,
          [item.product_id]
        );

        if (prodRes.rows.length > 0) {
          const currentStock = prodRes.rows[0].stock_quantity;
          const newStock = currentStock + item.quantity;

          // Restore inventory
          await client.query(
            `UPDATE products SET stock_quantity = $1, updated_at = NOW() WHERE id = $2`,
            [newStock, item.product_id]
          );

          // Append SALE_RETURN movement
          await client.query(
            `INSERT INTO stock_movements (
               product_id, movement_type_code, quantity_delta, balance_before, balance_after,
               user_id, order_id, reason_notes
             ) VALUES ($1, 'SALE_RETURN', $2, $3, $4, $5, $6, $7)`,
            [
              item.product_id,
              item.quantity,
              currentStock,
              newStock,
              adminId,
              order.id,
              `Voided Order: ${order.order_number}. Reason: ${reason.trim()}`,
            ]
          );
        }
      }

      // 3. Reverse Customer Loyalty Points and Total Spend
      if (order.customer_id) {
        const pointsToDeduct = Math.floor(parseFloat(order.total_amount));
        const totalAmount = parseFloat(order.total_amount);

        await client.query(
          `UPDATE customers
           SET loyalty_points = GREATEST(0, loyalty_points - $1),
               total_spent = GREATEST(0, total_spent - $2),
               updated_at = NOW()
           WHERE id = $3`,
          [pointsToDeduct, totalAmount, order.customer_id]
        );
      }

      // 4. Mark Order as Cancelled
      const updatedOrderRes = await client.query(
        `UPDATE orders
         SET status_code = 'CANCELLED',
             void_reason = $1,
             voided_by = $2,
             updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [reason.trim(), adminId, orderId]
      );

      await client.query('COMMIT');

      return {
        order: updatedOrderRes.rows[0],
        message: `Order ${order.order_number} has been successfully voided and inventory restored.`,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * List Orders with Pagination and Date Range Filters (ADR-003)
   */
  async listOrders({
    status,
    cashierId,
    customerId,
    search,
    startDate,
    endDate,
    limit = 50,
    offset = 0,
  }) {
    let whereClauses = ['1=1'];
    const params = [];

    if (status) {
      params.push(status);
      whereClauses.push(`o.status_code = $${params.length}`);
    }

    if (cashierId) {
      params.push(cashierId);
      whereClauses.push(`o.cashier_id = $${params.length}`);
    }

    if (customerId) {
      params.push(customerId);
      whereClauses.push(`o.customer_id = $${params.length}`);
    }

    if (startDate) {
      params.push(startDate);
      whereClauses.push(`o.created_at >= $${params.length}::timestamptz`);
    }

    if (endDate) {
      params.push(endDate);
      whereClauses.push(`o.created_at <= $${params.length}::timestamptz`);
    }

    if (search) {
      params.push(`%${search.trim().toLowerCase()}%`);
      whereClauses.push(`(LOWER(o.order_number) LIKE $${params.length} OR LOWER(c.name) LIKE $${params.length} OR c.phone LIKE $${params.length})`);
    }

    const whereSql = whereClauses.join(' AND ');

    // Count Total matching records
    const countSql = `
      SELECT COUNT(*) AS total
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE ${whereSql}
    `;
    const countRes = await query(countSql, params);
    const total = parseInt(countRes.rows[0].total, 10);

    // Fetch Paginated Rows
    params.push(parseInt(limit, 10));
    const limitIdx = params.length;
    params.push(parseInt(offset, 10));
    const offsetIdx = params.length;

    const dataSql = `
      SELECT o.*,
             u.name AS cashier_name,
             c.name AS customer_name,
             c.phone AS customer_phone,
             (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
      FROM orders o
      JOIN users u ON o.cashier_id = u.id
      LEFT JOIN customers c ON o.customer_id = c.id
      WHERE ${whereSql}
      ORDER BY o.created_at DESC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const dataRes = await query(dataSql, params);

    return {
      orders: dataRes.rows,
      total,
    };
  }

  /**
   * Get Single Order with Line Items
   */
  async getOrderById(orderId) {
    const orderRes = await query(
      `SELECT o.*,
              u.name AS cashier_name,
              c.name AS customer_name,
              c.phone AS customer_phone,
              c.loyalty_points AS customer_loyalty_points,
              v.name AS voided_by_name
       FROM orders o
       JOIN users u ON o.cashier_id = u.id
       LEFT JOIN customers c ON o.customer_id = c.id
       LEFT JOIN users v ON o.voided_by = v.id
       WHERE o.id = $1`,
      [orderId]
    );

    if (orderRes.rows.length === 0) {
      const err = new Error('Order not found.');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    const itemsRes = await query(
      `SELECT oi.*, p.sku, p.image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = $1`,
      [orderId]
    );

    return {
      ...orderRes.rows[0],
      items: itemsRes.rows,
    };
  }
}

module.exports = new OrderService();
