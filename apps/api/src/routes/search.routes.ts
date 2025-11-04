import { FastifyInstance } from 'fastify';
import { SearchService } from '../services/search.service';
import { searchSchema } from '@adify/shared';

export async function searchRoutes(fastify: FastifyInstance) {
  const searchService = new SearchService();

  fastify.get('/', async (request, reply) => {
    const query = searchSchema.parse(request.query);
    const results = await searchService.search(query);
    return reply.send({ success: true, data: results });
  });
}
