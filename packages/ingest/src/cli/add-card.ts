import { searchCardsByName } from "../ygoprodeck";

/**
 * Authoring helper. Fuzzy-searches YGOPRODeck and prints each match's printings
 * plus a ready-to-paste wishlist.yaml snippet, so entries aren't error-prone.
 *
 *   npm run add-card -- "blue-eyes white dragon"
 */
async function main(): Promise<void> {
  const query = process.argv.slice(2).join(" ").trim();
  if (!query) {
    console.error('Usage: npm run add-card -- "<partial card name>"');
    process.exit(1);
  }

  const cards = await searchCardsByName(query);
  if (cards.length === 0) {
    console.log(`No cards match "${query}".`);
    return;
  }

  const shown = cards.slice(0, 10);
  for (const card of shown) {
    console.log(`\n${card.name}  (id: ${card.id})`);
    const sets = card.card_sets ?? [];
    if (sets.length === 0) {
      console.log("  (no printings listed by YGOPRODeck)");
      continue;
    }
    for (const s of sets) {
      console.log(`  ${s.set_code.padEnd(16)} ${s.set_rarity}`);
    }
    const first = sets[0];
    if (first) {
      console.log("  ── paste into data/wishlist.yaml under items: ──");
      console.log(`  - name: ${card.name}`);
      console.log(`    setCode: ${first.set_code}`);
      console.log(`    rarity: ${first.set_rarity}`);
      console.log(`    priority: 3`);
    }
  }

  if (cards.length > shown.length) {
    console.log(`\n…and ${cards.length - shown.length} more — refine your query.`);
  }
}

main().catch((err: unknown) => {
  console.error(`\n✗ ${(err as Error).message}\n`);
  process.exit(1);
});
