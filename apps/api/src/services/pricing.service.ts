import { PricingQuoteInput, SCALE_TIERS, PREMIUM_MULTIPLIERS } from '@adify/shared';
import { hashString } from '@adify/shared';

export class PricingService {
  async generateQuote(data: PricingQuoteInput) {
    // TODO: Calculate area from bounds
    // TODO: Get base price for scale tier
    // TODO: Apply zone premium multiplier
    // TODO: Apply out-of-zone premium if applicable
    // TODO: Calculate taxes
    // TODO: Sign quote
    const quote = {
      subtotal: 100,
      basePrice: 100,
      zonePremium: 0,
      outOfZonePremium: 0,
      hubPremium: 0,
      taxAmount: 23,
      totalAmount: 123,
      currency: 'EUR',
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      signature: hashString(JSON.stringify(data)),
    };
    return quote;
  }

  async getPricingTables() {
    return { scaleTiers: SCALE_TIERS, premiums: PREMIUM_MULTIPLIERS };
  }

  async verifyQuote(signature: string) {
    // TODO: Verify signature and expiry
    return true;
  }
}
