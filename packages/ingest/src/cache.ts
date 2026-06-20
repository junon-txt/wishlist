import fs from "node:fs/promises";
import { paths } from "./paths";
import {
  CardNotFoundError,
  fetchCardById,
  fetchCardByName,
  type YgoCard,
} from "./ygoprodeck";

/**
 * On-disk YGOPRODeck metadata cache (committed to the repo). Lets re-runs and
 * CI resolve already-known cards without hitting the API at all.
 */
interface CardsCache {
  byId: Record<string, YgoCard>;
  /** Lowercased card name -> passcode, so name-authored entries also hit cache. */
  nameToId: Record<string, number>;
}

export class CardCache {
  private constructor(
    private readonly cache: CardsCache,
    private dirty = false,
  ) {}

  static async load(): Promise<CardCache> {
    try {
      const raw = await fs.readFile(paths.cardsCache, "utf8");
      const parsed = JSON.parse(raw) as Partial<CardsCache>;
      return new CardCache({
        byId: parsed.byId ?? {},
        nameToId: parsed.nameToId ?? {},
      });
    } catch {
      return new CardCache({ byId: {}, nameToId: {} });
    }
  }

  private store(card: YgoCard): YgoCard {
    this.cache.byId[String(card.id)] = card;
    this.cache.nameToId[card.name.toLowerCase()] = card.id;
    this.dirty = true;
    return card;
  }

  /** Resolve by passcode, fetching + caching on a miss. */
  async byId(id: number): Promise<YgoCard> {
    const hit = this.cache.byId[String(id)];
    if (hit) return hit;
    return this.store(await fetchCardById(id));
  }

  /** Resolve by exact name, fetching + caching on a miss. */
  async byName(name: string): Promise<YgoCard> {
    const id = this.cache.nameToId[name.toLowerCase()];
    if (id !== undefined) {
      const hit = this.cache.byId[String(id)];
      if (hit) return hit;
    }
    return this.store(await fetchCardByName(name));
  }

  async save(): Promise<void> {
    if (!this.dirty) return;
    // Stable key order keeps diffs minimal when committed.
    const byId = Object.fromEntries(
      Object.entries(this.cache.byId).sort(([a], [b]) => Number(a) - Number(b)),
    );
    const nameToId = Object.fromEntries(
      Object.entries(this.cache.nameToId).sort(([a], [b]) =>
        a.localeCompare(b),
      ),
    );
    await fs.writeFile(
      paths.cardsCache,
      JSON.stringify({ byId, nameToId }, null, 2) + "\n",
    );
    this.dirty = false;
  }
}

export { CardNotFoundError };
