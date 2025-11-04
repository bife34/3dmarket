import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';
import { UploadService } from '../services/upload.service';

export async function uploadRoutes(fastify: FastifyInstance) {
  const uploadService = new UploadService();

  // Get signed URL for upload
  fastify.post('/signed-url', { preHandler: authenticate }, async (request, reply) => {
    const { filename, contentType } = request.body as { filename: string; contentType: string };
    const signedUrl = await uploadService.getSignedUrl(filename, contentType);
    return reply.send({ success: true, data: signedUrl });
  });

  // Complete upload (trigger processing)
  fastify.post('/complete', { preHandler: authenticate }, async (request, reply) => {
    const { key, tileId } = request.body as { key: string; tileId: string };
    const result = await uploadService.completeUpload(key, tileId);
    return reply.send({ success: true, data: result });
  });
}
