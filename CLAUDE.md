# CLAUDE.md — Lasang Pinoy

Project rules for every Claude session. Read this before touching code.

## What this is

**Lasang Pinoy** — "Panghimagas na Pinagmamalaki ng Bawat Probinsya."
A bilingual (English + Filipino) recipe system for the Philippines' provincial desserts,
meant to be the trusted, step-by-step basis for cooking them — for Filipinos at home and abroad
and for international cooks who don't know the ingredients or measures.
Every recipe also tells its origin story (province/region and why it's proud of it).

## How we work

1. Build **one phase at a time** (Phase 1 MVP → Phase 2 Experience → Phase 3 Community).
   Show a short plan and wait for the user's "go" before starting a phase.
2. If something is unclear or a better approach exists, **ask or propose before changing course**.
3. At the end of each phase report: what was built, exact commands to run locally, what to test manually.
4. **One logical change per commit**, clear imperative commit messages (e.g. `feat(server): add recipes route`).
5. Keep `README.md` current: setup, env vars, scripts, screenshots section.
6. **Never commit `.env` files or secrets.** Always provide/update `.env.example`.

### Commands given to the user

The user is on **Windows PowerShell**. Every command must:

- start with an explicit `cd` into the right folder (e.g. `cd client`), and
- be PowerShell-compatible (no `&&` chaining for PS 5.1 — use `;` or separate lines; no `export`,
  use `$env:NAME = "value"`; no `rm -rf`, use `Remove-Item -Recurse -Force`).

npm scripts themselves must be cross-platform (use `cross-env`/`rimraf` or Node scripts, not bash).

## Stack (fixed unless a strong reason is raised first)

| Area        | Choice                                                                                         |
| ----------- | ---------------------------------------------------------------------------------------------- |
| Layout      | npm workspaces monorepo: `client/`, `server/`, `shared/`                                       |
| Frontend    | React + Vite + TypeScript, Tailwind CSS, React Router, TanStack Query, Framer Motion           |
| Backend     | Node.js + Express + TypeScript                                                                 |
| Database    | PostgreSQL on **Neon**, **Drizzle ORM** with migrations                                        |
| Validation  | **Zod**, schemas live in `shared/` and are used by both client and server                      |
| i18n        | `react-i18next` — `client/src/i18n/en.json`, `fil.json`                                        |
| Testing     | Vitest (unit), Supertest (API), Playwright (E2E)                                               |
| Lint/format | ESLint + Prettier, `"strict": true` TypeScript                                                 |
| Deploy      | **Vercel** (decided Dec 2026): one project, static client + Express as one serverless function |

## Folder structure

```
lasang-pinoy/
├── client/src/{components,pages,features,lib,i18n,styles,assets}
├── server/src/{db,routes,controllers,services,middleware,utils}
├── server/seed/          # recipe seed JSON (version-controlled)
├── shared/               # Zod schemas + inferred types
├── README.md
└── CLAUDE.md
```

Server layering: `routes` (wiring) → `controllers` (HTTP in/out, validation) → `services` (logic + DB).
Controllers never touch Drizzle directly.

## Code conventions

- TypeScript strict. **No `any`** unless justified in a comment on the same line.
- Types come from Zod (`z.infer`) in `shared/` — don't hand-duplicate API types.
- Pure functions for anything computational (units, scaling, formatting) — and they must be unit-tested.
- Named exports; one component per file; files `PascalCase.tsx` for components, `camelCase.ts` otherwise.
- No hardcoded UI strings — everything goes through i18n (en + fil).

## Data rules (critical)

- **Quantities are stored in base units only: `g`, `ml`, or `piece`.** Never store "1 cup" as truth.
  `display_hint` (e.g. "1 tasa") is a hint, not the source of truth. Convert on display.
- Weight↔volume conversion uses per-ingredient **density (g/ml)**. No density → show the base unit; **never guess**.
- Filipino measures: **1 tasa = 240 ml, 1 kutsara = 15 ml, 1 kutsarita = 5 ml.**
- Scaling "piece" items (eggs) to fractions: round sensibly and show a note.
- Display fractions friendly (½, ⅓, ¼, ¾), not 0.333.

## Content accuracy rules (very important)

- Seeded recipes: **`is_tested = false`** always. Only the user marks a recipe tested after cooking it.
- Seeded recipes: **`origin_verified = false`** always, with a `TODO: verify origin` note.
- **Do not invent** history, dates, founders, or famous-shop claims. Keep origin stories general until verified.
- Use realistic standard home-cooking quantities; if unsure, leave a `TODO` instead of guessing.
- Images (changed Dec 2026, user's choice): **real photos from Wikimedia Commons, free licenses only**
  (CC0, public domain, CC BY, CC BY-SA). Downloaded into `client/public/photos/` as WebP (cropped 4:5),
  credited on the recipe hero and on `/credits` (author, license link, source, "cropped and resized").
  **Never hotlink**, never use non-free or "all rights reserved" photos, never photos showing shop branding.
  A dessert without a verified photo shows the typographic "photo coming soon" panel; don't substitute a
  different dessert's photo.

## Seed plan (decided Dec 2026)

- **Phase 1 seeds the original 20:** Buko Pie (Laguna), Pastillas de Leche (Bulacan), Espasol (Laguna),
  Suman (Antipolo, Rizal), Puto Calasiao (Pangasinan), Ube Halaya (Baguio), Inutak (Pasig), Pili Tart (Bicol),
  Halo-Halo, Leche Flan, Piaya (Bacolod), Napoleones (Negros Occidental), Barquillos (Iloilo), Otap (Cebu),
  Calamay (Bohol), Moron (Leyte), Binagol (Leyte), Sans Rival (Dumaguete), Pastel (Camiguin), Panyalam.
- **Phase 2 adds 18 more:** Bibingka, Puto Bumbong, Kutsinta, Sapin-sapin, Biko, Palitaw, Mais con Yelo,
  Buko Pandan, Mango Float, Sorbetes, Taho, Turon, Banana Cue / Camote Cue, Ensaymada, Silvanas,
  Brazo de Mercedes, Polvoron, Yema. Most are nationwide (`province_id = null`).
- Home page features a **Taga-Laguna** highlight (Buko Pie, Espasol) and a **Pang-Pasko** collection
  (Bibingka, Puto Bumbong, Leche Flan). Pasko items not yet seeded in Phase 1 show only once they exist.

## API

- REST, versioned under `/api/v1`.
- Zod validation on all inputs (query, params, body).
- Error shape everywhere: `{ "error": { "code": string, "message": string } }` via a central Express error handler.
- Paginated list endpoints (`page`, `limit`, return totals).
- `helmet`, rate limiting, CORS locked to `CLIENT_URL`. Config from env vars, validated with Zod at startup.

## Design system

Modern and clean with Filipino details. No flag-color overload, no jeepney clipart.

Tokens (Tailwind theme): `ube #6B3FA0` (primary) · `mangga #F4B400` (accent) · `pandan #4E8D3A` (success) ·
`niyog #FBF6EC` (background) · `kape #3B2A20` (text) · `latik #A47148` (muted).
**Check WCAG AA contrast** for every text/background pair (e.g. mangga and latik are not safe as small text on niyog).

- Headings: warm serif (Fraunces). Body/steps: readable sans (Inter). Cooking-mode steps ≥ 18px.
- Motifs: see item 4 below (the banig/banana-leaf/bilao motifs belonged to the removed fiesta look).
- Microcopy: loading "Hinahalo pa…", empty favorites "Wala pang laman ang bilao mo",
  404 "Naku! Naubos na yata ang hinahanap mo.", success "Sarap! Na-save na."
- Framer Motion, subtle; always respect `prefers-reduced-motion`.
- Build tokens + component library (Button, Badge, Card, Chip, UnitToggle, ServingScaler, Timer) **before** pages.

### Visual references (from the user, Dec 2026)

Two mood-board images were shared. Take the _ideas_, adapted to our tokens; never copy their photos,
layouts 1:1, or any site branding/watermarks from them.

1. **Editorial festive banners** (Deviled Eggs / Puto Bumbong / Eggnog poster): big, heavy display type
   overlapping the food photo; diagonal, angled color bands per dish; warm bokeh/sparkle accents.
   → Use for **home hero, "Dessert of the Day", and seasonal (Pasko) collections**. One color band per
   category drawn from our tokens (e.g. ube band for ube/puto bumbong). Keep sparkles subtle and
   disabled under `prefers-reduced-motion`. Text over images must still pass WCAG AA (use a scrim).
2. **Soft recipe-detail card UI** (cream background, food-bowl hero): rounded-2xl/3xl cards on `niyog`,
   soft shadows, title + short description + time chip, round icon buttons (back, favorite, more),
   one strong pill CTA (we use `ube` or a deep `pandan` instead of their green), and an
   **ingredient grid of tiles with a check badge** and a "(x/y selected)" counter.
   → Use for **recipe detail page**: ingredient tiles double as the tick-off checkboxes
   (real `<input type="checkbox">` under the hood), primary CTA = "Start cooking" (cooking mode),
   no cart/price — this is not a store.

3. **Fiesta look** (Dec 2026, user said the Phase 1 UI was "too plain"): Pistang Pinoy poster,
   bahay kubo with banderitas, wooden signpost poster, bilao, banana leaves, falling leaves,
   bibingka-on-leaf ad. → Implemented as **original SVG/CSS** in `client/src/components/fiesta/`:
   capiz-window backdrop (`FiestaStage`), banderitas, woven bilao + banana-leaf liner plates per dessert
   (`DessertIllustration`), wood (`bg-kahoy`), banana leaf (`bg-dahon`), sky + nipa huts, signpost
   category links, parols for Pasko, Kaushan Script display font (`font-script`).
   Still no copied photos, no school/shop branding, no jeepney or people clipart.
   **Replaced by item 4 (Dec 2026); the `fiesta/` components were removed.**

4. **Immersive redesign** (Dec 2026, user said the fiesta UI still "looks AI" and wants 3D, real photos,
   "Filipino modern" like their portfolio): night-narra `gabi` surfaces with film grain and warm glow,
   cream `niyog` editorial sections, Fraunces display + Fraunces italic (`font-script`), tracked
   `eyebrow` labels, hairline rules instead of boxed cards, `photo-frame` prints with depth shadows,
   pointer-tracked 3D `Tilt` (off for touch and reduced motion), a 3D photo ring on the home hero,
   `Reveal` on scroll. Components live in `client/src/components/immersive/`. Avoid rounded "card soup".

5. **Portfolio-style layer** (Dec 2026, modelled on the user's own portfolio, keeping our palette
   instead of its ember orange): a code-built R3F 3D hero (`client/src/features/hero3d/`: narra table,
   bilao on banana leaves, palayok over uling, photos that rise on scroll; pure pose math in `motion.ts`,
   unit-tested) and effects in `client/src/components/fx/` (Embers, Cursor, Magnetic, Lenis smooth
   scroll, TapeTicker, Sticker, Polaroid, DrumWall); the header is a floating pill.
   Rules: 3D only for fine pointer + ≥1024px + WebGL + no reduced motion, lazy-loaded (phones keep the
   PhotoRing hero); cursor, magnetic and smooth scroll are mouse-only; every animation stops under
   `prefers-reduced-motion` and is `print:hidden`; stickers and tapes are `aria-hidden` decoration
   (about three stickers per page). Keep Lighthouse ≥ 90.

6. **Fiesta colours** (Dec 2026, user: "colorful like a filipino fiesta"; chose a mix of night and day):
   the hero stays a night scene but is lit like a town fiesta (banderitas strings, multicolour bokeh and
   sparks, 3D banderitas and bulbs behind the bilao); the home sections below are bright colour bands:
   Dessert of the Day `mangga`, categories `rosas-800`, featured `langit`, polaroids `dalandan`,
   photo wall `ube`, Taga-Laguna `dayap`, Pasko night. Banderitas (`components/fx/Banderitas.tsx`) also
   hang on page banners, the recipe header and the footer. New tokens: `rosas #E8407A`,
   `rosas-800 #A3154F`, `dayap #8CC63F`, `dalandan #F7941D`, `langit #29A8E0`. On bright bands use solid
   `kape` text only (`kape-muted` fails AA there); on `rosas-800`/`ube` use `capiz`/`mangga-200`.

7. **Dessert showcase** (Dec 2026, from a Pinterest pin the user shared: a product hero with a
   giant word behind a cut-out photo): replaces the old Dessert of the Day band on the home page
   (`client/src/features/showcase/`). The Dessert of the Day is slide 1, then curated desserts in
   `slides.ts`, each with its own colour band and original SVG ingredient pieces (`FloaterShape`).
   Cut-outs are our Commons photos with the background removed (`scripts/photos/cutouts.py`,
   credited as "background removed"); desserts without a clean cut-out show their photo in an
   arch. No autoplay; arrows, swipe, arrow keys. No cart: the pill CTA is "Start cooking".

## Quality bar

- Accessibility: semantic HTML, keyboard navigation, visible focus, alt text, ARIA on custom controls.
- Performance: lazy images, route code-splitting; Lighthouse ≥ 90 on Perf/A11y/Best Practices/SEO.
- SEO: per-recipe meta + Open Graph, **schema.org `Recipe` JSON-LD** on every recipe page.
- UX states: loading skeletons, friendly error states, 404.
- Tests: unit (units/scaling), API test for every endpoint, E2E:
  search → open recipe → change units → scale servings → cooking mode.

## Phase 1 decisions (Dec 2026)

- **Seed JSON is the source of truth** for content (`server/seed/`). `npm run seed` migrates, truncates
  and reloads; it refuses in production without `--yes`. Edit JSON, never the DB by hand.
- `recipes.locality` (free text, e.g. "Bicol Region", "Baguio City") supplements `province_id`.
  Recipes with no province (Pili Tart, Panyalam, nationwide ones) don't show under region filters.
- `status: "draft"` hides a recipe; Phase 1 drafts (quantities still `TODO`): Puto Calasiao, Inutak,
  Otap, Binagol, Panyalam.
- `DB_DRIVER=pglite` runs an in-process Postgres for `dev:local` and all server/E2E tests; `pg` for Neon.
- No density: **US shows oz** (exact weight conversion, not a guess); **Filipino keeps grams**.
- Dessert of the Day is deterministic per UTC date.
- SPA limitation: meta/OG/JSON-LD are set client-side; social scrapers need prerender/SSR (solved in Phase 2).
- Framer Motion is installed but unused in Phase 1 (bundle size); used in Phase 2 cooking mode only.

## Phase 2 decisions (Dec 2026)

- **Hosting: Vercel only.** `api/index.js` re-exports `server/dist/vercel.js` (the Express app; `vercel.json` rewrites `/api/(.*)` to it, because a `[...path]` filename only matches one segment outside Next.js);
  `vercel.json` rewrites everything else to the SPA. Use Neon's **pooled** URL with `DB_POOL_MAX=1–2`
  on Vercel; run `npm run seed` from a computer with the direct URL.
- **Bilingual content lives in the seed** as optional `*Fil` fields (DB columns `*_fil`); `pick()` falls
  back to English. `seedContent.test.ts` requires Filipino for every published recipe and every
  ingredient/substitute/where-to-buy text. All Filipino was written by Claude → each recipe has the todo
  "review Filipino text with a native speaker".
- **Cooking mode** is its own full-screen route `/recipes/:slug/cook` outside `AppLayout`. Step and
  servings live in the URL (`?step=`, `?servings=`). Timers are a pure reducer (`features/cooking/timers.ts`)
  keyed by step, wall-clock based, so several run at once. Screen Wake Lock where supported.
- **Map**: Natural Earth 1:10m admin-1 (public domain) → `scripts/build-ph-map.mjs` (mapshaper) merges
  highly urbanized cities into their province, simplifies, and writes `phMap.generated.ts` (~35 KB,
  lazy-loaded). Only provinces with published recipes are interactive; the province list is the
  accessible control, the SVG is `aria-hidden`.
- **Link previews**: `scripts/prerender.ts` runs after `vite build` and writes
  `dist/recipes/<slug>/index.html` (title, description, OG, JSON-LD from the seed) plus `sitemap.xml`
  and `404.html`. Tags carry `data-prerender`; `main.tsx` removes them so React manages `<head>`.
- **Print**: `print-plain` strips dark fiesta surfaces; Tailwind `print:` variants for the rest.
- Recipe routes prefetch their data in a router `loader` (not awaited) so the fetch overlaps the
  lazy page chunk.

## Performance decisions (Dec 2026)

- **Zod stays out of the client's first bundle.** Plain lists (difficulties, occasions, unit systems,
  languages) live in `shared/src/constants.ts` and are imported from `@lasang-pinoy/shared/constants`.
  Runtime schemas load on demand via `client/src/lib/sharedSchemas.ts` (`api.ts` loads them while the
  request is in flight; `RecipesPage` draws its banner first). Type-only imports from
  `@lasang-pinoy/shared` are fine anywhere; a value import of a schema would pull zod back in.
- `vite.config.ts` preloads the Fraunces (normal) and Inter fonts from `index.html`.
- Large decorative textures are drawn with `mask-image`, not `background-image`: browsers count
  big background images as the page's LCP element (the film `grain` did this to every dark banner).
