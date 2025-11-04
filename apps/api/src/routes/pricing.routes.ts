import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';
import { PricingService } from '../services/pricing.service';
import { pricingQuoteSchema } from '@adify/shared';

export async function pricingRoutes(fastify: FastifyInstance) {
  const pricingService = new PricingService();

  // Get pricing quote
  fastify.post('/quote', { preHandler: authenticate }, async (request, reply) => {
    const data = pricingQuoteSchema.parse(request.body);
    const quote = await pricingService.generateQuote(data);
    return reply.send({ success: true, data: quote });
  });

  // Get pricing tables (public)
  fastify.get('/tables', async (request, reply) => {
    const tables = await pricingService.getPricingTables();
    return reply.send({ success: true, data: tables });
  });

  // Verify quote signature
  fastify.post('/verify', async (request, reply) => {
    const { signature } = request.body as { signature: string };
    const isValid = await pricingService.verifyQuote(signature);
    return reply.send({ success: true, data: { valid: isValid } });
  });
}
