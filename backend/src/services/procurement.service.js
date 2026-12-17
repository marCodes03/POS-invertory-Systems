const { pool, query } = require('../config/db');

/**
 * Service: Suppliers & Purchase Order Procurement
 * Encapsulates PO creation, supplier catalogs, inbound shipment receiving, and inventory restock.
 */
class ProcurementService {
  /**
   * Get Paginated Suppliers
   */
  async getSuppliers({ search, limit = 50, offset = 0 }) {
    let whereClauses = ['s.is_active = true'];
    const params = [];

    if (search) {
      params.push(`%${search.trim().toLowerCase()}%`);
      whereClauses.push(`(LOWER(s.company_name) LIKE $${params.length} OR LOWER(s.contact_person) LIKE $${params.length})`);
    }

    const whereSql = whereClauses.join(' AND ');

    const countSql = `SELECT COUNT(*) AS total FROM suppliers s WHERE ${whereSql}`;
    const countRes = await query(countSql, params);
    const total = parseInt(countRes.rows[0].total, 10);

    params.push(parseInt(limit, 10));
    const limitIdx = params.length;
    params.push(parseInt(offset, 10));
    const offsetIdx = params.length;

    const sql = `
      SELECT s.*,
             (SELECT COUNT(*) FROM purchase_orders po WHERE po.supplier_id = s.id) AS po_count,
             (SELECT MAX(created_at) FROM purchase_orders po WHERE po.supplier_id = s.id) AS last_po_at
      FROM suppliers s
      WHERE ${whereSql}
      ORDER BY s.company_name ASC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const result = await query(sql, params);
    return {
      suppliers: result.rows,
      total,
    };
  }

  /**
   * Create Supplier
   */
  async createSupplier({ companyName, contactPerson, phone, email, address }) {
    if (!companyName || !companyName.trim()) {
      const err = new Error('Company name is required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    const result = await query(
      `INSERT INTO suppliers (company_name, contact_person, phone, email, address)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [companyName.trim(), contactPerson?.trim() || null, phone?.trim() || null, email?.trim() || null, address?.trim() || null]
    );

    return result.rows[0];
  }

  /**
   * Update Supplier
   */
  async updateSupplier(id, { companyName, contactPerson, phone, email, address, isActive }) {
    const existing = await query('SELECT * FROM suppliers WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      const err = new Error('Supplier not found.');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    const result = await query(
      `UPDATE suppliers
       SET company_name = COALESCE($1, company_name),
           contact_person = COALESCE($2, contact_person),
           phone = COALESCE($3, phone),
           email = COALESCE($4, email),
           address = COALESCE($5, address),
           is_active = COALESCE($6, is_active),
           updated_at = NOW()
       WHERE id = $7
       RETURNING *`,
      [companyName?.trim(), contactPerson?.trim(), phone?.trim(), email?.trim(), address?.trim(), isActive, id]
    );

    return result.rows[0];
  }

  /**
   * Get Paginated Purchase Orders
   */
  async getPurchaseOrders({ status, supplierId, limit = 50, offset = 0 }) {
    let whereClauses = ['1=1'];
    const params = [];

    if (status) {
      params.push(status);
      whereClauses.push(`po.status_code = $${params.length}`);
    }

    if (supplierId) {
      params.push(supplierId);
      whereClauses.push(`po.supplier_id = $${params.length}`);
    }

    const whereSql = whereClauses.join(' AND ');

    const countSql = `SELECT COUNT(*) AS total FROM purchase_orders po WHERE ${whereSql}`;
    const countRes = await query(countSql, params);
    const total = parseInt(countRes.rows[0].total, 10);

    params.push(parseInt(limit, 10));
    const limitIdx = params.length;
    params.push(parseInt(offset, 10));
    const offsetIdx = params.length;

    const sql = `
      SELECT po.*,
             s.company_name AS supplier_name,
             u.name AS created_by_name,
             (SELECT COUNT(*) FROM purchase_order_items poi WHERE poi.po_id = po.id) AS item_count
      FROM purchase_orders po
      JOIN suppliers s ON po.supplier_id = s.id
      JOIN users u ON po.created_by = u.id
      WHERE ${whereSql}
      ORDER BY po.created_at DESC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `;

    const result = await query(sql, params);
    return {
      purchaseOrders: result.rows,
      total,
    };
  }

  /**
   * Get Single Purchase Order with Line Items
   */
  async getPurchaseOrderById(id) {
    const poRes = await query(
      `SELECT po.*,
              s.company_name AS supplier_name,
              s.contact_person AS supplier_contact,
              s.phone AS supplier_phone,
              s.email AS supplier_email,
              u.name AS created_by_name
       FROM purchase_orders po
       JOIN suppliers s ON po.supplier_id = s.id
       JOIN users u ON po.created_by = u.id
       WHERE po.id = $1`,
      [id]
    );

    if (poRes.rows.length === 0) {
      const err = new Error('Purchase order not found.');
      err.statusCode = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }

    const itemsRes = await query(
      `SELECT poi.*, p.name AS product_name, p.sku AS product_sku
       FROM purchase_order_items poi
       JOIN products p ON poi.product_id = p.id
       WHERE poi.po_id = $1`,
      [id]
    );

    return {
      ...poRes.rows[0],
      items: itemsRes.rows,
    };
  }

  /**
   * Create Purchase Order with Atomic Sequence Number
   */
  async createPurchaseOrder({ supplierId, items, notes, userId }) {
    if (!supplierId || !items || !Array.isArray(items) || items.length === 0) {
      const err = new Error('Supplier and at least one item are required.');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Atomic sequential PO number generator (ADR-002)
      const seqRes = await client.query('SELECT get_next_po_number() AS po_number');
      const poNumber = seqRes.rows[0].po_number;

      let totalCost = 0;
      const processedItems = [];

      for (const item of items) {
        const { product_id, quantity, unit_cost } = item;
        const qty = parseInt(quantity, 10);
        const cost = parseFloat(unit_cost);

        if (!product_id || isNaN(qty) || qty <= 0 || isNaN(cost) || cost < 0) {
          const err = new Error('Invalid product, quantity, or unit cost in PO items.');
          err.statusCode = 400;
          err.code = 'INVALID_ITEM';
          throw err;
        }

        const lineTotal = Math.round(qty * cost * 100) / 100;
        totalCost += lineTotal;

        processedItems.push({
          product_id,
          quantity: qty,
          unit_cost: cost,
          line_total: lineTotal,
        });
      }

      const poRes = await client.query(
        `INSERT INTO purchase_orders (po_number, supplier_id, created_by, total_cost, notes, status_code)
         VALUES ($1, $2, $3, $4, $5, 'PENDING')
         RETURNING *`,
        [poNumber, supplierId, userId, totalCost, notes?.trim() || null]
      );

      const poId = poRes.rows[0].id;

      for (const item of processedItems) {
        await client.query(
          `INSERT INTO purchase_order_items (po_id, product_id, quantity, unit_cost, line_total)
           VALUES ($1, $2, $3, $4, $5)`,
          [poId, item.product_id, item.quantity, item.unit_cost, item.line_total]
        );
      }

      await client.query('COMMIT');

      return {
        po: poRes.rows[0],
        items: processedItems,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Receive Inbound Shipment & Atomically Restock Physical Inventory
   */
  async receivePurchaseOrder({ id, userId }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Lock PO row
      const poRes = await client.query(
        `SELECT * FROM purchase_orders WHERE id = $1 FOR UPDATE`,
        [id]
      );

      if (poRes.rows.length === 0) {
        const err = new Error('Purchase order not found.');
        err.statusCode = 404;
        err.code = 'NOT_FOUND';
        throw err;
      }

      const po = poRes.rows[0];
      if (po.status_code === 'RECEIVED') {
        const err = new Error('Purchase order has already been received.');
        err.statusCode = 400;
        err.code = 'ALREADY_RECEIVED';
        throw err;
      }

      // 2. Fetch line items
      const itemsRes = await client.query(
        `SELECT * FROM purchase_order_items WHERE po_id = $1`,
        [id]
      );

      // 3. For each item, lock product, increment stock, update cost_price, and log movement
      for (const item of itemsRes.rows) {
        const prodRes = await client.query(
          `SELECT id, name, stock_quantity, cost_price FROM products WHERE id = $1 FOR UPDATE`,
          [item.product_id]
        );

        if (prodRes.rows.length > 0) {
          const currentStock = prodRes.rows[0].stock_quantity;
          const newStock = currentStock + item.quantity;
          const newCost = parseFloat(item.unit_cost) || prodRes.rows[0].cost_price;

          // Update product stock and cost price
          await client.query(
            `UPDATE products
             SET stock_quantity = $1,
                 cost_price = $2,
                 updated_at = NOW()
             WHERE id = $3`,
            [newStock, newCost, item.product_id]
          );

          // Append RESTOCK movement
          await client.query(
            `INSERT INTO stock_movements (
               product_id, movement_type_code, quantity_delta, balance_before, balance_after,
               user_id, po_id, reason_notes
             ) VALUES ($1, 'RESTOCK', $2, $3, $4, $5, $6, $7)`,
            [
              item.product_id,
              item.quantity,
              currentStock,
              newStock,
              userId,
              po.id,
              `Inbound shipment from ${po.po_number}`,
            ]
          );
        }
      }

      // 4. Update PO status to RECEIVED
      const updatedPo = await client.query(
        `UPDATE purchase_orders
         SET status_code = 'RECEIVED',
             received_at = NOW(),
             updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [id]
      );

      await client.query('COMMIT');

      return {
        po: updatedPo.rows[0],
        message: `Shipment for ${po.po_number} successfully received and physical inventory updated.`,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = new ProcurementService();
