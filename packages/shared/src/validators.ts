import { z } from 'zod';
import { CONTENT_LIMITS, CATEGORIES } from './constants';

// ============================================================================
// AUTH VALIDATORS
// ============================================================================

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  handle: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9][a-z0-9-_]*$/)
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  twoFactorCode: z.string().length(6).optional(),
});

export const magicLinkSchema = z.object({
  email: z.string().email(),
});

// ============================================================================
// TILE VALIDATORS
// ============================================================================

export const boundsSchema = z.object({
  minX: z.number(),
  minY: z.number(),
  maxX: z.number(),
  maxY: z.number(),
});

export const createTileSchema = z.object({
  bounds: boundsSchema,
});

export const updateTileContentSchema = z.object({
  title: z.string().min(1).max(CONTENT_LIMITS.MAX_TITLE_LENGTH),
  link: z.string().url().max(CONTENT_LIMITS.MAX_LINK_LENGTH),
  altText: z.string().max(CONTENT_LIMITS.MAX_ALT_TEXT_LENGTH).optional(),
  category: z.enum(CATEGORIES as [string, ...string[]]),
});

// ============================================================================
// ZONE VALIDATORS
// ============================================================================

export const createZoneSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  polygon: z.array(z.tuple([z.number(), z.number()])).min(3),
  spawnMinX: z.number(),
  spawnMinY: z.number(),
  spawnMaxX: z.number(),
  spawnMaxY: z.number(),
  premiumMultiplier: z.number().min(0.1).max(10).default(1.0),
  category: z.string().optional(),
  visible: z.boolean().default(true),
  featured: z.boolean().default(false),
});

// ============================================================================
// PRICING VALIDATORS
// ============================================================================

export const pricingQuoteSchema = z.object({
  bounds: boundsSchema,
  scaleTier: z.enum(['TINY', 'SMALL', 'MEDIUM', 'LARGE', 'MEGA']),
  zoneId: z.string().optional(),
});

// ============================================================================
// ORDER VALIDATORS
// ============================================================================

export const createOrderSchema = z.object({
  quoteSignature: z.string(),
  billingInfo: z
    .object({
      name: z.string().min(1),
      email: z.string().email(),
      address: z.string().optional(),
      city: z.string().optional(),
      postalCode: z.string().optional(),
      country: z.string().optional(),
      vatNumber: z.string().optional(),
    })
    .optional(),
});

// ============================================================================
// SEARCH VALIDATORS
// ============================================================================

export const searchSchema = z.object({
  q: z.string().min(1).max(200),
  type: z.enum(['all', 'tile', 'owner', 'zone']).default('all'),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

// ============================================================================
// ANALYTICS VALIDATORS
// ============================================================================

export const analyticsQuerySchema = z.object({
  tileId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  period: z.enum(['hourly', 'daily', 'weekly', 'monthly']).default('daily'),
});

// ============================================================================
// REPORT VALIDATORS
// ============================================================================

export const createReportSchema = z.object({
  adId: z.string(),
  reason: z.enum([
    'INAPPROPRIATE_CONTENT',
    'MISLEADING',
    'COPYRIGHT',
    'ADULT_CONTENT_VIOLATION',
    'MALWARE',
    'SPAM',
    'OTHER',
  ]),
  description: z.string().max(1000).optional(),
  evidence: z.any().optional(),
});

// ============================================================================
// MODERATION VALIDATORS
// ============================================================================

export const moderationDecisionSchema = z.object({
  revisionId: z.string(),
  decision: z.enum(['APPROVED', 'REJECTED', 'FLAGGED']),
  reason: z.string().max(500).optional(),
});

// ============================================================================
// PAGINATION VALIDATORS
// ============================================================================

export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

// ============================================================================
// VIEWPORT VALIDATORS
// ============================================================================

export const viewportSchema = z.object({
  centerX: z.number(),
  centerY: z.number(),
  zoom: z.number().min(0.1).max(5.0),
  width: z.number().min(1),
  height: z.number().min(1),
});

export const tileManifestQuerySchema = z.object({
  bbox: boundsSchema,
  zoom: z.number().min(0.1).max(5.0),
  revision: z.string().optional(),
});

// ============================================================================
// SETTINGS VALIDATORS
// ============================================================================

export const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  handle: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9][a-z0-9-_]*$/)
    .optional(),
  publicProfile: z.boolean().optional(),
});

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateTileInput = z.infer<typeof createTileSchema>;
export type UpdateTileContentInput = z.infer<typeof updateTileContentSchema>;
export type CreateZoneInput = z.infer<typeof createZoneSchema>;
export type PricingQuoteInput = z.infer<typeof pricingQuoteSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;
export type ModerationDecisionInput = z.infer<typeof moderationDecisionSchema>;
