/**
 * Site / owner configuration for Phase 0 (single user).
 *
 * This file is consumed by the ingest step (`npm run sync`), which bakes the
 * owner into the generated wishlist data the web app reads. The web app itself
 * never imports this file, so the Phase 1 transition to a real `User` row is a
 * drop-in replacement.
 */
export interface SiteConfig {
  /** Stable handle; becomes the per-user URL segment in Phase 1 (/u/<slug>). */
  slug: string;
  /** Display name shown on the page. */
  name: string;
  /** Contact email for the "notify me" mailto links. */
  email: string;
  /**
   * WhatsApp number in international format, digits only (no +, spaces or
   * dashes) — e.g. "5491122334455". Leave empty to hide the WhatsApp button.
   */
  whatsapp: string;
  /** Short blurb rendered under the page title. */
  tagline?: string;
}

export const site: SiteConfig = {
  slug: "junon",
  name: "Junon",
  email: "fang.robinson@gmail.com",
  whatsapp: "",
  tagline: "YuGiOh! cards I'm currently hunting — ping me if you have one!",
};

export default site;
