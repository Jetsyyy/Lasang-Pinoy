import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sql } from 'drizzle-orm';
import type { AppDatabase } from './client';
import {
  categories,
  ingredients,
  provinces,
  recipeIngredients,
  recipes,
  regions,
  steps,
  substitutes,
  troubleshooting,
} from './schema';
import {
  categoriesSeedSchema,
  ingredientsSeedSchema,
  recipeSeedSchema,
  regionsSeedSchema,
  type RecipeSeed,
} from './seedSchema';

/** server/seed, found relative to this file whether it runs from src/db/ or a dist/ bundle. */
function findSeedDir(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = ['../../seed', '../seed', '../../../seed'].map((p) => path.resolve(here, p));
  return (
    candidates.find((dir) => existsSync(path.join(dir, 'regions.json'))) ??
    path.resolve(here, '../../seed')
  );
}
export const defaultSeedDir = findSeedDir();

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, 'utf8')) as unknown;
}

export async function loadSeed(dir = defaultSeedDir) {
  const recipeDir = path.join(dir, 'recipes');
  const recipeFiles = (await readdir(recipeDir)).filter((f) => f.endsWith('.json')).sort();
  const recipeList: RecipeSeed[] = [];
  for (const file of recipeFiles) {
    const parsed = recipeSeedSchema.safeParse(await readJson(path.join(recipeDir, file)));
    if (!parsed.success) {
      throw new Error(`seed/recipes/${file} is invalid:\n${parsed.error.message}`);
    }
    recipeList.push(parsed.data);
  }
  return {
    regions: regionsSeedSchema.parse(await readJson(path.join(dir, 'regions.json'))),
    categories: categoriesSeedSchema.parse(await readJson(path.join(dir, 'categories.json'))),
    ingredients: ingredientsSeedSchema.parse(await readJson(path.join(dir, 'ingredients.json'))),
    recipes: recipeList,
  };
}
export type SeedData = Awaited<ReturnType<typeof loadSeed>>;

function lookup(map: Map<string, number>, slug: string, what: string, where: string): number {
  const id = map.get(slug);
  if (id === undefined) throw new Error(`${where}: unknown ${what} "${slug}"`);
  return id;
}

export async function isDatabaseEmpty(db: AppDatabase): Promise<boolean> {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(recipes);
  return (row?.n ?? 0) === 0;
}

/** Removes all content. The seed JSON is the source of truth for Phase 1 content. */
export async function clearDatabase(db: AppDatabase): Promise<void> {
  await db.execute(
    sql`TRUNCATE troubleshooting, steps, recipe_ingredients, substitutes, recipes, ingredients, categories, provinces, regions RESTART IDENTITY CASCADE`,
  );
}

export async function seedDatabase(db: AppDatabase, data?: SeedData) {
  const seed = data ?? (await loadSeed());

  return db.transaction(async (tx) => {
    const regionIds = new Map<string, number>();
    const provinceIds = new Map<string, number>();
    for (const r of seed.regions) {
      const [row] = await tx
        .insert(regions)
        .values({ slug: r.slug, name: r.name })
        .returning({ id: regions.id });
      if (!row) throw new Error(`Could not insert region ${r.slug}`);
      regionIds.set(r.slug, row.id);
      if (r.provinces.length) {
        const rows = await tx
          .insert(provinces)
          .values(r.provinces.map((p) => ({ ...p, regionId: row.id })))
          .returning({ id: provinces.id, slug: provinces.slug });
        rows.forEach((p) => provinceIds.set(p.slug, p.id));
      }
    }

    const categoryRows = await tx
      .insert(categories)
      .values(seed.categories)
      .returning({ id: categories.id, slug: categories.slug });
    const categoryIds = new Map(categoryRows.map((c) => [c.slug, c.id]));

    const ingredientRows = await tx
      .insert(ingredients)
      .values(seed.ingredients.map(({ substitutes: _s, todo: _t, ...i }) => i))
      .returning({ id: ingredients.id, slug: ingredients.slug });
    const ingredientIds = new Map(ingredientRows.map((i) => [i.slug, i.id]));

    const substituteValues = seed.ingredients.flatMap((i) =>
      i.substitutes.map((s) => ({
        ingredientId: lookup(ingredientIds, i.slug, 'ingredient', 'ingredients.json'),
        substituteIngredientId: s.ingredient
          ? lookup(ingredientIds, s.ingredient, 'ingredient', `substitute for ${i.slug}`)
          : null,
        substituteText: s.text ?? null,
        substituteTextFil: s.textFil ?? null,
        ratio: s.ratio ?? null,
        tasteImpactNote: s.tasteImpact ?? null,
        tasteImpactNoteFil: s.tasteImpactFil ?? null,
      })),
    );
    if (substituteValues.length) await tx.insert(substitutes).values(substituteValues);

    for (const r of seed.recipes) {
      const where = `seed/recipes/${r.slug}.json`;
      const [row] = await tx
        .insert(recipes)
        .values({
          slug: r.slug,
          nameEn: r.nameEn,
          nameFil: r.nameFil,
          localName: r.localName,
          provinceId: r.province ? lookup(provinceIds, r.province, 'province', where) : null,
          locality: r.locality,
          categoryId: lookup(categoryIds, r.category, 'category', where),
          shortDescriptionEn: r.shortDescriptionEn,
          shortDescriptionFil: r.shortDescriptionFil,
          originStoryEn: r.originStoryEn,
          originStoryFil: r.originStoryFil,
          prepMinutes: r.prepMinutes,
          cookMinutes: r.cookMinutes,
          restMinutes: r.restMinutes,
          baseServings: r.baseServings,
          difficulty: r.difficulty,
          occasions: r.occasions,
          heroImageUrl: null,
          isTested: r.isTested,
          originVerified: r.originVerified,
          isFeatured: r.isFeatured,
          status: r.status,
        })
        .returning({ id: recipes.id });
      if (!row) throw new Error(`Could not insert ${where}`);

      await tx.insert(recipeIngredients).values(
        r.ingredients.map((i, index) => ({
          recipeId: row.id,
          ingredientId: lookup(ingredientIds, i.ingredient, 'ingredient', where),
          quantityBase: i.qty,
          baseUnit: i.unit,
          displayHint: i.hint,
          groupLabelEn: i.group,
          groupLabelFil: i.groupFil,
          note: i.note,
          noteFil: i.noteFil,
          sortOrder: index,
        })),
      );
      await tx.insert(steps).values(
        r.steps.map((s, index) => ({
          recipeId: row.id,
          stepNumber: index + 1,
          instructionEn: s.en,
          instructionFil: s.fil,
          timerSeconds: s.timerSeconds,
          tipEn: s.tip,
          tipFil: s.tipFil,
        })),
      );
      if (r.troubleshooting.length) {
        await tx.insert(troubleshooting).values(
          r.troubleshooting.map((t) => ({
            recipeId: row.id,
            problemEn: t.problem,
            problemFil: t.problemFil,
            causeEn: t.cause,
            causeFil: t.causeFil,
            fixEn: t.fix,
            fixFil: t.fixFil,
          })),
        );
      }
    }

    return {
      regions: regionIds.size,
      provinces: provinceIds.size,
      categories: categoryIds.size,
      ingredients: ingredientIds.size,
      recipes: seed.recipes.length,
    };
  });
}
