import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';
import { TileService } from '../services/tile.service';
import { createTileSchema, updateTileContentSchema, tileManifestQuerySchema } from '@adify/shared';

export async function tileRoutes(fastify: FastifyInstance) {
  const tileService = new TileService();

  // Get tile manifest (public, for map rendering)
  fastify.get('/', async (request, reply) => {
    const query = tileManifestQuerySchema.parse(request.query);
    const manifest = await tileService.getTileManifest(query);
    return reply.send({ success: true, data: manifest });
  });

  // Get single tile (public)
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const tile = await tileService.getTileById(id);
    return reply.send({ success: true, data: tile });
  });

  // Create tile reservation (authenticated)
  fastify.post('/', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const data = createTileSchema.parse(request.body);
    const tile = await tileService.createTile(authRequest.user.id, data);
    return reply.send({ success: true, data: tile });
  });

  // Commit tile (after payment)
  fastify.post('/:id/commit', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const { id } = request.params as { id: string };
    const { orderId } = request.body as { orderId: string };
    const tile = await tileService.commitTile(id, authRequest.user.id, orderId);
    return reply.send({ success: true, data: tile });
  });

  // Update tile content
  fastify.put('/:id/content', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const { id } = request.params as { id: string };
    const data = updateTileContentSchema.parse(request.body);
    const revision = await tileService.updateContent(id, authRequest.user.id, data);
    return reply.send({ success: true, data: revision });
  });

  // Get tile revisions
  fastify.get('/:id/revisions', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const { id } = request.params as { id: string };
    const revisions = await tileService.getRevisions(id, authRequest.user.id);
    return reply.send({ success: true, data: revisions });
  });

  // Get tile analytics
  fastify.get('/:id/analytics', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const { id } = request.params as { id: string };
    const analytics = await tileService.getAnalytics(id, authRequest.user.id);
    return reply.send({ success: true, data: analytics });
  });

  // Get my tiles
  fastify.get('/my/tiles', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const tiles = await tileService.getUserTiles(authRequest.user.id);
    return reply.send({ success: true, data: tiles });
  });
}
