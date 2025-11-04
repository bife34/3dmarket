import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3001', 10),
  host: process.env.HOST || '0.0.0.0',

  // Database
  database: {
    url: process.env.DATABASE_URL || 'postgresql://localhost:5432/adify',
  },

  // Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'change-this-secret-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  // CORS
  cors: {
    origins: process.env.CORS_ORIGINS?.split(',') || [
      'https://adify.pt',
      'https://app.adify.pt',
      'https://admin.adify.pt',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
    ],
  },

  // Rate limiting
  rateLimit: {
    max: parseInt(process.env.RATE_LIMIT_MAX || '60', 10),
    timeWindow: process.env.RATE_LIMIT_WINDOW || '1 minute',
  },

  // Stripe
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },

  // AWS/S3 (or CDN provider)
  storage: {
    provider: process.env.STORAGE_PROVIDER || 'local',
    bucket: process.env.STORAGE_BUCKET || 'adify-uploads',
    region: process.env.STORAGE_REGION || 'eu-west-1',
    endpoint: process.env.STORAGE_ENDPOINT || '',
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY || '',
    cdnUrl: process.env.CDN_URL || 'https://cdn.adify.pt',
  },

  // Email
  email: {
    provider: process.env.EMAIL_PROVIDER || 'smtp',
    from: process.env.EMAIL_FROM || 'noreply@adify.pt',
    smtp: {
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  },

  // Moderation
  moderation: {
    mlApiUrl: process.env.MODERATION_ML_API_URL || '',
    mlApiKey: process.env.MODERATION_ML_API_KEY || '',
    autoApproveThreshold: parseFloat(process.env.AUTO_APPROVE_THRESHOLD || '0.95'),
    autoRejectThreshold: parseFloat(process.env.AUTO_REJECT_THRESHOLD || '0.3'),
  },

  // Feature flags
  features: {
    ageGate: process.env.FEATURE_AGE_GATE === 'true',
    tileTransfer: process.env.FEATURE_TILE_TRANSFER === 'true',
    webhooks: process.env.FEATURE_WEBHOOKS === 'true',
  },
};
