import { prisma } from '@adify/database';
import {
  PricingQuoteInput,
  SCALE_TIERS,
  PREMIUM_MULTIPLIERS,
  DEFAULT_CURRENCY,
  calculateArea,
  getScaleTier,
  PricingQuote
} from '@adify/shared';
import crypto from 'crypto';
import { config } from '../config';
import { AppError } from '../middleware/error-handler';
import { ERROR_CODES } from '@adify/shared';

export class PricingService {
  private readonly TAX_RATE = 0.23; // 23% VAT (configurable per region)
  private readonly QUOTE_EXPIRY_MINUTES = 30;

  async generateQuote(data: PricingQuoteInput): Promise<PricingQuote> {
    // Calculate area from bounds
    const area = calculateArea(data.bounds);

    // Get scale tier and base price
    const scaleTier = getScaleTier(area);
    const tierConfig = SCALE_TIERS[scaleTier as keyof typeof SCALE_TIERS];
    const basePrice = tierConfig.basePrice * area;

    // Initialize premiums
    let zonePremium = 0;
    let outOfZonePremium = 0;
    let hubPremium = 0;

    // Apply zone premium multiplier if in a zone
    if (data.zoneId) {
      const zone = await prisma.zone.findUnique({
        where: { id: data.zoneId },
      });

      if (zone) {
        zonePremium = basePrice * (zone.premiumMultiplier - 1);
      }
    }

    // Check if out of zone (any defined zone)
    const zones = await prisma.zone.findMany({ where: { visible: true } });
    const isInAnyZone = zones.some(zone =>
      this.pointInPolygon(
        {
          x: (data.bounds.minX + data.bounds.maxX) / 2,
          y: (data.bounds.minY + data.bounds.maxY) / 2
        },
        zone.polygon as Array<[number, number]>
      )
    );

    if (!isInAnyZone) {
      outOfZonePremium = basePrice * (PREMIUM_MULTIPLIERS.OUT_OF_ZONE - 1);
    }

    // Check proximity to hub (0,0) - within 100 units
    const centerX = (data.bounds.minX + data.bounds.maxX) / 2;
    const centerY = (data.bounds.minY + data.bounds.maxY) / 2;
    const distanceToHub = Math.sqrt(centerX * centerX + centerY * centerY);

    if (distanceToHub < 100) {
      hubPremium = basePrice * (PREMIUM_MULTIPLIERS.HUB_PROXIMITY - 1);
    }

    // Calculate subtotal
    const subtotal = basePrice + zonePremium + outOfZonePremium + hubPremium;

    // Calculate taxes
    const taxAmount = subtotal * this.TAX_RATE;

    // Total amount
    const totalAmount = subtotal + taxAmount;

    // Create quote object
    const expiresAt = new Date(Date.now() + this.QUOTE_EXPIRY_MINUTES * 60 * 1000);

    const quoteData = {
      subtotal,
      basePrice,
      zonePremium,
      outOfZonePremium,
      hubPremium,
      taxAmount,
      totalAmount,
      currency: DEFAULT_CURRENCY,
      expiresAt: expiresAt.toISOString(),
      bounds: data.bounds,
      scaleTier: data.scaleTier,
      zoneId: data.zoneId,
    };

    // Sign quote
    const signature = this.signQuote(quoteData);

    return {
      subtotal,
      basePrice,
      zonePremium,
      outOfZonePremium,
      hubPremium,
      taxAmount,
      totalAmount,
      currency: DEFAULT_CURRENCY,
      expiresAt: expiresAt.toISOString(),
      signature,
    };
  }

  async getPricingTables() {
    return { scaleTiers: SCALE_TIERS, premiums: PREMIUM_MULTIPLIERS };
  }

  async verifyQuote(signature: string, quoteData: any): Promise<boolean> {
    // Check if quote has expired
    const expiresAt = new Date(quoteData.expiresAt);
    if (expiresAt < new Date()) {
      throw new AppError(400, ERROR_CODES.ORDER_QUOTE_EXPIRED, 'Quote has expired');
    }

    // Verify signature
    const expectedSignature = this.signQuote(quoteData);
    if (signature !== expectedSignature) {
      throw new AppError(400, ERROR_CODES.ORDER_INVALID_QUOTE, 'Invalid quote signature');
    }

    return true;
  }

  // Helper methods
  private signQuote(data: any): string {
    const hmac = crypto.createHmac('sha256', config.jwt.secret);
    hmac.update(JSON.stringify(data));
    return hmac.digest('hex');
  }

  private pointInPolygon(point: { x: number; y: number }, polygon: Array<[number, number]>): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i][0], yi = polygon[i][1];
      const xj = polygon[j][0], yj = polygon[j][1];

      const intersect = ((yi > point.y) !== (yj > point.y)) &&
        (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }
}
