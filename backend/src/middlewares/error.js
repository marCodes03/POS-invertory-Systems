/**
 * Centralized express error handling middleware
 * Standardized API envelope mapping for operational, validation, and PostgreSQL errors.
 */
const errorHandler = (err, req, res, next) => {
  // If headers already sent, delegate to Express default handler
  if (res.headersSent) {
    return next(err);
  }

  console.error('[Error Handler]', err);

  let statusCode = err.status || err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let code = err.code || 'INTERNAL_ERROR';

  // Map known PostgreSQL error codes if not explicitly handled
  if (err.code === '23505') {
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    message = 'A record with these unique details already exists.';
  } else if (err.code === '23503') {
    statusCode = 400;
    code = 'FOREIGN_KEY_VIOLATION';
    message = err.detail
      ? `Referenced record not found: ${err.detail}`
      : 'The referenced entity does not exist or cannot be modified.';
  } else if (err.code === '22P02') {
    statusCode = 400;
    code = 'INVALID_IDENTIFIER_FORMAT';
    message = 'Invalid ID or format provided in the request parameters.';
  }

  const errorPayload = {
    message,
    code,
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  };

  // Attach domain-specific debug/helper fields if present
  if (err.productId) errorPayload.product_id = err.productId;
  if (err.available !== undefined) errorPayload.available = err.available;

  res.status(statusCode).json({
    success: false,
    error: errorPayload,
  });
};

module.exports = errorHandler;
