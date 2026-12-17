const dotenv = require('dotenv');

dotenv.config();

const validateEnv = () => {
  const isStrictProd = process.env.NODE_ENV === 'production' && process.env.STRICT_PROD === 'true';
  const devJwtDefault = 'copper_crema_dev_jwt_secret_key_2026_super_secure!';

  if (isStrictProd) {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === devJwtDefault) {
      console.error('FATAL: Strict production mode requires a secure, non-default JWT_SECRET environment variable.');
      process.exit(1);
    }
  } else {
    if (!process.env.JWT_SECRET) {
      console.warn('⚠️ [DEV NOTICE] JWT_SECRET not explicitly set; using local development secret.');
    }
  }
};

module.exports = {
  validateEnv,
};
