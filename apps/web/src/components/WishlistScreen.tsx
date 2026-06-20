import type { Wishlist } from "@wishlist/domain";
import {
  distinctBoosters,
  distinctRarities,
  sortByPriority,
} from "@wishlist/domain";
import { WishlistGallery } from "./WishlistGallery";

/** Full page body: owner header + the interactive gallery. */
export function WishlistScreen({ wishlist }: { wishlist: Wishlist }) {
  const { owner } = wishlist;
  const items = sortByPriority(wishlist.items);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-sm font-medium uppercase tracking-widest text-sky-400">
          YuGiOh! Wishlist
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-50">
          {owner.name}’s cards
        </h1>
        {owner.tagline && (
          <p className="mt-2 max-w-2xl text-slate-400">{owner.tagline}</p>
        )}
        <p className="mt-3 text-sm text-slate-500">
          {items.length} card{items.length === 1 ? "" : "s"} · contact{" "}
          {owner.name} by email{owner.whatsapp ? " or WhatsApp" : ""} on any card.
        </p>
      </header>

      <WishlistGallery
        items={items}
        owner={owner}
        boosters={distinctBoosters(items)}
        rarities={distinctRarities(items)}
      />

      <footer className="mt-12 border-t border-slate-800 pt-6 text-center text-xs text-slate-600">
        Card data &amp; images via YGOPRODeck. Built statically — no tracking, no
        backend.
      </footer>
    </main>
  );
}
