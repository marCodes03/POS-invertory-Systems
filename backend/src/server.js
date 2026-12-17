const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { validateEnv } = require('./config/env');
const { checkDbHealth, pool } = require('./config/db');
const apiRoutes = require('./routes/index');
const errorHandler = require('./middlewares/error');

dotenv.config();
validateEnv();

const app = express();
const PORT = process.env.PORT || 4500;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:4501';

// Middlewares
app.use(cors({
  origin: [FRONTEND_ORIGIN, 'http://localhost:4501', 'http://127.0.0.1:4501', 'http://localhost:80'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Health Check Endpoint
const handleHealthCheck = async (req, res) => {
  const dbHealth = await checkDbHealth();
  const isHealthy = dbHealth.connected;

  const payload = {
    status: isHealthy ? 'healthy' : 'degraded',
    service: 'Copper Crema Coffee POS & Inventory API',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    database: dbHealth,
    environment: process.env.NODE_ENV || 'development',
  };

  if (!isHealthy) {
    return res.status(503).json({
      success: false,
      error: {
        message: 'Database connection failed',
        code: 'DB_CONNECTION_ERROR',
        details: dbHealth.error,
      },
      data: payload,
    });
  }

  return res.status(200).json({
    success: true,
    data: payload,
  });
};

// Mount health routes
app.get('/api/health', handleHealthCheck);
app.get('/api/v1/health', handleHealthCheck);

// Mount main REST API routes (both /api/v1 and /api)
app.use('/api/v1', apiRoutes);
app.use('/api', apiRoutes);

// Root greeting route
app.get('/', (req, res) => {
  res.json({
    name: 'Copper Crema Coffee POS API',
    tagline: 'Crafted with Passion. Tracked with Precision.',
    status: 'online',
    version: '1.0.0',
    endpoints: {
      health: '/api/v1/health',
      auth: '/api/v1/auth',
      catalog: '/api/v1/products',
      categories: '/api/v1/categories',
      inventory: '/api/v1/inventory',
      orders: '/api/v1/orders',
      customers: '/api/v1/customers',
      suppliers: '/api/v1/suppliers',
      staff: '/api/v1/staff',
      dashboard: '/api/v1/dashboard/stats',
      settings: '/api/v1/settings',
    },
  });
});

// 404 Fallback Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      code: 'ROUTE_NOT_FOUND',
    },
  });
});

// Global Error Handler
app.use(errorHandler);

// Start Server
const server = app.listen(PORT, () => {
  console.log(`☕ [Copper Crema API] Server running on http://localhost:${PORT}`);
  console.log(`🩺 Health check ready at http://localhost:${PORT}/api/v1/health`);
});

// Graceful Shutdown
const handleShutdown = async (signal) => {
  console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    try {
      await pool.end();
      console.log('✓ Database connection pool closed.');
      process.exit(0);
    } catch (err) {
      console.error('Error closing database pool:', err);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

module.exports = { app, server };
