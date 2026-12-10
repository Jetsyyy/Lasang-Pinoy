import type { BaseUnit } from '@lasang-pinoy/shared';
import { recipeJsonLd, serializeJsonLd, type JsonLdRecipe } from './jsonLd';

/**
 * Build-time link previews. The site is a SPA, so social scrapers (which don't run
 * JavaScript) would only see the generic index.html. For each published recipe we
 * write recipes/<slug>/index.html with its own title, description, Open Graph tags
 * and schema.org JSON-LD. The app removes these tags on start and manages <head> itself.
 */

/** The parts of server/seed JSON this needs. */
export interface SeedRecipe {
  slug: string;
  nameEn: string;
  localName: string | null;
  status?: 'published' | 'draft';
  category: string;
  occasions: string[];
  shortDescriptionEn: string;
  prepMinutes: number;
  cookMinutes: number;
  restMinutes: number;
  baseServings: number;
  ingredients: { ingredient: string; qty: number | null; unit: BaseUnit }[];
  steps: { en: string }[];
}
export interface SeedIngredient {
  slug: string;
  nameEn: string;
  densityGPerMl: number | null;
}
export interface SeedCategory {
  slug: string;
  nameEn: string;
}

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute URL, or a path when no site URL is configured. */
  url: string;
  image: string;
  jsonLd?: string;
  /** The page's hero photo, preloaded so it doesn't wait for the app's JS and API call. */
  preloadImage?: { src: string; srcSmall: string; sizes: string };
}

export function toJsonLdRecipe(
  recipe: SeedRecipe,
  ingredients: ReadonlyMap<string, SeedIngredient>,
  categories: ReadonlyMap<string, SeedCategory>,
): JsonLdRecipe {
  return {
    nameEn: recipe.nameEn,
    localName: recipe.localName,
    shortDescriptionEn: recipe.shortDescriptionEn,
    occasions: recipe.occasions as JsonLdRecipe['occasions'], // seed is validated by the server's seed schema
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    totalMinutes: recipe.prepMinutes + recipe.cookMinutes + recipe.restMinutes,
    baseServings: recipe.baseServings,
    category: { nameEn: categories.get(recipe.category)?.nameEn ?? recipe.category },
    ingredients: recipe.ingredients.map((item) => {
      const ing = ingredients.get(item.ingredient);
      if (!ing) throw new Error(`${recipe.slug}: unknown ingredient "${item.ingredient}"`);
      return {
        quantityBase: item.qty,
        baseUnit: item.unit,
        ingredient: { nameEn: ing.nameEn, densityGPerMl: ing.densityGPerMl },
      };
    }),
    steps: recipe.steps.map((s, i) => ({ stepNumber: i + 1, instructionEn: s.en })),
  };
}

export function recipePageMeta(
  recipe: SeedRecipe,
  lookups: {
    ingredients: ReadonlyMap<string, SeedIngredient>;
    categories: ReadonlyMap<string, SeedCategory>;
  },
  siteUrl: string,
): PageMeta {
  const url = `${siteUrl}/recipes/${recipe.slug}`;
  const image = `${siteUrl}/og-image.png`;
  return {
    title: `${recipe.nameEn} · Lasang Pinoy`,
    description: recipe.shortDescriptionEn,
    url,
    image,
    jsonLd: serializeJsonLd(
      recipeJsonLd(toJsonLdRecipe(recipe, lookups.ingredients, lookups.categories), {
        url,
        image,
      }),
    ),
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replaces the built index.html's title and description and adds the preview tags. */
export function injectMeta(html: string, meta: PageMeta): string {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const tags = [
    `<link data-prerender rel="canonical" href="${escapeHtml(meta.url)}" />`,
    `<meta data-prerender property="og:site_name" content="Lasang Pinoy" />`,
    `<meta data-prerender property="og:type" content="article" />`,
    `<meta data-prerender property="og:title" content="${title}" />`,
    `<meta data-prerender property="og:description" content="${description}" />`,
    `<meta data-prerender property="og:url" content="${escapeHtml(meta.url)}" />`,
    `<meta data-prerender property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta data-prerender name="twitter:card" content="summary_large_image" />`,
    meta.preloadImage
      ? `<link data-prerender rel="preload" as="image" href="${escapeHtml(meta.preloadImage.src)}" imagesrcset="${escapeHtml(`${meta.preloadImage.srcSmall} 640w, ${meta.preloadImage.src} 1280w`)}" imagesizes="${escapeHtml(meta.preloadImage.sizes)}" fetchpriority="high" />`
      : '',
    meta.jsonLd ? `<script data-prerender type="application/ld+json">${meta.jsonLd}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  const withTitle = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  const withDescription = withTitle.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${description}" />`,
  );
  if (withDescription === html || !withDescription.includes('</head>')) {
    throw new Error('index.html has no <title>, description or </head> to replace');
  }
  return withDescription.replace('</head>', `    ${tags}\n  </head>`);
}

/** sitemap.xml for the pages search engines should know about. */
export function sitemap(siteUrl: string, paths: readonly string[]): string {
  const urls = paths.map((p) => `  <url><loc>${escapeHtml(`${siteUrl}${p}`)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/** SITE_URL, else Vercel's production domain, else none (relative URLs). */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const explicit = env.SITE_URL ?? env.VITE_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return '';
}
