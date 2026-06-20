import type { Owner, WishlistItem } from "@wishlist/domain";

/** Build the human-readable card reference shared by both contact channels. */
function cardRef(item: WishlistItem): string {
  const { card, printing } = item;
  return `${card.name} — ${printing.setName} (${printing.setCode}, ${printing.rarity})`;
}

/** Prefilled mailto link: zero backend, works everywhere. */
export function emailHref(owner: Owner, item: WishlistItem): string {
  const subject = `I have your ${item.card.name} (${item.printing.setCode})`;
  const body =
    `Hi ${owner.name},\n\n` +
    `I saw your wishlist and I have this card you're after:\n` +
    `  ${cardRef(item)}\n\n` +
    `Let me know how you'd like to arrange it!`;
  return `mailto:${owner.email}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}

/** Prefilled wa.me link. Returns null when no number is configured. */
export function whatsappHref(owner: Owner, item: WishlistItem): string | null {
  if (!owner.whatsapp) return null;
  const text =
    `Hi ${owner.name}! I have a card from your YuGiOh! wishlist: ${cardRef(item)}.`;
  return `https://wa.me/${owner.whatsapp}?text=${encodeURIComponent(text)}`;
}
