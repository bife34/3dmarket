import { prisma } from '@adify/database';
import { ModerationDecisionInput } from '@adify/shared';

export class ModerationService {
  async getQueue() {
    return await prisma.adRevision.findMany({
      where: { moderationStatus: 'PENDING' },
      include: { tile: { include: { owner: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async makeDecision(revisionId: string, data: ModerationDecisionInput, moderatorId: string) {
    // TODO: Update revision status
    // TODO: If approved, activate revision
    // TODO: Notify owner
    // TODO: Log audit trail
    return await prisma.adRevision.update({
      where: { id: revisionId },
      data: {
        moderationStatus: data.decision,
        moderationReason: data.reason,
        moderatedBy: moderatorId,
        moderatedAt: new Date(),
      },
    });
  }
}
