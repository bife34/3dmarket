import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/auth';
import { ReportService } from '../services/report.service';
import { createReportSchema } from '@adify/shared';

export async function reportRoutes(fastify: FastifyInstance) {
  const reportService = new ReportService();

  fastify.post('/', async (request, reply) => {
    const data = createReportSchema.parse(request.body);
    const report = await reportService.createReport(data);
    return reply.send({ success: true, data: report });
  });

  fastify.get('/my', { preHandler: authenticate }, async (request, reply) => {
    const authRequest = request as any;
    const reports = await reportService.getUserReports(authRequest.user.id);
    return reply.send({ success: true, data: reports });
  });
}
