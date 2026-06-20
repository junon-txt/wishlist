/**
 * Phase 0 ships a fully static site to GitHub Pages.
 *  - `output: 'export'`  -> emits a static `out/` directory (no server).
 *  - `images.unoptimized` -> no server image optimizer; we self-host already.
 *  - `basePath`          -> the project page lives under /<repo> on github.io.
 *                           Applied only in production so `next dev` stays at /.
 *                           Set NEXT_PUBLIC_BASE_PATH="" for a custom domain.
 */
const isProd = process.env.NODE_ENV === "production";
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH ?? (isProd ? "/wishlist" : "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: basePath || undefined,
  transpilePackages: ["@wishlist/domain"],
  // Exposed to the bundle so the asset() helper can prefix the basePath onto
  // public assets (basePath is NOT auto-applied to plain <img>/<a> src).
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

module.exports = nextConfig;
