import { prisma } from '@adify/database';
import { CreateZoneInput } from '@adify/shared';

export class ZoneService {
  async getZones() {
    return await prisma.zone.findMany({ where: { visible: true } });
  }

  async getZoneById(id: string) {
    return await prisma.zone.findUnique({ where: { id } });
  }

  async createZone(data: CreateZoneInput) {
    return await prisma.zone.create({ data: data as any });
  }

  async updateZone(id: string, data: Partial<CreateZoneInput>) {
    return await prisma.zone.update({ where: { id }, data: data as any });
  }
}
