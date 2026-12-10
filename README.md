# Lasang Pinoy

**Panghimagas na Pinagmamalaki ng Bawat Probinsya**

A bilingual (English + Filipino) recipe site for the Philippines' provincial desserts: exact,
step-by-step recipes with the story of where each one comes from. Made for cooks in the
Philippines and abroad, including people who don't know the ingredients or measures.

![Home page](docs/screenshots/home.png)

## Features (Phase 1)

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

| Recipe (mobile)                                         | Recipe (desktop)                                          | Recipes list                                 |
| ------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------- |
| ![Recipe on mobile](docs/screenshots/recipe-mobile.png) | ![Recipe on desktop](docs/screenshots/recipe-desktop.png) | ![Recipe list](docs/screenshots/recipes.png) |

## Tech stack

| Part     | Tools                                                                                   |
| -------- | --------------------------------------------------------------------------------------- |
| Client   | React 19, Vite, TypeScript, Tailwind CSS 4, React Router, TanStack Query, react-i18next |
| Server   | Node.js, Express 5, TypeScript, Zod, helmet, express-rate-limit                         |
| Database | PostgreSQL on Neon, Drizzle ORM + migrations (PGlite for local tries and tests)         |
| Shared   | Zod schemas and types used by both client and server (`shared/`)                        |
| Tests    | Vitest, Supertest, Testing Library, Playwright                                          |

```
lasang-pinoy/
├── client/   React app (pages, components, lib/units.ts, i18n)
├── server/   Express API (routes → controllers → services → Drizzle)
│   └── seed/ Recipes as JSON: the source of truth for content
├── shared/   Zod schemas + types
└── docs/     Screenshots
```

## Run it locally (Windows PowerShell)

You need **Node.js 20.11 or newer** (`node -v`).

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
| `PGLITE_DATA_DIR`      | (empty)                 | Folder to keep PGlite data; empty = in-memory        |
| `RATE_LIMIT_WINDOW_MS` | `900000`                | Rate-limit window (15 min)                           |
| `RATE_LIMIT_MAX`       | `300`                   | Requests per window per IP                           |

**client/.env.local** (optional, template: `client/.env.example`)

| Name            | What it does                                         |
| --------------- | ---------------------------------------------------- |
| `VITE_API_URL`  | API base URL when it isn't served from the same site |
| `VITE_SITE_URL` | Public site URL for canonical and Open Graph links   |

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

The first time you run E2E tests on your computer, install the browser:

```powershell
cd lasang-pinoy\client
npx playwright install chromium
npm run test:e2e
```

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

## Deployment

The client deploys to **Vercel**. Where the API runs (Vercel serverless functions or Render)
is still to be decided; see the Phase 1 notes.
