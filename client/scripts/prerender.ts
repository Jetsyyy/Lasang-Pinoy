/**
 * Runs after `vite build`: writes dist/recipes/<slug>/index.html with per-recipe
 * link-preview tags and JSON-LD, plus dist/sitemap.xml when the site URL is known.
 * Content comes from server/seed (the source of truth), so no database is needed.
 *
 *   SITE_URL=https://example.com tsx scripts/prerender.ts
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  injectMeta,
  recipePageMeta,
  resolveSiteUrl,
  sitemap,
  type SeedCategory,
  type SeedIngredient,
  type SeedRecipe,
} from '../src/lib/prerender';
import { photoFor } from '../src/features/photos/photos';
import { RECIPE_HERO_SIZES } from '../src/lib/photoSizes';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../dist');
const seed = path.resolve(here, '../../server/seed');

const readJson = async <T>(file: string): Promise<T> =>
  JSON.parse(await readFile(file, 'utf8')) as T;

const siteUrl = resolveSiteUrl(process.env);
if (!siteUrl) {
  console.warn(
    'prerender: SITE_URL is not set, so preview URLs are relative and no sitemap is written.',
  );
}

const ingredients = new Map(
  (await readJson<SeedIngredient[]>(path.join(seed, 'ingredients.json'))).map((i) => [i.slug, i]),
);
const categories = new Map(
  (await readJson<SeedCategory[]>(path.join(seed, 'categories.json'))).map((c) => [c.slug, c]),
);
const files = (await readdir(path.join(seed, 'recipes'))).filter((f) => f.endsWith('.json'));
const recipes = (
  await Promise.all(files.map((f) => readJson<SeedRecipe>(path.join(seed, 'recipes', f))))
)
  .filter((r) => (r.status ?? 'published') === 'published')
  .sort((a, b) => a.slug.localeCompare(b.slug));

const indexHtml = await readFile(path.join(dist, 'index.html'), 'utf8');
// Vercel serves 404.html for a missing file (e.g. a draft's /recipes/<slug>); the app then
// shows its own friendly 404 page.
await writeFile(path.join(dist, '404.html'), indexHtml);
for (const recipe of recipes) {
  const dir = path.join(dist, 'recipes', recipe.slug);
  await mkdir(dir, { recursive: true });
  const meta = recipePageMeta(recipe, { ingredients, categories }, siteUrl);
  const photo = photoFor(recipe.slug);
  if (photo)
    meta.preloadImage = { src: photo.src, srcSmall: photo.srcSmall, sizes: RECIPE_HERO_SIZES };
  await writeFile(path.join(dir, 'index.html'), injectMeta(indexHtml, meta));
}

if (siteUrl) {
  const paths = [
    '/',
    '/recipes',
    '/map',
    '/ingredients',
    '/search/ingredients',
    ...recipes.map((r) => `/recipes/${r.slug}`),
    ...[...ingredients.keys()].map((slug) => `/ingredients/${slug}`),
  ];
  await writeFile(path.join(dist, 'sitemap.xml'), sitemap(siteUrl, paths));
}

console.log(`prerender: wrote ${recipes.length} recipe pages${siteUrl ? ' and sitemap.xml' : ''}.`);
