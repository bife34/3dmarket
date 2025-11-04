import { FastifyInstance } from 'fastify';
import { authenticate, requireAdmin } from '../middleware/auth';
import { ZoneService } from '../services/zone.service';
import { createZoneSchema } from '@adify/shared';

export async function zoneRoutes(fastify: FastifyInstance) {
  const zoneService = new ZoneService();

  // Get all zones (public)
  fastify.get('/', async (request, reply) => {
    const zones = await zoneService.getZones();
    return reply.send({ success: true, data: zones });
  });

  // Get zone by ID (public)
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const zone = await zoneService.getZoneById(id);
    return reply.send({ success: true, data: zone });
  });

  // Create zone (admin only)
  fastify.post('/', { preHandler: [authenticate, requireAdmin] }, async (request, reply) => {
    const data = createZoneSchema.parse(request.body);
    const zone = await zoneService.createZone(data);
    return reply.send({ success: true, data: zone });
  });

  // Update zone (admin only)
  fastify.put('/:id', { preHandler: [authenticate, requireAdmin] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = createZoneSchema.partial().parse(request.body);
    const zone = await zoneService.updateZone(id, data);
    return reply.send({ success: true, data: zone });
  });
}
