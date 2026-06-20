"use client";

import { useMemo, useState } from "react";
import {
  applyWishlistFilter,
  sortByPriority,
  type Owner,
  type WishlistItem,
} from "@wishlist/domain";
import { CardTile } from "./CardTile";
import { FilterBar, type FilterState } from "./FilterBar";

/**
 * Client-side gallery: all data is embedded at build time, so filtering is pure
 * in-browser work over the same domain helpers the server uses — no network.
 */
export function WishlistGallery({
  items,
  owner,
  boosters,
  rarities,
}: {
  items: WishlistItem[];
  owner: Owner;
  boosters: string[];
  rarities: string[];
}) {
  const [filter, setFilter] = useState<FilterState>({
    boosters: [],
    rarities: [],
    minPriority: 1,
  });

  const visible = useMemo(
    () => sortByPriority(applyWishlistFilter(items, filter)),
    [items, filter],
  );

  return (
    <>
      <FilterBar
        allBoosters={boosters}
        allRarities={rarities}
        value={filter}
        onChange={setFilter}
        showing={visible.length}
        total={items.length}
      />

      {visible.length === 0 ? (
        <p className="rounded-xl border border-slate-700/60 bg-slate-800/30 p-8 text-center text-slate-400">
          No cards match these filters.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map((item) => (
            <CardTile key={item.id} item={item} owner={owner} />
          ))}
        </div>
      )}
    </>
  );
}
