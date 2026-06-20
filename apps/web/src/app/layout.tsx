import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YuGiOh! Wishlist",
  description: "YuGiOh! cards I'm currently hunting — ping me if you have one!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
