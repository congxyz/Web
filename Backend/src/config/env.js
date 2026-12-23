const path = require('path');
const dotenv = require('dotenv');

const ENV_FILE_PATH = path.resolve(__dirname, '../../.env');
dotenv.config({ path: ENV_FILE_PATH });

const toInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const parseOrigins = (raw) => {
  if (!raw || raw.trim() === '*') return '*';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

module.exports = {
  port: toInt(process.env.PORT, 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    connectionString: process.env.DATABASE_URL || '',
    host: process.env.DB_HOST || 'localhost',
    port: toInt(process.env.DB_PORT, 5000),
    database: process.env.DB_NAME || 'CTTSHOP',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'cttshop_default_dev_secret_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  bcrypt: {
    saltRounds: toInt(process.env.BCRYPT_SALT_ROUNDS, 10)
  },
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  envFilePath: ENV_FILE_PATH,
  gemini: {
    apiKey: (process.env.GEMINI_API_KEY || '').trim(),
    model: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim()
  },
  qrSandbox: {
    bankId: (process.env.QR_BANK_ID || 'MB').trim(),
    accountNo: (process.env.QR_ACCOUNT_NO || '0123456789').trim(),
    accountName: (process.env.QR_ACCOUNT_NAME || 'CTTSHOP SANDBOX').trim(),
    template: (process.env.QR_TEMPLATE || 'compact2').trim()
  }
};
