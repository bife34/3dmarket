import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';
import { CertificateService } from '../services/certificate.service';

export async function certificateRoutes(fastify: FastifyInstance) {
  const certificateService = new CertificateService();

  // Get certificate by ID (authenticated)
  fastify.get('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const certificate = await certificateService.getCertificate(id);
    return reply.send({ success: true, data: certificate });
  });

  // Verify certificate (public)
  fastify.get('/verify/:certificateId', async (request, reply) => {
    const { certificateId } = request.params as { certificateId: string };
    const result = await certificateService.verifyCertificate(certificateId);
    return reply.send({ success: true, data: result });
  });

  // Download certificate PDF (authenticated)
  fastify.get('/:id/download', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const pdf = await certificateService.downloadCertificate(id);
    reply.header('Content-Type', 'application/pdf');
    return reply.send(pdf);
  });
}
