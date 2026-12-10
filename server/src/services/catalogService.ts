import { and, asc, count, eq, ilike, or, type SQL } from 'drizzle-orm';
import type { Category, Ingredient, IngredientDetail, Region } from '@lasang-pinoy/shared';
import type { AppDatabase } from '../db/client';
import {
  categories,
  ingredients,
  provinces,
  recipeIngredients,
  recipes,
  regions,
} from '../db/schema';
import { likePattern } from '../utils/like';
import { cardsByIds } from './recipeCards';
import { substitutesFor } from './recipeService';

/** Join condition that only counts published recipes. */
const publishedJoin = (on: SQL): SQL | undefined => and(on, eq(recipes.status, 'published'));

export async function listRegions(db: AppDatabase): Promise<Region[]> {
  const [regionRows, provinceRows] = await Promise.all([
    db.select().from(regions).orderBy(asc(regions.id)),
    db
      .select({
        regionId: provinces.regionId,
        slug: provinces.slug,
        name: provinces.name,
        recipeCount: count(recipes.id),
      })
      .from(provinces)
      .leftJoin(recipes, publishedJoin(eq(recipes.provinceId, provinces.id)))
      .groupBy(provinces.id)
      .orderBy(asc(provinces.name)),
  ]);

  return regionRows.map((region) => {
    const own = provinceRows.filter((p) => p.regionId === region.id);
    return {
      slug: region.slug,
      name: region.name,
      recipeCount: own.reduce((sum, p) => sum + p.recipeCount, 0),
      provinces: own.map(({ slug, name, recipeCount }) => ({ slug, name, recipeCount })),
    };
  });
}

export async function provinceExists(db: AppDatabase, slug: string): Promise<boolean> {
  const [row] = await db
    .select({ id: provinces.id })
    .from(provinces)
    .where(eq(provinces.slug, slug))
    .limit(1);
  return row !== undefined;
}

export async function listCategories(db: AppDatabase): Promise<Category[]> {
  const rows = await db
    .select({
      slug: categories.slug,
      nameEn: categories.nameEn,
      nameFil: categories.nameFil,
      recipeCount: count(recipes.id),
    })
    .from(categories)
    .leftJoin(recipes, publishedJoin(eq(recipes.categoryId, categories.id)))
    .groupBy(categories.id)
    .orderBy(asc(categories.id));
  return rows;
}

function toIngredient(i: typeof ingredients.$inferSelect): Ingredient {
  return {
    slug: i.slug,
    nameEn: i.nameEn,
    nameFil: i.nameFil,
    localName: i.localName,
    densityGPerMl: i.densityGPerMl,
    descriptionEn: i.descriptionEn,
    descriptionFil: i.descriptionFil,
    whereToBuyPh: i.whereToBuyPh,
    whereToBuyPhFil: i.whereToBuyPhFil,
    whereToBuyAbroad: i.whereToBuyAbroad,
    whereToBuyAbroadFil: i.whereToBuyAbroadFil,
  };
}

export async function listIngredients(db: AppDatabase, q?: string): Promise<Ingredient[]> {
  const where = q
    ? or(
        ilike(ingredients.nameEn, likePattern(q)),
        ilike(ingredients.nameFil, likePattern(q)),
        ilike(ingredients.localName, likePattern(q)),
      )
    : undefined;
  const rows = await db.select().from(ingredients).where(where).orderBy(asc(ingredients.nameEn));
  return rows.map(toIngredient);
}

export async function getIngredient(
  db: AppDatabase,
  slug: string,
): Promise<IngredientDetail | null> {
  const [row] = await db.select().from(ingredients).where(eq(ingredients.slug, slug)).limit(1);
  if (!row) return null;

  const uses = await db
    .selectDistinct({ recipeId: recipeIngredients.recipeId })
    .from(recipeIngredients)
    .where(eq(recipeIngredients.ingredientId, row.id));
  const cards = await cardsByIds(
    db,
    uses.map((u) => u.recipeId),
  );

  return {
    ...toIngredient(row),
    substitutes: await substitutesFor(db, [row.id]),
    recipes: [...cards.values()].sort((a, b) => a.nameEn.localeCompare(b.nameEn)),
  };
}
