import { notFound } from "next/navigation";
import { WishlistScreen } from "@/components/WishlistScreen";
import { wishlistRepository } from "@/lib/data/StaticWishlistRepository";

/**
 * Phase 1 route shape, wired up in Phase 0.
 *
 * Today there is exactly one owner, so this resolves the same wishlist as the
 * home page. In Phase 1 the repository becomes user-aware (DB-backed) and this
 * route serves per-user public pages — the component tree never changes.
 */
export async function generateStaticParams() {
  const { owner } = await wishlistRepository.getWishlist();
  return [{ user: owner.slug }];
}

export default async function UserWishlistPage({
  params,
}: {
  params: Promise<{ user: string }>;
}) {
  const { user } = await params;
  const wishlist = await wishlistRepository.getWishlist();
  if (user !== wishlist.owner.slug) notFound();
  return <WishlistScreen wishlist={wishlist} />;
}
