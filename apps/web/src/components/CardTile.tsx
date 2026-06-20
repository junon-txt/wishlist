import type { Owner, Priority, WishlistItem } from "@wishlist/domain";
import { asset } from "@/lib/asset";
import { emailHref, whatsappHref } from "@/lib/notify";

/** Literal class strings so Tailwind's JIT can see (and keep) them. */
const PRIORITY: Record<Priority, { label: string; badge: string }> = {
  1: { label: "Nice to have", badge: "bg-priority-1" },
  2: { label: "Wanted", badge: "bg-priority-2" },
  3: { label: "Keen", badge: "bg-priority-3" },
  4: { label: "High", badge: "bg-priority-4" },
  5: { label: "Grail", badge: "bg-priority-5" },
};

export function CardTile({
  item,
  owner,
}: {
  item: WishlistItem;
  owner: Owner;
}) {
  const { card, printing, priority } = item;
  const p = PRIORITY[priority];
  const wa = whatsappHref(owner, item);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-700/60 bg-slate-800/40 shadow-lg transition hover:border-slate-500 hover:shadow-xl">
      <div className="relative bg-slate-900/60">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(card.image)}
          alt={card.name}
          width={421}
          height={614}
          loading="lazy"
          decoding="async"
          className="h-auto w-full"
        />
        <span
          className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs font-semibold text-white shadow ${p.badge}`}
          title={`Priority ${priority} / 5`}
        >
          {p.label}
        </span>
        {item.quantity > 1 && (
          <span className="absolute left-2 top-2 rounded-full bg-slate-900/80 px-2 py-0.5 text-xs font-semibold text-slate-100">
            ×{item.quantity}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="font-semibold leading-tight text-slate-50">
          {card.name}
        </h3>
        <p className="text-sm text-slate-300">{printing.setName}</p>
        <p className="text-xs text-slate-400">
          {printing.setCode} · {printing.rarity}
          {typeof printing.priceUsd === "number" && (
            <span className="text-slate-500"> · ~${printing.priceUsd}</span>
          )}
        </p>
        {item.note && (
          <p className="mt-1 text-xs italic text-slate-400">“{item.note}”</p>
        )}

        <div className="mt-auto flex gap-2 pt-3">
          <a
            href={emailHref(owner, item)}
            className="flex-1 rounded-md bg-slate-700 px-2 py-1.5 text-center text-xs font-medium text-slate-100 transition hover:bg-slate-600"
          >
            ✉️ Email
          </a>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-md bg-emerald-700 px-2 py-1.5 text-center text-xs font-medium text-white transition hover:bg-emerald-600"
            >
              💬 WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
