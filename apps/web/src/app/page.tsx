import { WishlistScreen } from "@/components/WishlistScreen";
import { wishlistRepository } from "@/lib/data/StaticWishlistRepository";

export default async function HomePage() {
  const wishlist = await wishlistRepository.getWishlist();
  return <WishlistScreen wishlist={wishlist} />;
}
