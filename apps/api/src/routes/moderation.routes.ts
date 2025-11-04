import { FastifyInstance } from 'fastify';
import { authenticate, requireModerator } from '../middleware/auth';
import { ModerationService } from '../services/moderation.service';
import { moderationDecisionSchema } from '@adify/shared';

export async function moderationRoutes(fastify: FastifyInstance) {
  const moderationService = new ModerationService();

  fastify.get('/queue', { preHandler: [authenticate, requireModerator] }, async (request, reply) => {
    const queue = await moderationService.getQueue();
    return reply.send({ success: true, data: queue });
  });

  fastify.post('/:id/decision', { preHandler: [authenticate, requireModerator] }, async (request, reply) => {
    const authRequest = request as any;
    const { id } = request.params as { id: string };
    const data = moderationDecisionSchema.parse(request.body);
    const result = await moderationService.makeDecision(id, data, authRequest.user.id);
    return reply.send({ success: true, data: result });
  });
}
