import {
  applyWishlistFilter,
  distinctBoosters,
  distinctRarities,
  sortByPriority,
  WishlistSchema,
  type Wishlist,
  type WishlistFilter,
  type WishlistItem,
  type WishlistRepository,
} from "@wishlist/domain";
import rawWishlist from "@/data/wishlist.json";

/**
 * Phase 0 data source: the pre-generated wishlist committed to the repo by
 * `npm run sync`. Parsing through the domain schema at module load doubles as a
 * build-time validation gate. Phase 1 drops in a `DbWishlistRepository` behind
 * this same interface with zero UI changes.
 */
export class StaticWishlistRepository implements WishlistRepository {
  private readonly wishlist: Wishlist;

  constructor(data: unknown = rawWishlist) {
    this.wishlist = WishlistSchema.parse(data);
  }

  async getWishlist(): Promise<Wishlist> {
    return this.wishlist;
  }

  async listItems(filter?: WishlistFilter): Promise<WishlistItem[]> {
    return sortByPriority(applyWishlistFilter(this.wishlist.items, filter));
  }

  async boosters(): Promise<string[]> {
    return distinctBoosters(this.wishlist.items);
  }

  async rarities(): Promise<string[]> {
    return distinctRarities(this.wishlist.items);
  }
}

/** Shared singleton used by server components. */
export const wishlistRepository: WishlistRepository =
  new StaticWishlistRepository();
