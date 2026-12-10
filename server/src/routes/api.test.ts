import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  apiErrorSchema,
  byIngredientResponseSchema,
  categoryListResponseSchema,
  ingredientDetailResponseSchema,
  ingredientListResponseSchema,
  randomRecipeResponseSchema,
  recipeDetailResponseSchema,
  recipeListResponseSchema,
  regionListResponseSchema,
} from '@lasang-pinoy/shared';
import { createTestApp, type TestContext } from '../test/testApp';

let ctx: TestContext;
const api = () => request(ctx.app);

beforeAll(async () => {
  ctx = await createTestApp();
});
afterAll(async () => {
  await ctx.handle.close();
});

function expectError(body: unknown, code: string) {
  const parsed = apiErrorSchema.parse(body);
  expect(parsed.error.code).toBe(code);
}

describe('GET /api/v1/health', () => {
  it('reports ok', async () => {
    const res = await api().get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { status: 'ok' } });
  });
});

describe('GET /api/v1/recipes', () => {
  it('returns published recipes only, paginated', async () => {
    const res = await api().get('/api/v1/recipes?limit=5');
    expect(res.status).toBe(200);
    const body = recipeListResponseSchema.parse(res.body);
    expect(body.data).toHaveLength(5);
    expect(body.meta).toMatchObject({ page: 1, limit: 5, total: 15, totalPages: 3 });
    expect(body.data.map((r) => r.slug)).not.toContain('inutak'); // a draft
  });

  it('pages through results without overlap', async () => {
    const first = recipeListResponseSchema.parse((await api().get('/api/v1/recipes?limit=5')).body);
    const second = recipeListResponseSchema.parse(
      (await api().get('/api/v1/recipes?limit=5&page=2')).body,
    );
    const firstSlugs = new Set(first.data.map((r) => r.slug));
    expect(second.data.some((r) => firstSlugs.has(r.slug))).toBe(false);
  });

  it('marks every seeded recipe as untested and unverified', async () => {
    const body = recipeListResponseSchema.parse((await api().get('/api/v1/recipes?limit=50')).body);
    expect(body.data.every((r) => !r.isTested && !r.originVerified)).toBe(true);
  });

  it('searches by name, case-insensitively', async () => {
    const body = recipeListResponseSchema.parse((await api().get('/api/v1/recipes?q=FLAN')).body);
    expect(body.data[0]?.slug).toBe('halo-halo'); // its description mentions leche flan
    expect(body.data.map((r) => r.slug)).toContain('leche-flan');
    expect(
      body.data.every((r) => `${r.nameEn} ${r.shortDescriptionEn}`.toLowerCase().includes('flan')),
    ).toBe(true);
  });

  it('treats % and _ in search as plain text', async () => {
    const body = recipeListResponseSchema.parse((await api().get('/api/v1/recipes?q=%25')).body);
    expect(body.data).toHaveLength(0);
  });

  it.each([
    ['category=kakanin', (r: { category: { slug: string } }) => r.category.slug === 'kakanin'],
    [
      'region=visayas',
      (r: { province: { region: { slug: string } } | null }) =>
        r.province?.region.slug === 'visayas',
    ],
    [
      'province=laguna',
      (r: { province: { slug: string } | null }) => r.province?.slug === 'laguna',
    ],
    ['difficulty=easy', (r: { difficulty: string }) => r.difficulty === 'easy'],
    ['occasion=pasko', (r: { occasions: string[] }) => r.occasions.includes('pasko')],
    ['featured=true', (r: { isFeatured: boolean }) => r.isFeatured],
    ['maxTime=60', (r: { totalMinutes: number }) => r.totalMinutes <= 60],
  ])('filters by %s', async (qs, predicate) => {
    const body = recipeListResponseSchema.parse(
      (await api().get(`/api/v1/recipes?limit=50&${qs}`)).body,
    );
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((r) => predicate(r as never))).toBe(true);
  });

  it('combines filters', async () => {
    const body = recipeListResponseSchema.parse(
      (await api().get('/api/v1/recipes?province=laguna&category=baked')).body,
    );
    expect(body.data.map((r) => r.slug)).toEqual(['buko-pie']);
  });

  it('rejects invalid filters with a validation error', async () => {
    const res = await api().get('/api/v1/recipes?difficulty=extreme&limit=999');
    expect(res.status).toBe(400);
    expectError(res.body, 'VALIDATION_ERROR');
  });
});

describe('GET /api/v1/recipes/:slug', () => {
  it('returns the full recipe with grouped ingredients, steps and help', async () => {
    const res = await api().get('/api/v1/recipes/leche-flan');
    expect(res.status).toBe(200);
    const { data } = recipeDetailResponseSchema.parse(res.body);
    expect(data.nameEn).toBe('Leche Flan');
    expect(data.ingredients[0]).toMatchObject({
      quantityBase: 200,
      baseUnit: 'g',
      groupLabelEn: 'For the caramel',
      ingredient: { slug: 'white-sugar', densityGPerMl: 0.837 },
    });
    expect(data.steps.map((s) => s.stepNumber)).toEqual([1, 2, 3, 4, 5]);
    expect(data.steps[3]?.timerSeconds).toBe(2400);
    expect(data.troubleshooting.length).toBeGreaterThan(0);
    expect(data.substitutes.some((s) => s.forIngredient.slug === 'evaporated-milk')).toBe(true);
  });

  it('includes province, region and locality', async () => {
    const { data } = recipeDetailResponseSchema.parse(
      (await api().get('/api/v1/recipes/piaya')).body,
    );
    expect(data.province).toMatchObject({ slug: 'negros-occidental', region: { slug: 'visayas' } });
    expect(data.locality).toBe('Bacolod City');
  });

  it('hides drafts', async () => {
    const res = await api().get('/api/v1/recipes/inutak');
    expect(res.status).toBe(404);
    expectError(res.body, 'NOT_FOUND');
  });

  it('returns 404 for an unknown recipe', async () => {
    const res = await api().get('/api/v1/recipes/pizza');
    expect(res.status).toBe(404);
    expectError(res.body, 'NOT_FOUND');
  });

  it('rejects a malformed slug', async () => {
    const res = await api().get('/api/v1/recipes/Not_A_Slug');
    expect(res.status).toBe(400);
    expectError(res.body, 'VALIDATION_ERROR');
  });
});

describe('GET /api/v1/recipes/random', () => {
  it('returns the same Dessert of the Day for the same date', async () => {
    const a = randomRecipeResponseSchema.parse(
      (await api().get('/api/v1/recipes/random?date=2026-12-25')).body,
    );
    const b = randomRecipeResponseSchema.parse(
      (await api().get('/api/v1/recipes/random?date=2026-12-25')).body,
    );
    expect(a.data.slug).toBe(b.data.slug);
  });

  it('varies across days', async () => {
    const slugs = new Set<string>();
    for (let day = 1; day <= 7; day++) {
      const res = await api().get(`/api/v1/recipes/random?date=2026-12-0${day}`);
      slugs.add(randomRecipeResponseSchema.parse(res.body).data.slug);
    }
    expect(slugs.size).toBeGreaterThan(1);
  });

  it('defaults to today and is cacheable', async () => {
    const res = await api().get('/api/v1/recipes/random');
    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toContain('max-age');
  });

  it('rejects a bad date', async () => {
    const res = await api().get('/api/v1/recipes/random?date=25-12-2026');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/v1/recipes/by-ingredient', () => {
  it('finds recipes by local ingredient names ("malagkit", "gata")', async () => {
    const res = await api().get('/api/v1/recipes/by-ingredient?ingredients=malagkit,gata');
    expect(res.status).toBe(200);
    const body = byIngredientResponseSchema.parse(res.body);
    expect(body.meta.ingredients).toEqual(['malagkit', 'gata']);
    const slugs = body.data.map((r) => r.slug);
    expect(slugs).toContain('suman-sa-antipolo');
    // Recipes that use both rank first.
    const first = body.data[0];
    expect(first?.matchedIngredients.map((m) => m.slug)).toEqual(
      expect.arrayContaining(['coconut-milk']),
    );
    expect(first?.matchedIngredients.length).toBeGreaterThanOrEqual(2);
  });

  it('returns an empty list when nothing matches', async () => {
    const body = byIngredientResponseSchema.parse(
      (await api().get('/api/v1/recipes/by-ingredient?ingredients=durian')).body,
    );
    expect(body.data).toEqual([]);
  });

  it('requires at least one ingredient', async () => {
    const res = await api().get('/api/v1/recipes/by-ingredient?ingredients=,');
    expect(res.status).toBe(400);
    expectError(res.body, 'VALIDATION_ERROR');
  });
});

describe('GET /api/v1/regions', () => {
  it('lists the three island groups with provinces and published counts', async () => {
    const { data } = regionListResponseSchema.parse((await api().get('/api/v1/regions')).body);
    expect(data.map((r) => r.slug)).toEqual(['luzon', 'visayas', 'mindanao']);
    const luzon = data.find((r) => r.slug === 'luzon');
    expect(luzon?.provinces.find((p) => p.slug === 'laguna')?.recipeCount).toBe(2);
    // Puto Calasiao is a draft, so Pangasinan has none published.
    expect(luzon?.provinces.find((p) => p.slug === 'pangasinan')?.recipeCount).toBe(0);
    expect(luzon?.recipeCount).toBe(luzon?.provinces.reduce((sum, p) => sum + p.recipeCount, 0));
  });
});

describe('GET /api/v1/provinces/:slug/recipes', () => {
  it('lists recipes from one province', async () => {
    const res = await api().get('/api/v1/provinces/laguna/recipes');
    const body = recipeListResponseSchema.parse(res.body);
    expect(body.data.map((r) => r.slug).sort()).toEqual(['buko-pie', 'espasol']);
  });

  it('returns 404 for an unknown province', async () => {
    const res = await api().get('/api/v1/provinces/atlantis/recipes');
    expect(res.status).toBe(404);
    expectError(res.body, 'NOT_FOUND');
  });
});

describe('GET /api/v1/categories', () => {
  it('lists categories with recipe counts', async () => {
    const { data } = categoryListResponseSchema.parse((await api().get('/api/v1/categories')).body);
    expect(data.map((c) => c.slug)).toEqual([
      'kakanin',
      'frozen',
      'baked',
      'minatamis',
      'steamed',
      'fried',
    ]);
    expect(data.reduce((sum, c) => sum + c.recipeCount, 0)).toBe(15);
  });
});

describe('GET /api/v1/ingredients', () => {
  it('lists the glossary alphabetically', async () => {
    const { data } = ingredientListResponseSchema.parse(
      (await api().get('/api/v1/ingredients')).body,
    );
    expect(data.length).toBeGreaterThan(20);
    const names = data.map((i) => i.nameEn);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it('filters by name in English or Filipino', async () => {
    const { data } = ingredientListResponseSchema.parse(
      (await api().get('/api/v1/ingredients?q=gata')).body,
    );
    expect(data.map((i) => i.slug)).toContain('coconut-milk');
  });
});

describe('GET /api/v1/ingredients/:slug', () => {
  it('returns where to buy, substitutes and recipes that use it', async () => {
    const res = await api().get('/api/v1/ingredients/pili-nuts');
    const { data } = ingredientDetailResponseSchema.parse(res.body);
    expect(data.whereToBuyAbroad).toBeTruthy();
    expect(data.substitutes[0]?.substitute?.slug).toBe('cashew-nuts');
    expect(data.recipes.map((r) => r.slug)).toEqual(['pili-tart']);
  });

  it('returns 404 for an unknown ingredient', async () => {
    const res = await api().get('/api/v1/ingredients/unobtainium');
    expect(res.status).toBe(404);
    expectError(res.body, 'NOT_FOUND');
  });
});

describe('cross-cutting', () => {
  it('returns the standard error shape for unknown routes', async () => {
    const res = await api().get('/api/v1/nope');
    expect(res.status).toBe(404);
    expectError(res.body, 'NOT_FOUND');
  });

  it('only allows the client origin through CORS', async () => {
    const ok = await api().get('/api/v1/health').set('Origin', 'http://localhost:5173');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const blocked = await api().get('/api/v1/health').set('Origin', 'https://evil.example');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sets security headers', async () => {
    const res = await api().get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('rate limiting', () => {
  it('answers 429 with the standard error shape', async () => {
    const limited = await createTestApp({ RATE_LIMIT_MAX: 2 });
    try {
      await request(limited.app).get('/api/v1/health');
      await request(limited.app).get('/api/v1/health');
      const res = await request(limited.app).get('/api/v1/health');
      expect(res.status).toBe(429);
      expectError(res.body, 'RATE_LIMITED');
    } finally {
      await limited.handle.close();
    }
  });
});
