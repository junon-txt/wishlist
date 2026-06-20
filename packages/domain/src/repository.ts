import type { Wishlist, WishlistItem } from "./entities";

/**
 * Facet filter applied to a wishlist. An empty/omitted field means "no
 * constraint". Shared by the build-time repository and the client filter bar so
 * server and browser filter identically.
 */
export interface WishlistFilter {
  /** Keep items whose printing.setName is in this list. */
  boosters?: string[];
  /** Keep items whose printing.rarity is in this list. */
  rarities?: string[];
  /** Keep items with priority >= this value. */
  minPriority?: number;
}

/**
 * The single seam between the UI and the data source.
 *
 * Phase 0 ships `StaticWishlistRepository` (reads pre-generated JSON committed
 * to the repo). Phase 1 adds `DbWishlistRepository` (Postgres + auth) behind the
 * exact same interface, so the UI never changes. Async by design so the Phase 1
 * implementation can hit a database without a signature change.
 */
export interface WishlistRepository {
  /** The full wishlist (owner + items), unfiltered. */
  getWishlist(): Promise<Wishlist>;
  /** Items, optionally filtered, always sorted by priority (desc). */
  listItems(filter?: WishlistFilter): Promise<WishlistItem[]>;
  /** Distinct booster names present, for the filter bar. */
  boosters(): Promise<string[]>;
  /** Distinct rarities present, for the filter bar. */
  rarities(): Promise<string[]>;
}

/** Pure filter — usable on the server (build) and in the browser (client). */
export function applyWishlistFilter(
  items: readonly WishlistItem[],
  filter: WishlistFilter = {},
): WishlistItem[] {
  const boosters = filter.boosters?.length ? new Set(filter.boosters) : null;
  const rarities = filter.rarities?.length ? new Set(filter.rarities) : null;
  const minPriority = filter.minPriority ?? 0;

  return items.filter((item) => {
    if (boosters && !boosters.has(item.printing.setName)) return false;
    if (rarities && !rarities.has(item.printing.rarity)) return false;
    if (item.priority < minPriority) return false;
    return true;
  });
}

/** Sort by priority (desc), then name — stable ordering for the gallery. */
export function sortByPriority(
  items: readonly WishlistItem[],
): WishlistItem[] {
  return [...items].sort(
    (a, b) =>
      b.priority - a.priority || a.card.name.localeCompare(b.card.name),
  );
}

/** Distinct, alphabetically sorted facet values. */
export function distinctBoosters(items: readonly WishlistItem[]): string[] {
  return [...new Set(items.map((i) => i.printing.setName))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function distinctRarities(items: readonly WishlistItem[]): string[] {
  return [...new Set(items.map((i) => i.printing.rarity))].sort((a, b) =>
    a.localeCompare(b),
  );
}
