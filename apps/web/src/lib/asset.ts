/**
 * Prefix a root-relative public asset path with the deployment basePath.
 *
 * Next applies basePath to routing and `_next/*` automatically, but NOT to the
 * `src` of a plain <img> served from /public. On GitHub Pages the site lives
 * under /<repo>, so card images must be requested as `/wishlist/cards/...`.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string): string {
  return `${BASE}${path}`;
}
