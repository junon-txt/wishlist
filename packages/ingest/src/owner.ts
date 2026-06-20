import { OwnerSchema, type Owner } from "@wishlist/domain";
import site from "../../../site.config";

/** Load + validate the Phase 0 single owner from the repo-root site.config.ts. */
export function loadOwner(): Owner {
  return OwnerSchema.parse({
    slug: site.slug,
    name: site.name,
    email: site.email,
    whatsapp: site.whatsapp,
    tagline: site.tagline,
  });
}
