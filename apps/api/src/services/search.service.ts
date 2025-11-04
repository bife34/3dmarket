import { prisma } from '@adify/database';
import { SearchInput } from '@adify/shared';

export class SearchService {
  async search(query: SearchInput) {
    // TODO: Implement trigram search
    // TODO: Spatial search for coordinates
    // TODO: Search tiles, owners, zones based on type
    return { results: [], total: 0 };
  }
}
