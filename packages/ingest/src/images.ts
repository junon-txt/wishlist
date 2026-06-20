import fs from "node:fs/promises";
import path from "node:path";
import { paths } from "./paths";
import type { YgoCard } from "./ygoprodeck";

/** Web-served path for a card image (basePath is applied by next/image). */
export function cardImagePath(id: number): string {
  return `/cards/${id}.jpg`;
}

export function cardImageSmallPath(id: number): string {
  return `/cards/${id}_small.jpg`;
}

async function exists(file: string): Promise<boolean> {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function download(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to download image ${url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(dest, buf);
}

/**
 * Self-host the card's primary artwork (full + small) under public/cards.
 * Skips files that already exist so re-runs don't re-download — this is what
 * keeps us well under the API/image rate limits. Returns the web paths.
 */
export async function ensureCardImages(
  card: YgoCard,
): Promise<{ image: string; imageSmall: string }> {
  await fs.mkdir(paths.webCardsDir, { recursive: true });

  const primary = card.card_images[0];
  if (!primary) {
    throw new Error(`Card ${card.name} (${card.id}) has no images`);
  }

  const fullDest = path.join(paths.webCardsDir, `${card.id}.jpg`);
  const smallDest = path.join(paths.webCardsDir, `${card.id}_small.jpg`);

  if (!(await exists(fullDest))) await download(primary.image_url, fullDest);
  if (!(await exists(smallDest)))
    await download(primary.image_url_small, smallDest);

  return { image: cardImagePath(card.id), imageSmall: cardImageSmallPath(card.id) };
}
