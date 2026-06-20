import { z } from "zod";

/**
 * Core domain entities, modeled once and reused across every phase:
 *   Phase 0 (static GitHub Pages) and Phase 1 (multi-user backend).
 *
 * Two shapes exist on purpose:
 *   - The `*Input` schemas describe the minimal, hand-authored `wishlist.yaml`.
 *   - The resolved schemas (Card / Printing / WishlistItem / Wishlist) describe
 *     the fully-enriched data the UI renders, produced by the ingest step.
 */

/** How much I want a card, 1 (nice to have) .. 5 (grail). */
export const PrioritySchema = z.number().int().min(1).max(5);
export type Priority = z.infer<typeof PrioritySchema>;

/**
 * The intrinsic card, keyed by its YGOPRODeck passcode. Printing-independent:
 * art, stats and text belong to the card; set/rarity live on {@link Printing}.
 */
export const CardSchema = z.object({
  /** 8-digit YGOPRODeck passcode. */
  id: z.number().int().positive(),
  name: z.string().min(1),
  type: z.string(),
  frameType: z.string(),
  desc: z.string(),
  race: z.string(),
  archetype: z.string().optional(),
  atk: z.number().int().nullable().optional(),
  def: z.number().int().nullable().optional(),
  level: z.number().int().nullable().optional(),
  attribute: z.string().optional(),
  /** Self-hosted local paths (YGOPRODeck forbids hotlinking). */
  image: z.string(),
  imageSmall: z.string(),
});
export type Card = z.infer<typeof CardSchema>;

/** A specific printing of a card: which booster, which rarity. */
export const PrintingSchema = z.object({
  /** Human-readable set / booster name, e.g. "Legend of Blue Eyes White Dragon". */
  setName: z.string(),
  /** Set code of the printing, e.g. "LOB-EN005". */
  setCode: z.string(),
  rarity: z.string(),
  rarityCode: z.string().optional(),
  priceUsd: z.number().nonnegative().nullable().optional(),
});
export type Printing = z.infer<typeof PrintingSchema>;

/** A resolved wishlist entry: a specific printing of a card that I want. */
export const WishlistItemSchema = z.object({
  /** Stable id, `${passcode}:${setCode}:${rarity}` (see {@link makeItemId}). */
  id: z.string(),
  card: CardSchema,
  printing: PrintingSchema,
  priority: PrioritySchema,
  quantity: z.number().int().positive().default(1),
  note: z.string().optional(),
  /** ISO-8601 date the entry was added. */
  addedAt: z.string(),
});
export type WishlistItem = z.infer<typeof WishlistItemSchema>;

/**
 * The wishlist owner. Phase 0 has exactly one (from `site.config.ts`); Phase 1
 * promotes this to a `User` row with auth, but these fields carry over as-is.
 */
export const OwnerSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  /** Digits-only international number, or "" to hide the WhatsApp button. */
  whatsapp: z.string(),
  tagline: z.string().optional(),
});
export type Owner = z.infer<typeof OwnerSchema>;

/** A full wishlist: its owner plus the resolved items. The web app reads this. */
export const WishlistSchema = z.object({
  owner: OwnerSchema,
  items: z.array(WishlistItemSchema),
  /** When the ingest step produced this snapshot. */
  generatedAt: z.string().optional(),
});
export type Wishlist = z.infer<typeof WishlistSchema>;

/* -------------------------------------------------------------------------- */
/* Authored input (the hand-edited data/wishlist.yaml)                        */
/* -------------------------------------------------------------------------- */

/** One hand-authored entry. Identify the card by `name` (fuzzy-resolved) or `id`. */
export const WishlistInputEntrySchema = z
  .object({
    name: z.string().optional(),
    id: z.number().int().positive().optional(),
    setCode: z.string(),
    rarity: z.string(),
    priority: PrioritySchema,
    quantity: z.number().int().positive().optional(),
    note: z.string().optional(),
    addedAt: z.string().optional(),
  })
  .refine((e) => Boolean(e.name) || typeof e.id === "number", {
    message: "Each item needs a `name` or an `id` (passcode).",
  });
export type WishlistInputEntry = z.infer<typeof WishlistInputEntrySchema>;

export const WishlistInputSchema = z.object({
  /** Owner slug; Phase 0 ignores it (single owner from site.config). */
  owner: z.string().optional(),
  items: z.array(WishlistInputEntrySchema).min(1),
});
export type WishlistInput = z.infer<typeof WishlistInputSchema>;

/** Build the stable, de-duplicating id for a wishlist item. */
export function makeItemId(
  passcode: number,
  setCode: string,
  rarity: string,
): string {
  return `${passcode}:${setCode}:${rarity}`;
}
