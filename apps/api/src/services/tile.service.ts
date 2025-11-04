import { prisma } from '@adify/database';
import {
  CreateTileInput,
  UpdateTileContentInput,
  TileManifest,
  TileData,
  boundsIntersect,
  calculateArea,
  getScaleTier,
  selectLOD,
  Bounds,
} from '@adify/shared';
import { AppError } from '../middleware/error-handler';
import { ERROR_CODES } from '@adify/shared';

export class TileService {
  async getTileManifest(query: {
    bbox: Bounds;
    zoom: number;
    revision?: string;
    includeAdult?: boolean;
  }): Promise<TileManifest> {
    const { bbox, zoom, includeAdult = false } = query;

    // Determine LOD level based on zoom
    const lodSize = selectLOD(zoom);

    // Query tiles within bounding box
    const tiles = await prisma.tile.findMany({
      where: {
        status: 'ACTIVE',
        // Spatial query - tiles that intersect with bbox
        minX: { lte: bbox.maxX },
        maxX: { gte: bbox.minX },
        minY: { lte: bbox.maxY },
        maxY: { gte: bbox.minY },
      },
      include: {
        activeRevision: {
          where: {
            moderationStatus: 'APPROVED',
          },
        },
      },
    });

    // Filter and map tiles to manifest format
    const tileData: TileData[] = tiles
      .filter((tile) => {
        // Filter out adult content if not requested
        if (!includeAdult && tile.activeRevision?.isAdultContent) {
          return false;
        }
        return tile.activeRevision !== null;
      })
      .map((tile) => {
        const revision = tile.activeRevision!;

        // Select appropriate LOD image
        let imageUrl = '';
        if (lodSize === 1024 && revision.imageLod1024) {
          imageUrl = revision.imageLod1024;
        } else if (lodSize === 512 && revision.imageLod512) {
          imageUrl = revision.imageLod512;
        } else if (lodSize === 256 && revision.imageLod256) {
          imageUrl = revision.imageLod256;
        } else {
          imageUrl = revision.imageLod128 || '';
        }

        return {
          id: tile.id,
          bounds: {
            minX: tile.minX,
            minY: tile.minY,
            maxX: tile.maxX,
            maxY: tile.maxY,
          },
          imageUrl,
          title: revision.title,
          link: revision.link,
          category: revision.category,
          isAdult: revision.isAdultContent,
        };
      });

    // Generate manifest revision hash
    const manifestRevision = this.generateManifestRevision(tileData);

    return {
      tiles: tileData,
      revision: manifestRevision,
      timestamp: Date.now(),
    };
  }

  async getTileById(id: string) {
    return await prisma.tile.findUnique({
      where: { id },
      include: {
        activeRevision: true,
        owner: { select: { id: true, handle: true, displayName: true } },
        zone: { select: { id: true, name: true, slug: true } },
      },
    });
  }

  async createTile(userId: string, data: CreateTileInput) {
    // Validate bounds
    if (
      data.bounds.minX >= data.bounds.maxX ||
      data.bounds.minY >= data.bounds.maxY
    ) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid bounds');
    }

    // Check for overlapping tiles
    const overlapping = await this.checkTileCollision(data.bounds);
    if (overlapping.length > 0) {
      throw new AppError(400, ERROR_CODES.TILE_ALREADY_OWNED, 'Tile area overlaps with existing tiles');
    }

    // Calculate area and scale tier
    const area = calculateArea(data.bounds);
    const scaleTier = getScaleTier(area);

    // Find zone if tile is within one
    const zones = await prisma.zone.findMany({ where: { visible: true } });
    let zoneId: string | null = null;

    const centerX = (data.bounds.minX + data.bounds.maxX) / 2;
    const centerY = (data.bounds.minY + data.bounds.maxY) / 2;

    for (const zone of zones) {
      if (this.pointInPolygon({ x: centerX, y: centerY }, zone.polygon as Array<[number, number]>)) {
        zoneId = zone.id;
        break;
      }
    }

    // Create tile in RESERVED status
    return await prisma.tile.create({
      data: {
        ownerId: userId,
        minX: data.bounds.minX,
        minY: data.bounds.minY,
        maxX: data.bounds.maxX,
        maxY: data.bounds.maxY,
        scaleTier: scaleTier as any,
        status: 'RESERVED',
        purchasePrice: 0, // Will be set after payment
        zoneId,
      },
    });
  }

  async commitTile(tileId: string, userId: string, orderId: string) {
    // Verify tile exists and user owns it
    const tile = await prisma.tile.findUnique({
      where: { id: tileId },
    });

    if (!tile) {
      throw new AppError(404, ERROR_CODES.TILE_NOT_FOUND, 'Tile not found');
    }

    if (tile.ownerId !== userId) {
      throw new AppError(403, ERROR_CODES.AUTH_UNAUTHORIZED, 'Not authorized');
    }

    // Verify order is paid
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order || order.status !== 'PAID') {
      throw new AppError(400, ERROR_CODES.ORDER_PAYMENT_FAILED, 'Order not paid');
    }

    // Update tile status to PENDING_MODERATION (will become ACTIVE after first content is approved)
    return await prisma.tile.update({
      where: { id: tileId },
      data: {
        status: 'PENDING_MODERATION',
        activatedAt: new Date(),
      },
    });
  }

  async updateContent(tileId: string, userId: string, data: UpdateTileContentInput) {
    // Verify ownership
    const tile = await this.verifyOwnership(tileId, userId);

    // Check if tile is active
    if (tile.status !== 'ACTIVE' && tile.status !== 'PENDING_MODERATION') {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Cannot update content for this tile status');
    }

    // Determine if adult content based on category
    const isAdultContent = data.category === 'adult';

    // Create new revision
    const revision = await prisma.adRevision.create({
      data: {
        tileId,
        title: data.title,
        link: data.link,
        altText: data.altText,
        category: data.category,
        moderationStatus: 'PENDING',
        isAdultContent,
        // Images will be added later via upload service
      },
    });

    // TODO: Run ML moderation checks (requires ML service)
    // TODO: Queue for human review if needed

    return revision;
  }

  async getRevisions(tileId: string, userId: string) {
    // Verify ownership
    await this.verifyOwnership(tileId, userId);

    return await prisma.adRevision.findMany({
      where: { tileId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAnalytics(tileId: string, userId: string) {
    // Verify ownership
    await this.verifyOwnership(tileId, userId);

    // Get analytics rollups for the tile
    const rollups = await prisma.analyticsRollup.findMany({
      where: { tileId },
      orderBy: { periodStart: 'desc' },
      take: 30, // Last 30 periods
    });

    // Calculate totals
    const totals = rollups.reduce(
      (acc, rollup) => ({
        views: acc.views + rollup.views,
        clicks: acc.clicks + rollup.clicks,
        hovers: acc.hovers + rollup.hovers,
        uniqueVisitors: acc.uniqueVisitors + rollup.uniqueVisitors,
      }),
      { views: 0, clicks: 0, hovers: 0, uniqueVisitors: 0 }
    );

    const ctr = totals.views > 0 ? totals.clicks / totals.views : 0;

    return {
      ...totals,
      ctr,
      rollups,
    };
  }

  async getUserTiles(userId: string) {
    return await prisma.tile.findMany({
      where: { ownerId: userId },
      include: { activeRevision: true, zone: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Helper methods
  private async checkTileCollision(bounds: Bounds) {
    // Query tiles that might overlap
    return await prisma.tile.findMany({
      where: {
        status: { in: ['RESERVED', 'PENDING_MODERATION', 'ACTIVE'] },
        minX: { lt: bounds.maxX },
        maxX: { gt: bounds.minX },
        minY: { lt: bounds.maxY },
        maxY: { gt: bounds.minY },
      },
    });
  }

  private async verifyOwnership(tileId: string, userId: string) {
    const tile = await prisma.tile.findUnique({
      where: { id: tileId },
    });

    if (!tile) {
      throw new AppError(404, ERROR_CODES.TILE_NOT_FOUND, 'Tile not found');
    }

    if (tile.ownerId !== userId) {
      throw new AppError(403, ERROR_CODES.AUTH_UNAUTHORIZED, 'Not authorized');
    }

    return tile;
  }

  private generateManifestRevision(tiles: TileData[]): string {
    // Generate a simple hash based on tile IDs and count
    const tileIds = tiles.map((t) => t.id).sort().join(',');
    return require('crypto')
      .createHash('md5')
      .update(tileIds + tiles.length)
      .digest('hex')
      .substring(0, 8);
  }

  private pointInPolygon(point: { x: number; y: number }, polygon: Array<[number, number]>): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i][0],
        yi = polygon[i][1];
      const xj = polygon[j][0],
        yj = polygon[j][1];

      const intersect =
        yi > point.y !== yj > point.y &&
        point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }
}
