import { prisma } from '@adify/database';
import { CreateReportInput } from '@adify/shared';

export class ReportService {
  async createReport(data: CreateReportInput) {
    // TODO: Create report
    // TODO: Notify moderators
    return await prisma.report.create({ data: { ...data, status: 'PENDING' } });
  }

  async getUserReports(userId: string) {
    return await prisma.report.findMany({
      where: { reporterId: userId },
      include: { ad: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
