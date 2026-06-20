import fs from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import {
  makeItemId,
  sortByPriority,
  WishlistInputSchema,
  WishlistSchema,
  type Card,
  type Owner,
  type Printing,
  type Wishlist,
  type WishlistInput,
  type WishlistInputEntry,
  type WishlistItem,
} from "@wishlist/domain";
import { CardCache } from "./cache";
import { ensureCardImages } from "./images";
import { paths } from "./paths";
import type { YgoCard, YgoCardSet } from "./ygoprodeck";

export class PrintingNotFoundError extends Error {}

/** Aggregated, per-item resolution failures from a sync run. */
export class SyncError extends Error {
  constructor(public readonly failures: string[]) {
    super(`${failures.length} wishlist item(s) could not be resolved`);
  }
}

function toPrinting(set: YgoCardSet): Printing {
  const price = set.set_price ? Number.parseFloat(set.set_price) : NaN;
  return {
    setName: set.set_name,
    setCode: set.set_code,
    rarity: set.set_rarity,
    rarityCode: set.set_rarity_code || undefined,
    priceUsd: Number.isFinite(price) && price > 0 ? price : null,
  };
}

/** Find the requested printing on a card, or throw with the valid options. */
function resolvePrinting(
  card: YgoCard,
  setCode: string,
  rarity: string,
): Printing {
  const sets = card.card_sets ?? [];
  const match = sets.find(
    (s) =>
      s.set_code.toLowerCase() === setCode.toLowerCase() &&
      s.set_rarity.toLowerCase() === rarity.toLowerCase(),
  );
  if (match) return toPrinting(match);

  const options =
    sets.map((s) => `    - ${s.set_code}  (${s.set_rarity})`).join("\n") ||
    "    (YGOPRODeck lists no printings for this card)";
  throw new PrintingNotFoundError(
    `no printing "${setCode}" / "${rarity}". Available:\n${options}`,
  );
}

async function resolveEntry(
  cache: CardCache,
  entry: WishlistInputEntry,
): Promise<WishlistItem> {
  const ygo =
    typeof entry.id === "number"
      ? await cache.byId(entry.id)
      : await cache.byName(entry.name as string);

  const printing = resolvePrinting(ygo, entry.setCode, entry.rarity);
  const images = await ensureCardImages(ygo);

  const card: Card = {
    id: ygo.id,
    name: ygo.name,
    type: ygo.type,
    frameType: ygo.frameType,
    desc: ygo.desc,
    race: ygo.race,
    archetype: ygo.archetype,
    atk: ygo.atk ?? null,
    def: ygo.def ?? null,
    level: ygo.level ?? null,
    attribute: ygo.attribute,
    image: images.image,
    imageSmall: images.imageSmall,
  };

  return {
    id: makeItemId(card.id, printing.setCode, printing.rarity),
    card,
    printing,
    priority: entry.priority,
    quantity: entry.quantity ?? 1,
    note: entry.note,
    addedAt: entry.addedAt ?? new Date().toISOString().slice(0, 10),
  };
}

function formatZodIssues(error: { issues: { path: (string | number)[]; message: string }[] }): string {
  return error.issues
    .map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("\n");
}

export async function loadWishlistInput(): Promise<WishlistInput> {
  let raw: string;
  try {
    raw = await fs.readFile(paths.wishlistYaml, "utf8");
  } catch {
    throw new Error(
      `No wishlist found at ${paths.wishlistYaml}. Create it (see data/wishlist.example.yaml).`,
    );
  }
  const parsed = WishlistInputSchema.safeParse(YAML.parse(raw));
  if (!parsed.success) {
    throw new Error(`Invalid wishlist.yaml:\n${formatZodIssues(parsed.error)}`);
  }
  return parsed.data;
}

/**
 * Resolve every authored entry into a full {@link WishlistItem}, self-host its
 * image, and write the build input the web app reads. Fails atomically: if any
 * item can't be resolved, nothing is published (but the cache is still saved so
 * retries are cheap).
 */
export async function runSync({
  owner,
}: {
  owner: Owner;
}): Promise<{ count: number }> {
  const input = await loadWishlistInput();
  const cache = await CardCache.load();

  const items: WishlistItem[] = [];
  const failures: string[] = [];

  for (const [i, entry] of input.items.entries()) {
    const label = entry.name ?? `#${entry.id}`;
    try {
      items.push(await resolveEntry(cache, entry));
    } catch (err) {
      failures.push(
        `Item ${i + 1} (${label} — ${entry.setCode} ${entry.rarity}): ${(err as Error).message}`,
      );
    }
  }

  await cache.save();

  if (failures.length > 0) throw new SyncError(failures);

  const wishlist: Wishlist = WishlistSchema.parse({
    owner,
    items: sortByPriority(items),
    generatedAt: new Date().toISOString(),
  });

  await fs.mkdir(path.dirname(paths.resolvedWishlist), { recursive: true });
  await fs.writeFile(
    paths.resolvedWishlist,
    JSON.stringify(wishlist, null, 2) + "\n",
  );

  return { count: wishlist.items.length };
}
