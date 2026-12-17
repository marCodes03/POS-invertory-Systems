const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5434', 10),
      user: process.env.DB_USER || 'copper_crema',
      password: process.env.DB_PASSWORD || 'copper_crema_dev_password',
      database: process.env.DB_NAME || 'copper_crema_pos',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    };

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('[DB] Unexpected error on idle PostgreSQL client:', err);
});

pool.on('connect', () => {
  // Silent or debug log for pool connection
});

const query = async (text, params) => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (process.env.NODE_ENV === 'development' && duration > 500) {
    console.warn(`[DB Slow Query] Executed in ${duration}ms: ${text}`);
  }
  return res;
};

const checkDbHealth = async () => {
  try {
    const res = await pool.query('SELECT NOW() AS current_time, current_database() AS db_name, version() AS version');
    
    // Check counts if tables exist
    let stats = null;
    try {
      const { rows: pRows } = await pool.query('SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE stock_quantity <= reorder_threshold) AS low_stock FROM products');
      const { rows: cRows } = await pool.query('SELECT COUNT(*) AS total FROM categories');
      const { rows: uRows } = await pool.query('SELECT COUNT(*) AS total FROM users');
      const { rows: sRows } = await pool.query('SELECT store_name, tax_rate_pct FROM store_settings WHERE id = 1');

      stats = {
        products: parseInt(pRows[0].total, 10),
        lowStockItems: parseInt(pRows[0].low_stock, 10),
        categories: parseInt(cRows[0].total, 10),
        users: parseInt(uRows[0].total, 10),
        storeName: sRows[0]?.store_name || 'Copper Crema Coffee',
        vatRate: parseFloat(sRows[0]?.tax_rate_pct || 12.00),
      };
    } catch {
      // Tables might not be migrated yet
    }

    return {
      connected: true,
      database: res.rows[0].db_name,
      serverTime: res.rows[0].current_time,
      version: res.rows[0].version,
      stats,
    };
  } catch (error) {
    return {
      connected: false,
      error: error.message,
    };
  }
};

module.exports = {
  pool,
  query,
  checkDbHealth,
};
