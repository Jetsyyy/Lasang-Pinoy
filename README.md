# Lasang Pinoy

**Panghimagas na Pinagmamalaki ng Bawat Probinsya**

A bilingual (English + Filipino) recipe site for the Philippines' provincial desserts: exact,
step-by-step recipes with the story of where each one comes from. Made for cooks in the
Philippines and abroad, including people who don't know the ingredients or measures.

![Home page](docs/screenshots/home.png)

![Dessert showcase on the home page](docs/screenshots/showcase.png)

## Features

- **Home**: tagline hero with search, Dessert of the Day, categories, featured desserts,
  a Taga-Laguna highlight and a Pang-Pasko collection.
- **Recipes**: search and filters (category, region, difficulty, total time, occasion). Filters
  are kept in the URL, so you can share a filtered list.
- **Recipe page**: origin story, ingredients you can tick off, **unit switch**
  (Metric · US · Filipino tasa/kutsara/kutsarita), **serving scaler** (½× 1× 2× 3× or any
  number), steps with built-in timers, substitutes, troubleshooting, and the "Tested in a real
  kitchen" badge.
- **Search by ingredient**: "May malagkit ako, ano pwede?" works with English or Filipino names.
- English/Filipino interface, mobile-first, keyboard and screen-reader friendly, and
  schema.org `Recipe` data for search engines.

Added in Phase 2:

- **38 desserts** (33 published): the original 20 plus Bibingka, Puto Bumbong, Kutsinta,
  Sapin-sapin, Biko, Palitaw, Mais con Yelo, Buko Pandan, Mango Float, Sorbetes, Taho, Turon,
  Banana Cue / Camote Cue, Ensaymada, Silvanas, Brazo de Mercedes, Polvoron and Yema.
  All recipe, ingredient, substitute and "where to buy" text is in English **and** Filipino.
- **Cooking mode** (`/recipes/<slug>/cook`): full screen, one big step at a time; swipe or use
  ← → keys; timers keep running when you move between steps and ring with sound and vibration;
  the screen stays on while you cook (where the browser supports it); ingredients drawer for
  your chosen servings and units.
- **Dessert map** (`/map`): tap a province to see its desserts. The list beside the map does the
  same for keyboard and screen-reader users.
- **Ingredient glossary** (`/ingredients`): what each ingredient is, other names, where to buy
  it in the Philippines and abroad, cup/spoon weights, substitutes and the recipes that use it.
  Ingredient tiles on a recipe link to it.
- **Print view**: a print button on every recipe and an ink-friendly black-on-white layout.
- **Link previews**: the build writes a page per recipe with its own title, description,
  Open Graph tags and JSON-LD, so links shared on Facebook or Messenger show the right dessert.
  It also writes `sitemap.xml`. Each recipe page also preloads its hero photo.

The look (Dec 2026): a colourful Filipino-fiesta design with real dessert photos. The hero is a
fiesta night (banderitas, string lights, confetti sparks); the sections below are bright colour
bands: mangga, rosas, langit, dalandan, ube and dayap.

- **3D hero** on desktop: a narra table with a woven bilao on banana leaves and a palayok over
  glowing uling, built in code with three.js. Scroll lowers the camera and the dessert photos
  rise out of the bilao to face you. Phones, touch screens and "reduce motion" get a lighter
  photo-ring hero instead; the 3D code only downloads when it will be shown.
- **Atmosphere**: rising ember sparks (faster while you scroll), steam, film grain, smooth
  scrolling, a custom cursor with click sparks and magnetic buttons (mouse only).
- **Dessert showcase** (below the hero): one dessert at a time, its name in huge letters behind a
  cut-out photo, ingredient pieces (pandan, niyog, sago, mais…) floating around it, and a colour
  band per dessert. The Dessert of the Day comes first; arrows, swipe or the arrow keys change it.
- **Personality**: packing-tape banners ("SARAP ✦ LUTONG BAHAY ✦ PASALUBONG…"), small paper
  stickers you can drag around, province desserts as taped polaroids, and a curved, moving wall
  of every dessert photo.
- Everything that moves stops under the system's "reduce motion" setting and is left out of print.

| Recipe (mobile)                                         | Recipe (desktop)                                          | Recipes list                                 |
| ------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------- |
| ![Recipe on mobile](docs/screenshots/recipe-mobile.png) | ![Recipe on desktop](docs/screenshots/recipe-desktop.png) | ![Recipe list](docs/screenshots/recipes.png) |

| Cooking mode                                       | Dessert map                              | Ingredient glossary                               |
| -------------------------------------------------- | ---------------------------------------- | ------------------------------------------------- |
| ![Cooking mode](docs/screenshots/cooking-mode.png) | ![Dessert map](docs/screenshots/map.png) | ![Ingredient page](docs/screenshots/glossary.png) |

## Tech stack

| Part     | Tools                                                                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Client   | React 19, Vite, TypeScript, Tailwind CSS 4, React Router, TanStack Query, react-i18next, three.js + React Three Fiber (3D hero), Lenis (smooth scroll) |
| Server   | Node.js, Express 5, TypeScript, Zod, helmet, express-rate-limit                                                                                        |
| Database | PostgreSQL on Neon, Drizzle ORM + migrations (PGlite for local tries and tests)                                                                        |
| Shared   | Zod schemas and types used by both client and server (`shared/`)                                                                                       |
| Tests    | Vitest, Supertest, Testing Library, Playwright                                                                                                         |

```
lasang-pinoy/
├── client/   React app (pages, components, lib/units.ts, i18n)
├── server/   Express API (routes → controllers → services → Drizzle)
│   └── seed/ Recipes as JSON: the source of truth for content
├── shared/   Zod schemas + types
└── docs/     Screenshots
```

## Run it locally (Windows PowerShell)

You need **Node.js 20.11 or newer** (`node -v`); Vercel runs it on Node 22 (set by `engines` in `package.json`).

### Quickest: no database setup

This runs the API on an in-memory Postgres (PGlite) that is filled from `server/seed` on start.

```powershell
cd lasang-pinoy
npm install
npm run dev:local
```

Open http://localhost:5173. The API is at http://localhost:4000/api/v1.

### With your Neon database

1. Create a project at [neon.tech](https://neon.tech) and copy its connection string.
2. Create the server's `.env` and paste the connection string into `DATABASE_URL`:

   ```powershell
   cd lasang-pinoy\server
   Copy-Item .env.example .env
   notepad .env
   ```

3. Create the tables and load the recipes:

   ```powershell
   cd lasang-pinoy\server
   npm run seed
   ```

4. Start both apps:

   ```powershell
   cd lasang-pinoy
   npm run dev
   ```

## Environment variables

**server/.env** (template: `server/.env.example`)

| Name                   | Default                 | What it does                                         |
| ---------------------- | ----------------------- | ---------------------------------------------------- |
| `NODE_ENV`             | `development`           | `production` turns on proxy trust for rate limiting  |
| `PORT`                 | `4000`                  | API port                                             |
| `CLIENT_URL`           | `http://localhost:5173` | The only origin CORS allows (comma-separate several) |
| `DB_DRIVER`            | `pg`                    | `pg` for Neon/Postgres, `pglite` for in-process      |
| `DATABASE_URL`         | (none)                  | Neon connection string; required when `DB_DRIVER=pg` |
| `DB_POOL_MAX`          | `5`                     | Connections per process (`pg` only); 1–2 on Vercel   |
| `PGLITE_DATA_DIR`      | (empty)                 | Folder to keep PGlite data; empty = in-memory        |
| `RATE_LIMIT_WINDOW_MS` | `900000`                | Rate-limit window (15 min)                           |
| `RATE_LIMIT_MAX`       | `300`                   | Requests per window per IP                           |

**client/.env.local** (optional, template: `client/.env.example`)

| Name            | What it does                                         |
| --------------- | ---------------------------------------------------- |
| `VITE_API_URL`  | API base URL when it isn't served from the same site |
| `VITE_SITE_URL` | Public site URL for canonical and Open Graph links   |

**Build time** (set in Vercel, or before `npm run build`)

| Name       | What it does                                                                           |
| ---------- | -------------------------------------------------------------------------------------- |
| `SITE_URL` | Site URL for link previews and `sitemap.xml`; on Vercel defaults to the project domain |

Never commit `.env` files. They are in `.gitignore`.

## Scripts

From the repo root (`cd lasang-pinoy`):

| Command             | What it does                                 |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | API (Neon) + client with hot reload          |
| `npm run dev:local` | API (in-memory PGlite, auto-seeded) + client |
| `npm test`          | All unit and API tests                       |
| `npm run test:e2e`  | Playwright end-to-end tests                  |
| `npm run typecheck` | TypeScript in every package                  |
| `npm run lint`      | ESLint                                       |
| `npm run format`    | Prettier                                     |
| `npm run build`     | Production build of server and client        |

From `cd lasang-pinoy\server`:

| Command               | What it does                                           |
| --------------------- | ------------------------------------------------------ |
| `npm run seed`        | Migrate, clear content and reload `server/seed/*.json` |
| `npm run db:generate` | Create a migration after changing `src/db/schema.ts`   |
| `npm run db:migrate`  | Apply migrations                                       |
| `npm run db:studio`   | Browse the database in Drizzle Studio                  |

From `cd lasang-pinoy\client`:

| Command             | What it does                                                      |
| ------------------- | ----------------------------------------------------------------- |
| `npm run build:map` | Rebuild the province map from Natural Earth data (see the script) |

The first time you run E2E tests on your computer, install the browser:

```powershell
cd lasang-pinoy\client
npx playwright install chromium
npm run test:e2e
```

## Photos

Dessert photos are **real photos from [Wikimedia Commons](https://commons.wikimedia.org)** under
free licenses (CC0, public domain, CC BY, CC BY-SA). They are downloaded into
`client/public/photos/` (never hotlinked), cropped to a 4:5 portrait and saved as WebP in two
sizes. Each recipe page credits its photo, and `/credits` lists every author, license and source.
Desserts without a checked photo show a "photo coming soon" panel.

To change or add a photo (needs Python 3 with Pillow: `pip install pillow`):

1. Find a free-licensed photo of the right dessert on Commons and copy its file name
   (`File:...jpg`).
2. Add it to `scripts/photos/picks.json` as `"<recipe-slug>": { "title": "File:...jpg" }`. Add
   `"focus": "50% 70%"` if the 4:5 crop should sit lower or further to one side.
3. Run it:

   ```powershell
   cd lasang-pinoy
   python scripts/photos/import_photos.py
   ```

   It downloads only new or changed picks and rewrites
   `client/src/features/photos/photos.generated.ts` (credits included).

**Cut-outs for the home showcase.** `scripts/photos/cutouts.py` removes the background from the
same Commons photos (with the open-source `rembg` model), drops stray specks, and writes
`client/public/photos/cutouts/` plus `client/src/features/showcase/cutouts.generated.ts`. The
credits page says "background removed" for those photos. Needs `pip install "rembg[cpu]" pillow scipy`:

```powershell
cd lasang-pinoy
python scripts/photos/cutouts.py
npm run format
```

Check every result by eye. If a cut-out still has bits of plate or table, take its slug out of
`scripts/photos/cutouts.json`: the showcase then shows that dessert's normal photo in an arch.

## Editing recipes

Recipes live in `server/seed/recipes/<slug>.json`, ingredients (with densities, where to buy,
substitutes) in `server/seed/ingredients.json`.

- Quantities are stored **only** in base units: `g`, `ml` or `piece`. `hint` (e.g. "1 tasa") is
  a reminder for editors, not what the site shows.
- `densityGPerMl` on an ingredient lets the site show cups and spoons for things stored in grams.
  Leave it `null` unless you're sure; the site then shows the weight instead of guessing.
- After you cook a recipe, set `"isTested": true`. After you check its story, set
  `"originVerified": true` and remove `"verify origin"` from its `todo` list.
- `"status": "draft"` hides a recipe from the site.
- Every English text has a Filipino partner: `shortDescriptionFil`, `originStoryFil`, step
  `fil` and `tipFil`, ingredient `noteFil`, troubleshooting `problemFil`/`causeFil`/`fixFil`;
  in `ingredients.json` `descriptionFil`, `whereToBuyPhFil`, `whereToBuyAbroadFil` and
  substitute `textFil`/`tasteImpactFil`. A test fails if a published recipe is missing one.
  The Filipino text was written by Claude: have a native speaker review it (each recipe has a
  `todo` for this).
- Run `npm run seed` in `server` to load your changes.

## API

All endpoints are `GET` under `/api/v1`. Errors always look like
`{ "error": { "code": "NOT_FOUND", "message": "…" } }`.

| Endpoint                   | Query                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------- |
| `/recipes`                 | `q, category, region, province, difficulty, maxTime, occasion, featured, page, limit` |
| `/recipes/:slug`           |                                                                                       |
| `/recipes/by-ingredient`   | `ingredients=malagkit,gata`                                                           |
| `/recipes/random`          | `date=YYYY-MM-DD` (Dessert of the Day; same date → same dessert)                      |
| `/regions`                 | Regions with provinces and recipe counts                                              |
| `/provinces/:slug/recipes` | `page, limit`                                                                         |
| `/categories`              | With recipe counts                                                                    |
| `/ingredients`             | `q` (glossary)                                                                        |
| `/ingredients/:slug`       | With substitutes and recipes that use it                                              |
| `/health`                  |                                                                                       |

## Deployment (Vercel)

One Vercel project serves both the site and the API: `client/dist` as static files, and every
`/api/*` request goes to one serverless function (`api/index.js`; `vercel.json` rewrites `/api/*` to it) that runs the same Express
app. `vercel.json` has the build settings.

1. **Load the recipes into Neon from your computer** (do this before the first deploy and after
   every seed change). Use Neon's _direct_ connection string in `server\.env`:

   ```powershell
   cd lasang-pinoy\server
   npm run seed
   ```

2. **Import the repo in Vercel** (Add New → Project → pick the GitHub repo). Keep the root
   directory as the repo root and the framework preset as "Other"; `vercel.json` sets the rest.
3. **Add environment variables** (Project → Settings → Environment Variables):

   | Name           | Value                                                             |
   | -------------- | ----------------------------------------------------------------- |
   | `DATABASE_URL` | Neon's **pooled** connection string (the host contains `-pooler`) |
   | `DB_POOL_MAX`  | `1`                                                               |
   | `CLIENT_URL`   | Your site URL, e.g. `https://lasang-pinoy.vercel.app`             |
   | `NODE_ENV`     | `production`                                                      |
   | `SITE_URL`     | Only if you use a custom domain, e.g. `https://lasangpinoy.ph`    |

4. **Deploy**, then check:
   - `https://<your-site>/api/v1/health` answers `{"data":{"status":"ok"}}`.
   - A recipe link such as `https://<your-site>/recipes/bibingka` shows the Bibingka title and
     description in [Facebook's Sharing Debugger](https://developers.facebook.com/tools/debug/).
