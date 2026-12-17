const { query } = require('../config/db');

/**
 * GET /api/v1/settings
 */
const getSettings = async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM store_settings WHERE id = 1');
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Settings record not found.', code: 'NOT_FOUND' },
      });
    }
    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/settings
 */
const updateSettings = async (req, res, next) => {
  try {
    const {
      store_name,
      address,
      phone,
      tax_rate_pct,
      receipt_header,
      receipt_footer,
      discount_tiers,
      qr_image_url,
      qr_codes,
    } = req.body;

    const discountTiersParam =
      discount_tiers !== undefined
        ? typeof discount_tiers === 'string'
          ? discount_tiers
          : JSON.stringify(discount_tiers)
        : null;

    const qrCodesParam =
      qr_codes !== undefined
        ? typeof qr_codes === 'string'
          ? qr_codes
          : JSON.stringify(qr_codes)
        : null;

    // Determine fallback qr_image_url from qr_codes if present
    let derivedQrImage = qr_image_url;
    if (derivedQrImage === undefined && Array.isArray(qr_codes) && qr_codes.length > 0) {
      const defaultQr = qr_codes.find((q) => q.is_default) || qr_codes[0];
      derivedQrImage = defaultQr?.image_url || null;
    }

    const hasQrUpdate = derivedQrImage !== undefined;

    const result = await query(
      `UPDATE store_settings
       SET store_name = COALESCE($1, store_name),
           address = COALESCE($2, address),
           phone = COALESCE($3, phone),
           tax_rate_pct = COALESCE($4, tax_rate_pct),
           receipt_header = COALESCE($5, receipt_header),
           receipt_footer = COALESCE($6, receipt_footer),
           discount_tiers = COALESCE($7::jsonb, discount_tiers),
           qr_image_url = CASE WHEN $8::boolean THEN $9 ELSE qr_image_url END,
           qr_codes = COALESCE($10::jsonb, qr_codes),
           updated_at = NOW()
       WHERE id = 1
       RETURNING *`,
      [
        store_name?.trim(),
        address?.trim(),
        phone?.trim(),
        tax_rate_pct,
        receipt_header?.trim(),
        receipt_footer?.trim(),
        discountTiersParam,
        hasQrUpdate,
        derivedQrImage || null,
        qrCodesParam,
      ]
    );

    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/dashboard/stats
 * Executive KPI summary, dynamic timeframe trend, and top 5 best sellers
 * Query param: ?timeframe=today | 7d | month (defaults to 7d)
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const timeframe = req.query.timeframe === 'today' || req.query.timeframe === 'month' 
      ? req.query.timeframe 
      : '7d';

    // 1. KPI cards filtered by timeframe
    let dateFilterClause = "o.created_at >= CURRENT_DATE - INTERVAL '6 days'";
    if (timeframe === 'today') {
      dateFilterClause = "o.created_at >= CURRENT_DATE";
    } else if (timeframe === 'month') {
      dateFilterClause = "o.created_at >= DATE_TRUNC('month', CURRENT_DATE)";
    }

    const revenueRes = await query(`
      SELECT 
        COALESCE(SUM(total_amount), 0) AS total_revenue,
        COUNT(*) AS total_orders
      FROM orders o
      WHERE o.status_code = 'COMPLETED'
        AND ${dateFilterClause}
    `);

    const lowStockRes = await query(`
      SELECT COUNT(*) AS count
      FROM products
      WHERE is_active = true AND stock_quantity <= reorder_threshold
    `);

    const productsRes = await query(`
      SELECT COUNT(*) AS count
      FROM products
      WHERE is_active = true
    `);

    // 2. Trend series based on timeframe
    let trendRes;
    if (timeframe === 'today') {
      // Intraday 2-hour pacing intervals (8 AM to 8 PM)
      trendRes = await query(`
        SELECT 
          TO_CHAR(h.hour, 'FMHH12 AM') AS day_name,
          h.hour AS date,
          COALESCE(SUM(o.total_amount), 0) AS revenue,
          COUNT(o.id) AS order_count
        FROM generate_series(
          DATE_TRUNC('day', CURRENT_DATE) + INTERVAL '8 hours',
          DATE_TRUNC('day', CURRENT_DATE) + INTERVAL '20 hours',
          '2 hours'::interval
        ) h(hour)
        LEFT JOIN orders o ON o.status_code = 'COMPLETED' 
          AND o.created_at >= h.hour 
          AND o.created_at < h.hour + INTERVAL '2 hours'
        GROUP BY h.hour
        ORDER BY h.hour ASC
      `);
    } else if (timeframe === 'month') {
      // Rolling 4-week / monthly pacing in 4-day intervals
      trendRes = await query(`
        SELECT 
          TO_CHAR(d.day, 'Mon DD') AS day_name,
          d.day::date AS date,
          COALESCE(SUM(o.total_amount), 0) AS revenue,
          COUNT(o.id) AS order_count
        FROM generate_series(
          CURRENT_DATE - INTERVAL '24 days',
          CURRENT_DATE,
          '4 days'::interval
        ) d(day)
        LEFT JOIN orders o ON o.status_code = 'COMPLETED' 
          AND o.created_at >= d.day 
          AND o.created_at < d.day + INTERVAL '4 days'
        GROUP BY d.day
        ORDER BY d.day ASC
      `);
    } else {
      // Default: 7-day daily trend
      trendRes = await query(`
        SELECT 
          TO_CHAR(d.day, 'Dy') AS day_name,
          d.day::date AS date,
          COALESCE(SUM(o.total_amount), 0) AS revenue,
          COUNT(o.id) AS order_count
        FROM generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, '1 day'::interval) d(day)
        LEFT JOIN orders o ON o.status_code = 'COMPLETED' AND o.created_at::date = d.day::date
        GROUP BY d.day
        ORDER BY d.day ASC
      `);
    }

    // 3. Top 5 Best-Selling Products Leaderboard
    const topProductsRes = await query(`
      SELECT 
        p.id,
        p.name,
        c.name AS category_name,
        SUM(oi.quantity) AS units_sold,
        SUM(oi.line_total) AS total_sales
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.status_code = 'COMPLETED'
        AND ${dateFilterClause}
      GROUP BY p.id, p.name, c.name
      ORDER BY units_sold DESC
      LIMIT 5
    `);

    // If top products within window is empty (e.g. today early morning), fallback to all-time top 5
    let finalTopProducts = topProductsRes.rows;
    if (finalTopProducts.length === 0) {
      const fallbackTopRes = await query(`
        SELECT 
          p.id,
          p.name,
          c.name AS category_name,
          SUM(oi.quantity) AS units_sold,
          SUM(oi.line_total) AS total_sales
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        JOIN categories c ON p.category_id = c.id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.status_code = 'COMPLETED'
        GROUP BY p.id, p.name, c.name
        ORDER BY units_sold DESC
        LIMIT 5
      `);
      finalTopProducts = fallbackTopRes.rows;
    }

    // 4. Category Sales Share Breakdown
    const catSalesRes = await query(`
      SELECT 
        c.id,
        c.name AS category_name,
        c.color_hex,
        COALESCE(SUM(oi.line_total), 0) AS total_sales,
        COALESCE(SUM(oi.quantity), 0) AS units_sold
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      LEFT JOIN order_items oi ON oi.product_id = p.id
      LEFT JOIN orders o ON oi.order_id = o.id AND o.status_code = 'COMPLETED' AND ${dateFilterClause}
      WHERE c.is_active = true
      GROUP BY c.id, c.name, c.color_hex, c.display_order
      HAVING COALESCE(SUM(oi.line_total), 0) > 0
      ORDER BY total_sales DESC
    `);

    let finalCatSales = catSalesRes.rows;
    if (finalCatSales.length === 0) {
      const fallbackCatRes = await query(`
        SELECT 
          c.id,
          c.name AS category_name,
          c.color_hex,
          COALESCE(SUM(oi.line_total), 0) AS total_sales,
          COALESCE(SUM(oi.quantity), 0) AS units_sold
        FROM categories c
        LEFT JOIN products p ON p.category_id = c.id
        LEFT JOIN order_items oi ON oi.product_id = p.id
        LEFT JOIN orders o ON oi.order_id = o.id AND o.status_code = 'COMPLETED'
        WHERE c.is_active = true
        GROUP BY c.id, c.name, c.color_hex, c.display_order
        HAVING COALESCE(SUM(oi.line_total), 0) > 0
        ORDER BY total_sales DESC
      `);
      finalCatSales = fallbackCatRes.rows;
    }

    const catSalesSum = finalCatSales.reduce((acc, r) => acc + parseFloat(r.total_sales), 0);
    const categoryShare = finalCatSales.map((r) => ({
      id: r.id,
      name: r.category_name,
      color: r.color_hex || '#D97706',
      totalSales: parseFloat(r.total_sales),
      unitsSold: parseInt(r.units_sold, 10),
      percentage: catSalesSum > 0 ? Math.round((parseFloat(r.total_sales) / catSalesSum) * 1000) / 10 : 0,
    }));

    const totalRev = parseFloat(revenueRes.rows[0]?.total_revenue || 0);
    const totalOrd = parseInt(revenueRes.rows[0]?.total_orders || 0, 10);

    res.status(200).json({
      success: true,
      data: {
        timeframe,
        kpis: {
          periodRevenue: totalRev,
          periodOrders: totalOrd,
          todayRevenue: totalRev, // fallback compatibility
          todayOrders: totalOrd,   // fallback compatibility
          lowStockCount: parseInt(lowStockRes.rows[0]?.count || 0, 10),
          activeProductsCount: parseInt(productsRes.rows[0]?.count || 0, 10),
        },
        sevenDayTrend: trendRes.rows.map((row) => ({
          day: row.day_name,
          date: row.date,
          revenue: parseFloat(row.revenue),
          orders: parseInt(row.order_count, 10),
        })),
        topProducts: finalTopProducts.map((row, idx) => ({
          rank: idx + 1,
          name: row.name,
          category: row.category_name,
          unitsSold: parseInt(row.units_sold, 10),
          totalSales: parseFloat(row.total_sales),
        })),
        categoryShare,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSettings,
  updateSettings,
  getDashboardStats,
};
