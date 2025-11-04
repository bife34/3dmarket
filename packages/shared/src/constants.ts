// Adify Platform Constants

// ============================================================================
// DOMAINS
// ============================================================================

export const DOMAINS = {
  PUBLIC: 'https://adify.pt',
  CLIENT: 'https://app.adify.pt',
  ADMIN: 'https://admin.adify.pt',
  API: 'https://api.adify.pt',
  CDN: 'https://cdn.adify.pt',
  STATUS: 'https://status.adify.pt',
} as const;

// ============================================================================
// MAP & RENDERING
// ============================================================================

export const MAP_CONFIG = {
  FLOOR_Y: 0,
  REVEAL_RADIUS_DRAW: 1.4, // 140% of diagonal
  REVEAL_RADIUS_FETCH: 2.2, // 220% of diagonal
  MIN_ZOOM: 0.1,
  MAX_ZOOM: 5.0,
  DEFAULT_ZOOM: 1.0,
  MINIMAP_SIZE: 200,
  FPS_TARGET: 60,
  MAX_SPRITES: 1200,
} as const;

export const LOD_SIZES = {
  TINY: 128,
  SMALL: 256,
  MEDIUM: 512,
  LARGE: 1024,
} as const;

// ============================================================================
// PRICING
// ============================================================================

export const SCALE_TIERS = {
  TINY: { min: 1, max: 1, basePrice: 10 },
  SMALL: { min: 2, max: 3, basePrice: 30 },
  MEDIUM: { min: 4, max: 7, basePrice: 100 },
  LARGE: { min: 8, max: 15, basePrice: 400 },
  MEGA: { min: 16, max: Infinity, basePrice: 1500 },
} as const;

export const PREMIUM_MULTIPLIERS = {
  OUT_OF_ZONE: 1.5,
  HUB_PROXIMITY: 2.0,
} as const;

export const DEFAULT_CURRENCY = 'EUR';

// ============================================================================
// CONTENT LIMITS
// ============================================================================

export const CONTENT_LIMITS = {
  MAX_TITLE_LENGTH: 100,
  MAX_LINK_LENGTH: 2048,
  MAX_ALT_TEXT_LENGTH: 200,
  MAX_IMAGE_SIZE_MB: 10,
  MAX_IMAGE_WIDTH: 4096,
  MAX_IMAGE_HEIGHT: 4096,
  ALLOWED_IMAGE_FORMATS: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
} as const;

// ============================================================================
// ANALYTICS
// ============================================================================

export const ANALYTICS_CONFIG = {
  ROLLUP_INTERVAL_HOURS: 1,
  DAILY_ROLLUP_HOUR: 0,
  RETENTION_DAYS_RAW: 90,
  RETENTION_DAYS_ROLLUP: 730, // 2 years
  HEATMAP_RESOLUTION: 10,
} as const;

// ============================================================================
// MODERATION
// ============================================================================

export const MODERATION_CONFIG = {
  AUTO_APPROVE_THRESHOLD: 0.95,
  AUTO_REJECT_THRESHOLD: 0.3,
  SLA_HOURS: 24,
  MAX_APPEALS: 3,
} as const;

// ============================================================================
// RATE LIMITS
// ============================================================================

export const RATE_LIMITS = {
  API_PER_MINUTE: 60,
  API_PER_HOUR: 1000,
  UPLOADS_PER_DAY: 50,
  SEARCH_PER_MINUTE: 20,
} as const;

// ============================================================================
// PERFORMANCE BUDGETS
// ============================================================================

export const PERFORMANCE_BUDGETS = {
  FIRST_INTERACTIVE_MS: 1000,
  API_P99_MS: 150,
  CHUNK_LOAD_MS: 150,
  FPS_MIN: 55,
  EGRESS_PER_5S_MB: 1.5,
} as const;

// ============================================================================
// SECURITY
// ============================================================================

export const SECURITY_CONFIG = {
  JWT_EXPIRY_HOURS: 24,
  REFRESH_TOKEN_EXPIRY_DAYS: 30,
  SESSION_MAX_AGE_DAYS: 30,
  PASSWORD_MIN_LENGTH: 8,
  MAGIC_LINK_EXPIRY_MINUTES: 15,
  AGE_GATE_SESSION_HOURS: 24,
} as const;

// ============================================================================
// CATEGORIES
// ============================================================================

export const CATEGORIES = [
  'technology',
  'fashion',
  'food',
  'travel',
  'entertainment',
  'education',
  'finance',
  'health',
  'gaming',
  'sports',
  'art',
  'music',
  'business',
  'real-estate',
  'automotive',
  'pets',
  'other',
  'adult', // 18+
] as const;

export type Category = (typeof CATEGORIES)[number];

// ============================================================================
// ERRORS
// ============================================================================

export const ERROR_CODES = {
  // Auth
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_UNAUTHORIZED: 'AUTH_UNAUTHORIZED',
  AUTH_2FA_REQUIRED: 'AUTH_2FA_REQUIRED',

  // Tiles
  TILE_NOT_FOUND: 'TILE_NOT_FOUND',
  TILE_ALREADY_OWNED: 'TILE_ALREADY_OWNED',
  TILE_OUT_OF_BOUNDS: 'TILE_OUT_OF_BOUNDS',

  // Orders
  ORDER_INVALID_QUOTE: 'ORDER_INVALID_QUOTE',
  ORDER_QUOTE_EXPIRED: 'ORDER_QUOTE_EXPIRED',
  ORDER_PAYMENT_FAILED: 'ORDER_PAYMENT_FAILED',

  // Content
  CONTENT_REJECTED: 'CONTENT_REJECTED',
  CONTENT_TOO_LARGE: 'CONTENT_TOO_LARGE',
  CONTENT_INVALID_FORMAT: 'CONTENT_INVALID_FORMAT',

  // Rate limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // Generic
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  NOT_FOUND: 'NOT_FOUND',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
