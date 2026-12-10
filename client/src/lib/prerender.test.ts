import { describe, expect, it } from 'vitest';
import { injectMeta, recipePageMeta, resolveSiteUrl, sitemap, type SeedRecipe } from './prerender';

const html = `<!doctype html>
<html lang="en">
  <head>
    <title>Lasang Pinoy — Panghimagas</title>
    <meta
      name="description"
      content="Generic description"
    />
  </head>
  <body><div id="root"></div></body>
</html>`;

const recipe: SeedRecipe = {
  slug: 'leche-flan',
  nameEn: 'Leche Flan',
  localName: null,
  category: 'steamed',
  occasions: ['pasko'],
  shortDescriptionEn: 'Silky "custard" <under> caramel & more.',
  prepMinutes: 15,
  cookMinutes: 45,
  restMinutes: 120,
  baseServings: 8,
  ingredients: [
    { ingredient: 'white-sugar', qty: 200, unit: 'g' },
    { ingredient: 'egg-yolk', qty: 10, unit: 'piece' },
    { ingredient: 'salt', qty: null, unit: 'g' },
  ],
  steps: [{ en: 'Melt the sugar.' }, { en: 'Steam.' }],
};
const lookups = {
  ingredients: new Map([
    ['white-sugar', { slug: 'white-sugar', nameEn: 'White sugar', densityGPerMl: 0.85 }],
    ['egg-yolk', { slug: 'egg-yolk', nameEn: 'Egg yolk', densityGPerMl: null }],
    ['salt', { slug: 'salt', nameEn: 'Salt', densityGPerMl: null }],
  ]),
  categories: new Map([['steamed', { slug: 'steamed', nameEn: 'Steamed' }]]),
};

describe('recipePageMeta', () => {
  it('builds absolute URLs and schema.org Recipe data from seed JSON', () => {
    const meta = recipePageMeta(recipe, lookups, 'https://lasang.example');
    expect(meta.url).toBe('https://lasang.example/recipes/leche-flan');
    expect(meta.image).toBe('https://lasang.example/og-image.png');
    const ld = JSON.parse(meta.jsonLd ?? '{}') as Record<string, unknown>;
    expect(ld).toMatchObject({
      '@type': 'Recipe',
      name: 'Leche Flan',
      recipeCategory: 'Steamed',
      totalTime: 'PT180M',
      recipeYield: '8 servings',
      recipeIngredient: ['200 g White sugar', '10 Egg yolk', 'Salt, to taste'],
    });
    expect(meta.jsonLd).not.toContain('<');
  });

  it('fails loudly on an unknown ingredient', () => {
    const bad = { ...recipe, ingredients: [{ ingredient: 'unicorn', qty: 1, unit: 'g' as const }] };
    expect(() => recipePageMeta(bad, lookups, '')).toThrow(/unicorn/);
  });
});

describe('injectMeta', () => {
  it('preloads the hero photo with the same srcset and sizes as the page', () => {
    const out = injectMeta(html, {
      ...recipePageMeta(recipe, lookups, ''),
      preloadImage: { src: '/photos/a-1280.webp', srcSmall: '/photos/a-640.webp', sizes: '100vw' },
    });
    expect(out).toContain(
      '<link data-prerender rel="preload" as="image" href="/photos/a-1280.webp" imagesrcset="/photos/a-640.webp 640w, /photos/a-1280.webp 1280w" imagesizes="100vw" fetchpriority="high" />',
    );
  });

  it('replaces title and description and adds escaped preview tags', () => {
    const out = injectMeta(html, recipePageMeta(recipe, lookups, 'https://lasang.example'));
    expect(out).toContain('<title>Leche Flan · Lasang Pinoy</title>');
    expect(out).not.toContain('Generic description');
    expect(out).toContain('content="Silky &quot;custard&quot; &lt;under&gt; caramel &amp; more."');
    expect(out).toContain(
      '<meta data-prerender property="og:url" content="https://lasang.example/recipes/leche-flan" />',
    );
    expect(out).toContain('<script data-prerender type="application/ld+json">');
    expect(out.indexOf('og:title')).toBeLessThan(out.indexOf('</head>'));
  });

  it('refuses an index.html it cannot update', () => {
    expect(() =>
      injectMeta('<html></html>', { title: 'x', description: 'y', url: '/', image: '/' }),
    ).toThrow();
  });
});

describe('sitemap and site URL', () => {
  it('lists absolute page URLs', () => {
    expect(sitemap('https://a.b', ['/', '/recipes/x'])).toContain(
      '<url><loc>https://a.b/recipes/x</loc></url>',
    );
  });
  it('prefers SITE_URL, then the Vercel production domain', () => {
    expect(resolveSiteUrl({ SITE_URL: 'https://x.ph/' })).toBe('https://x.ph');
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'lp.vercel.app' })).toBe(
      'https://lp.vercel.app',
    );
    expect(resolveSiteUrl({})).toBe('');
  });
});
