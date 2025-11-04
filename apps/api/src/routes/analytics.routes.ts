import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';
import { AnalyticsService } from '../services/analytics.service';

export async function analyticsRoutes(fastify: FastifyInstance) {
  const analyticsService = new AnalyticsService();

  fastify.get('/owner', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const analytics = await analyticsService.getOwnerAnalytics(authRequest.user.id);
    return reply.send({ success: true, data: analytics });
  });

  fastify.post('/track', async (request, reply) => {
    await analyticsService.trackEvent(request.body);
    return reply.send({ success: true });
  });
}
