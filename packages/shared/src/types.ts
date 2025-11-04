// Adify Shared Types

// ============================================================================
// SPATIAL & MAP
// ============================================================================

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Viewport {
  centerX: number;
  centerY: number;
  zoom: number;
  width: number;
  height: number;
}

export interface TileManifest {
  tiles: TileData[];
  revision: string;
  timestamp: number;
}

export interface TileData {
  id: string;
  bounds: Bounds;
  imageUrl: string;
  title: string;
  link: string;
  category: string;
  isAdult: boolean;
}

// ============================================================================
// PRICING
// ============================================================================

export interface PricingQuote {
  subtotal: number;
  basePrice: number;
  zonePremium: number;
  outOfZonePremium: number;
  hubPremium: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  expiresAt: string;
  signature: string;
}

export interface PricingCalculation {
  area: number;
  scaleTier: string;
  zoneMultiplier: number;
  isOutOfZone: boolean;
  isNearHub: boolean;
}

// ============================================================================
// ANALYTICS
// ============================================================================

export interface AnalyticsMetrics {
  views: number;
  clicks: number;
  hovers: number;
  uniqueVisitors: number;
  ctr: number;
}

export interface HeatmapData {
  x: number;
  y: number;
  intensity: number;
}

// ============================================================================
// API RESPONSES
// ============================================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================================================
// CERTIFICATES
// ============================================================================

export interface CertificateData {
  certificateId: string;
  tileId: string;
  owner: string;
  issuedAt: string;
  expiresAt?: string;
  transactionHash?: string;
  policyHash: string;
  pdfUrl?: string;
  jsonUrl?: string;
  qrCodeUrl?: string;
}

// ============================================================================
// WEBHOOKS
// ============================================================================

export type WebhookEvent =
  | 'payment.succeeded'
  | 'payment.failed'
  | 'payment.disputed'
  | 'tile.reserved'
  | 'tile.committed'
  | 'tile.transfer.started'
  | 'tile.transfer.completed'
  | 'content.submitted'
  | 'content.approved'
  | 'content.rejected'
  | 'certificate.issued'
  | 'certificate.voided'
  | 'report.created'
  | 'report.resolved'
  | 'owner.deleted'
  | 'owner.data.export.ready';

export interface WebhookPayload<T = unknown> {
  event: WebhookEvent;
  timestamp: string;
  data: T;
}

// ============================================================================
// CONTENT MODERATION
// ============================================================================

export interface ModerationResult {
  approved: boolean;
  score: number;
  flags: string[];
  reason?: string;
}

// ============================================================================
// SEARCH
// ============================================================================

export interface SearchResult {
  id: string;
  type: 'tile' | 'owner' | 'zone';
  title: string;
  description?: string;
  coordinates?: Point;
  url: string;
  imageUrl?: string;
}
