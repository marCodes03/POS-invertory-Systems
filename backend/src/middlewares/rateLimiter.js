const rateLimit = require('express-rate-limit');

/**
 * Rate Limiter for Authentication endpoints
 * Protects against credential-stuffing and brute-force attacks.
 * Limit: 5 failed/total attempts per 15-minute sliding window per IP.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 1000 : 5,
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: {
        message: 'Too many login attempts from this IP address. Please wait 15 minutes before trying again.',
        code: 'RATE_LIMIT_EXCEEDED',
      },
    });
  },
});

module.exports = {
  authLimiter,
};
