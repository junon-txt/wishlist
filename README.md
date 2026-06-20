# wishlist

A gallery of the YuGiOh! cards I'm currently hunting, shared as a link so anyone
can browse and ping me (email / WhatsApp) when they have one.

**Phase 0** (now): a fully static site on GitHub Pages. Card data and images are
preprocessed locally and committed — no backend, no database, no tracking.
**Phase 1** (later): multi-user wishlists with persistence and auth. The domain
model and UI are built once and shared across both phases; only the data source
is swapped.

## How it works

```
data/wishlist.yaml ──► npm run sync ──► apps/web/src/data/wishlist.json
   (you edit this)        (YGOPRODeck)     apps/web/public/cards/*.jpg
                                                  │
                                                  ▼
                                       npm run build  ──►  apps/web/out/  ──► GitHub Pages
```

- `npm run sync` reads `data/wishlist.yaml`, resolves each card + printing from
  the [YGOPRODeck API](https://ygoprodeck.com/api-guide/), self-hosts its images
  (hotlinking is not allowed), caches metadata in `data/cards.cache.json`, and
  writes the resolved build input. Re-runs use the cache, so the API is barely
  touched and the 20 req/s limit is never a concern.
- `npm run build` statically exports the Next.js app to `apps/web/out/`.

## Repository layout

| Path | What |
| --- | --- |
| `packages/domain` | Zod entities (`Card`, `Printing`, `WishlistItem`, `Owner`, `Wishlist`) + the `WishlistRepository` interface — the shared seam between phases. |
| `packages/ingest` | YGOPRODeck client, image downloader, wishlist resolver (`sync`, `add-card`). |
| `apps/web` | Next.js (App Router) static gallery. |
| `data/wishlist.yaml` | The wishlist you edit. |
| `site.config.ts` | Your name + contact (email / WhatsApp). |

## Quick start

Requires Node 18.18+ (`.nvmrc` pins 18).

```bash
npm install

# 1. Set your name + contact in site.config.ts

# 2. Find a card's exact set code / rarity:
npm run add-card -- "blue-eyes white dragon"

# 3. Add the printing to data/wishlist.yaml (see data/wishlist.example.yaml)

# 4. Resolve cards + download images:
npm run sync

# 5. Preview locally:
npm run dev          # http://localhost:3000

# 6. Production export (what gets deployed):
npm run build && npm run preview
```

Commit the generated `apps/web/src/data/wishlist.json`, `apps/web/public/cards/*`,
and `data/cards.cache.json` — they are the preprocessed payload the site ships.

## npm scripts

| Script | What it does |
| --- | --- |
| `npm run add-card -- "<name>"` | Fuzzy-search YGOPRODeck and print each match's printings + a ready-to-paste YAML snippet. |
| `npm run sync` | Resolve `wishlist.yaml` → download images, refresh cache, write the build input. |
| `npm run dev` | Next.js dev server at `http://localhost:3000` (no basePath). |
| `npm run build` | Static export to `apps/web/out/`. |
| `npm run preview` | Serve the built `out/` locally on port 4000. |
| `npm run typecheck` | Type-check every workspace. |

## Common workflows

### Add a card to the wishlist

```bash
npm run add-card -- "dark magician"   # find the exact setCode + rarity
#   paste the printed snippet into data/wishlist.yaml under `items:`
npm run sync                          # resolve + download image
git add -A && git commit -m "Add Dark Magician" && git push
```

Each entry pins one printing (`setCode` + `rarity`) and a `priority` (1–5). List
the same card several times to wishlist different printings.

### Remove or re-prioritise a card

Edit `data/wishlist.yaml` (delete the item, or change its `priority`/`note`),
then `npm run sync` and commit. Unused images stay in `public/cards/`; delete the
`<passcode>.jpg` files by hand if you want to prune them.

### Change your contact details

Edit `site.config.ts` (name, `email`, `whatsapp`, `tagline`). The owner is baked
into the site by `sync`, so re-run `npm run sync` after editing, then commit. Set
`whatsapp` to a digits-only international number to show the WhatsApp button, or
leave it `""` to hide it.

### Refresh prices / re-fetch a card

Card metadata is cached in `data/cards.cache.json`. To pull fresh data (e.g.
updated prices), delete the relevant entry from that file (or the whole file) and
re-run `npm run sync` — anything not in the cache is re-fetched from YGOPRODeck.

### Publish an update

`npm run sync` → commit the changed data/images → push to `main`. The GitHub
Action rebuilds and redeploys automatically.

### Troubleshooting

- **"No card named …" / "no printing …" on sync** — the card name or
  `setCode`/`rarity` doesn't match YGOPRODeck. The error lists the valid
  printings; or run `npm run add-card` to look them up. Sync is all-or-nothing,
  so one bad entry blocks the publish until fixed.
- **Images 404 on the deployed site** — make sure `apps/web/public/cards/*` was
  committed; CI does not run `sync`.

## Deploy (GitHub Pages, one-time setup)

1. Push to `main`.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The workflow in `.github/workflows/deploy.yml` builds and publishes `apps/web/out`.
It's build-only (no API calls) and derives the URL basePath from the repo name,
so the site serves at `https://<owner>.github.io/<repo>/`. To add cards later:
edit `wishlist.yaml`, run `npm run sync`, commit, and push.

## Phase 1 (future)

The seams are already in place: add a `DbWishlistRepository` behind the existing
`WishlistRepository` interface, activate the `/u/[user]` route (already
scaffolded), add auth, and migrate off Pages to a full-stack host. The domain
package and React components carry over unchanged.
