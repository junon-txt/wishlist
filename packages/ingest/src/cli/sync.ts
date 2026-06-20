import { loadOwner } from "../owner";
import { runSync, SyncError } from "../resolve";

async function main(): Promise<void> {
  const owner = loadOwner();
  const { count } = await runSync({ owner });
  console.log(
    `\n✓ Synced ${count} wishlist item(s) → apps/web/src/data/wishlist.json\n`,
  );
}

main().catch((err: unknown) => {
  if (err instanceof SyncError) {
    console.error("\n✗ Sync failed — fix these and re-run `npm run sync`:\n");
    for (const f of err.failures) console.error(`  • ${f}`);
    console.error("");
  } else {
    console.error(`\n✗ ${(err as Error).message}\n`);
  }
  process.exit(1);
});
