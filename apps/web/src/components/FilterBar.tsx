"use client";

import type { Priority } from "@wishlist/domain";

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

const CHIP_BASE =
  "rounded-full border px-3 py-1 text-xs font-medium transition";
const CHIP_ON = "border-sky-400 bg-sky-500/20 text-sky-200";
const CHIP_OFF =
  "border-slate-600 bg-slate-800/40 text-slate-300 hover:border-slate-400";

export interface FilterState {
  boosters: string[];
  rarities: string[];
  minPriority: Priority;
}

export function FilterBar({
  allBoosters,
  allRarities,
  value,
  onChange,
  showing,
  total,
}: {
  allBoosters: string[];
  allRarities: string[];
  value: FilterState;
  onChange: (next: FilterState) => void;
  showing: number;
  total: number;
}) {
  const isDefault =
    value.boosters.length === 0 &&
    value.rarities.length === 0 &&
    value.minPriority === 1;

  return (
    <section className="mb-6 rounded-xl border border-slate-700/60 bg-slate-800/30 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Filter
        </h2>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>
            Showing <span className="text-slate-200">{showing}</span> of {total}
          </span>
          {!isDefault && (
            <button
              type="button"
              onClick={() =>
                onChange({ boosters: [], rarities: [], minPriority: 1 })
              }
              className="rounded-md border border-slate-600 px-2 py-1 text-slate-300 hover:border-slate-400"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        <FilterRow label="Booster">
          {allBoosters.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() =>
                onChange({ ...value, boosters: toggle(value.boosters, b) })
              }
              className={`${CHIP_BASE} ${value.boosters.includes(b) ? CHIP_ON : CHIP_OFF}`}
            >
              {b}
            </button>
          ))}
        </FilterRow>

        <FilterRow label="Rarity">
          {allRarities.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() =>
                onChange({ ...value, rarities: toggle(value.rarities, r) })
              }
              className={`${CHIP_BASE} ${value.rarities.includes(r) ? CHIP_ON : CHIP_OFF}`}
            >
              {r}
            </button>
          ))}
        </FilterRow>

        <FilterRow label="Min priority">
          {([1, 2, 3, 4, 5] as Priority[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onChange({ ...value, minPriority: p })}
              className={`${CHIP_BASE} ${value.minPriority === p ? CHIP_ON : CHIP_OFF}`}
            >
              {p}+
            </button>
          ))}
        </FilterRow>
      </div>
    </section>
  );
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-24 shrink-0 text-xs font-medium text-slate-500">
        {label}
      </span>
      {children}
    </div>
  );
}
