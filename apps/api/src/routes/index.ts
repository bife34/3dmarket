import { FastifyInstance } from 'fastify';
import { authRoutes } from './auth.routes';
import { tileRoutes } from './tile.routes';
import { zoneRoutes } from './zone.routes';
import { orderRoutes } from './order.routes';
import { pricingRoutes } from './pricing.routes';
import { certificateRoutes } from './certificate.routes';
import { analyticsRoutes } from './analytics.routes';
import { searchRoutes } from './search.routes';
import { reportRoutes } from './report.routes';
import { moderationRoutes } from './moderation.routes';
import { uploadRoutes } from './upload.routes';

export async function setupRoutes(fastify: FastifyInstance) {
  // API version prefix
  fastify.register(
    async (api) => {
      // Auth routes
      api.register(authRoutes, { prefix: '/auth' });

      // Tile routes
      api.register(tileRoutes, { prefix: '/tiles' });

      // Zone routes
      api.register(zoneRoutes, { prefix: '/zones' });

      // Order routes
      api.register(orderRoutes, { prefix: '/orders' });

      // Pricing routes
      api.register(pricingRoutes, { prefix: '/pricing' });

      // Certificate routes
      api.register(certificateRoutes, { prefix: '/certificates' });

      // Analytics routes
      api.register(analyticsRoutes, { prefix: '/analytics' });

      // Search routes
      api.register(searchRoutes, { prefix: '/search' });

      // Report routes
      api.register(reportRoutes, { prefix: '/reports' });

      // Moderation routes (admin only)
      api.register(moderationRoutes, { prefix: '/moderation' });

      // Upload routes
      api.register(uploadRoutes, { prefix: '/uploads' });
    },
    { prefix: '/v1' }
  );
}
