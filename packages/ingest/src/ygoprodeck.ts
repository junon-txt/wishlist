/**
 * Minimal YGOPRODeck API client.
 *
 * Docs: https://ygoprodeck.com/api-guide/
 * Hard limits we respect here:
 *   - Max 20 requests/second (a breach earns a 1-hour IP ban). We throttle to a
 *     single in-flight request with a conservative minimum interval, which is
 *     plenty given the on-disk cache means most runs make very few calls.
 *   - Images must NOT be hotlinked; downloading them is handled in images.ts.
 */

const API_BASE = "https://db.ygoprodeck.com/api/v7/cardinfo.php";

/** ~8 req/s — comfortably under the 20 req/s ceiling. */
const MIN_INTERVAL_MS = 120;

/** Fields we keep from a YGOPRODeck card. */
export interface YgoCardSet {
  set_name: string;
  set_code: string;
  set_rarity: string;
  set_rarity_code?: string;
  set_price?: string;
}

export interface YgoCardImage {
  id: number;
  image_url: string;
  image_url_small: string;
  image_url_cropped: string;
}

export interface YgoCard {
  id: number;
  name: string;
  type: string;
  frameType: string;
  desc: string;
  race: string;
  archetype?: string;
  atk?: number;
  def?: number;
  level?: number;
  attribute?: string;
  card_sets?: YgoCardSet[];
  card_images: YgoCardImage[];
}

interface YgoResponse {
  data?: YgoCard[];
  error?: string;
}

let lastRequestAt = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Serialize requests and keep a minimum gap between them. */
async function throttle(): Promise<void> {
  const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();
}

async function request(params: Record<string, string>): Promise<YgoCard[]> {
  await throttle();
  const url = `${API_BASE}?${new URLSearchParams(params).toString()}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (res.status === 400) {
    // YGOPRODeck returns 400 with an { error } body for "no card matched".
    const body = (await res.json().catch(() => ({}))) as YgoResponse;
    throw new CardNotFoundError(body.error ?? "No matching card");
  }
  if (res.status === 429) {
    throw new Error(
      "YGOPRODeck rate limit hit (HTTP 429). Wait before retrying — repeated breaches cause a 1-hour ban.",
    );
  }
  if (!res.ok) {
    throw new Error(`YGOPRODeck request failed: HTTP ${res.status}`);
  }

  const body = (await res.json()) as YgoResponse;
  if (body.error) throw new CardNotFoundError(body.error);
  return body.data ?? [];
}

export class CardNotFoundError extends Error {}

/** Exact lookup by 8-digit passcode. */
export async function fetchCardById(id: number): Promise<YgoCard> {
  const [card] = await request({ id: String(id) });
  if (!card) throw new CardNotFoundError(`No card with passcode ${id}`);
  return card;
}

/** Exact lookup by full card name. */
export async function fetchCardByName(name: string): Promise<YgoCard> {
  const [card] = await request({ name });
  if (!card) throw new CardNotFoundError(`No card named "${name}"`);
  return card;
}

/** Fuzzy search by partial name (used by `add-card`). */
export async function searchCardsByName(fname: string): Promise<YgoCard[]> {
  try {
    return await request({ fname });
  } catch (err) {
    if (err instanceof CardNotFoundError) return [];
    throw err;
  }
}
