import path from "node:path";

/**
 * All ingest paths are resolved relative to the repo root. The npm scripts
 * (`npm run sync` / `add-card`) run from the workspace root, so `process.cwd()`
 * is the repo root.
 */
export const repoRoot = process.cwd();

export const paths = {
  /** Hand-authored source of truth. */
  wishlistYaml: path.join(repoRoot, "data", "wishlist.yaml"),
  /** YGOPRODeck metadata cache (committed) so we don't refetch known cards. */
  cardsCache: path.join(repoRoot, "data", "cards.cache.json"),
  /** Self-hosted card images the web app serves from /cards/<id>.jpg. */
  webCardsDir: path.join(repoRoot, "apps", "web", "public", "cards"),
  /** Resolved build input the web app imports. */
  resolvedWishlist: path.join(
    repoRoot,
    "apps",
    "web",
    "src",
    "data",
    "wishlist.json",
  ),
} as const;
