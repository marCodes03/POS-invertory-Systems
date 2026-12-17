const { query } = require('../config/db');

/**
 * GET /api/v1/categories
 */
const getCategories = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT c.*, 
              (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = true) AS product_count
       FROM categories c
       ORDER BY c.display_order ASC, c.name ASC`
    );
    res.status(200).json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/categories
 */
const createCategory = async (req, res, next) => {
  try {
    const { name, code, color_hex, display_order } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Category name is required.', code: 'VALIDATION_ERROR' },
      });
    }

    const cleanCode = (code || name.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()).trim();
    const color = color_hex || '#D97706';
    const order = display_order !== undefined ? parseInt(display_order, 10) : 0;

    const result = await query(
      `INSERT INTO categories (name, code, color_hex, display_order)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name.trim(), cleanCode, color, order]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        error: { message: 'A category with this code already exists.', code: 'DUPLICATE_CODE' },
      });
    }
    next(error);
  }
};

/**
 * PUT /api/v1/categories/:id
 */
const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, color_hex, display_order, is_active } = req.body;

    const existing = await query('SELECT * FROM categories WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Category not found.', code: 'NOT_FOUND' },
      });
    }

    const updated = await query(
      `UPDATE categories
       SET name = COALESCE($1, name),
           color_hex = COALESCE($2, color_hex),
           display_order = COALESCE($3, display_order),
           is_active = COALESCE($4, is_active),
           updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [name?.trim(), color_hex, display_order, is_active, id]
    );

    res.status(200).json({ success: true, data: updated.rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper: Generate next sequential SKU
 */
const generateSku = async (categoryCode) => {
  const prefix = `CC-${(categoryCode || 'GEN').substring(0, 4).toUpperCase()}`;
  const result = await query(
    `SELECT sku FROM products WHERE sku LIKE $1 ORDER BY sku DESC LIMIT 1`,
    [`${prefix}-%`]
  );

  let nextNum = 1;
  if (result.rows.length > 0) {
    const lastSku = result.rows[0].sku;
    const parts = lastSku.split('-');
    const lastNum = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastNum)) {
      nextNum = lastNum + 1;
    }
  }

  return `${prefix}-${String(nextNum).padStart(3, '0')}`;
};

/**
 * GET /api/v1/products/sku/generate
 */
const getNextSku = async (req, res, next) => {
  try {
    const { category_code } = req.query;
    const sku = await generateSku(category_code);
    res.status(200).json({ success: true, data: { sku } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/products
 */
const getProducts = async (req, res, next) => {
  try {
    const { category_id, search, low_stock, active } = req.query;

    let sql = `
      SELECT p.*, 
             c.name AS category_name, 
             c.code AS category_code, 
             c.color_hex AS category_color,
             CASE 
               WHEN p.stock_quantity = 0 THEN 'OUT_OF_STOCK'
               WHEN p.stock_quantity <= p.reorder_threshold THEN 'LOW_STOCK'
               ELSE 'IN_STOCK'
             END AS stock_status,
             ROUND(((p.selling_price - p.cost_price) / NULLIF(p.selling_price, 0) * 100), 1) AS margin_pct
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category_id) {
      params.push(category_id);
      sql += ` AND p.category_id = $${params.length}`;
    }

    if (active !== undefined) {
      params.push(active === 'true');
      sql += ` AND p.is_active = $${params.length}`;
    }

    if (low_stock === 'true') {
      sql += ` AND p.stock_quantity <= p.reorder_threshold`;
    }

    if (search) {
      params.push(`%${search.trim().toLowerCase()}%`);
      sql += ` AND (LOWER(p.name) LIKE $${params.length} OR LOWER(p.sku) LIKE $${params.length})`;
    }

    sql += ` ORDER BY c.display_order ASC, p.name ASC`;

    const result = await query(sql, params);
    res.status(200).json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/products/:id
 */
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await query(
      `SELECT p.*, c.name AS category_name, c.code AS category_code
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Product not found.', code: 'NOT_FOUND' },
      });
    }

    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/products
 */
const createProduct = async (req, res, next) => {
  try {
    const {
      category_id,
      name,
      sku,
      cost_price,
      selling_price,
      stock_quantity,
      reorder_threshold,
      image_url,
    } = req.body;

    if (!category_id || !name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: { message: 'Product name and category are required.', code: 'VALIDATION_ERROR' },
      });
    }

    const cost = parseFloat(cost_price || 0);
    const selling = parseFloat(selling_price || 0);

    if (selling < cost) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Selling price (₱${selling.toFixed(2)}) cannot be lower than cost price (₱${cost.toFixed(2)}).`,
          code: 'MARGIN_BELOW_COST',
        },
      });
    }

    let finalSku = sku?.trim();
    if (!finalSku) {
      const catRes = await query('SELECT code FROM categories WHERE id = $1', [category_id]);
      const catCode = catRes.rows[0]?.code || 'GEN';
      finalSku = await generateSku(catCode);
    }

    const stock = parseInt(stock_quantity || 0, 10);
    const threshold = parseInt(reorder_threshold || 10, 10);

    const result = await query(
      `INSERT INTO products (
         category_id, name, sku, cost_price, selling_price, stock_quantity, reorder_threshold, image_url
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [category_id, name.trim(), finalSku, cost, selling, stock, threshold, image_url || null]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        error: { message: 'A product with this SKU already exists.', code: 'DUPLICATE_SKU' },
      });
    }
    next(error);
  }
};

/**
 * PUT /api/v1/products/:id
 */
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      category_id,
      name,
      sku,
      cost_price,
      selling_price,
      reorder_threshold,
      image_url,
      is_active,
    } = req.body;

    const existing = await query('SELECT * FROM products WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Product not found.', code: 'NOT_FOUND' },
      });
    }

    const current = existing.rows[0];
    const newCost = cost_price !== undefined ? parseFloat(cost_price) : parseFloat(current.cost_price);
    const newSelling = selling_price !== undefined ? parseFloat(selling_price) : parseFloat(current.selling_price);

    if (newSelling < newCost) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Selling price (₱${newSelling.toFixed(2)}) cannot be lower than cost price (₱${newCost.toFixed(2)}).`,
          code: 'MARGIN_BELOW_COST',
        },
      });
    }

    const result = await query(
      `UPDATE products
       SET category_id = COALESCE($1, category_id),
           name = COALESCE($2, name),
           sku = COALESCE($3, sku),
           cost_price = $4,
           selling_price = $5,
           reorder_threshold = COALESCE($6, reorder_threshold),
           image_url = COALESCE($7, image_url),
           is_active = COALESCE($8, is_active),
           updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        category_id,
        name?.trim(),
        sku?.trim(),
        newCost,
        newSelling,
        reorder_threshold !== undefined ? parseInt(reorder_threshold, 10) : null,
        image_url,
        is_active,
        id,
      ]
    );

    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        error: { message: 'A product with this SKU already exists.', code: 'DUPLICATE_SKU' },
      });
    }
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  getNextSku,
};
