import { and, asc, desc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import type { RecipeCard } from '@lasang-pinoy/shared';
import type { AppDatabase } from '../db/client';
import { categories, provinces, recipes, regions } from '../db/schema';

export const totalMinutesSql = sql<number>`(${recipes.prepMinutes} + ${recipes.cookMinutes} + ${recipes.restMinutes})`;

export const isPublished = eq(recipes.status, 'published');

type CardRow = {
  r: typeof recipes.$inferSelect;
  p: typeof provinces.$inferSelect | null;
  rg: typeof regions.$inferSelect | null;
  c: typeof categories.$inferSelect;
};

export function toRecipeCard({ r, p, rg, c }: CardRow): RecipeCard {
  return {
    slug: r.slug,
    nameEn: r.nameEn,
    nameFil: r.nameFil,
    localName: r.localName,
    shortDescriptionEn: r.shortDescriptionEn,
    shortDescriptionFil: r.shortDescriptionFil,
    province:
      p && rg ? { slug: p.slug, name: p.name, region: { slug: rg.slug, name: rg.name } } : null,
    locality: r.locality,
    category: { slug: c.slug, nameEn: c.nameEn, nameFil: c.nameFil },
    prepMinutes: r.prepMinutes,
    cookMinutes: r.cookMinutes,
    restMinutes: r.restMinutes,
    totalMinutes: r.prepMinutes + r.cookMinutes + r.restMinutes,
    baseServings: r.baseServings,
    difficulty: r.difficulty,
    occasions: r.occasions,
    heroImageUrl: r.heroImageUrl,
    isTested: r.isTested,
    originVerified: r.originVerified,
    isFeatured: r.isFeatured,
  };
}

/** The joined row every recipe card is built from. */
export function cardQuery(db: AppDatabase) {
  return db
    .select({ r: recipes, p: provinces, rg: regions, c: categories })
    .from(recipes)
    .innerJoin(categories, eq(recipes.categoryId, categories.id))
    .leftJoin(provinces, eq(recipes.provinceId, provinces.id))
    .leftJoin(regions, eq(provinces.regionId, regions.id));
}

export async function countCards(db: AppDatabase, where: SQL | undefined): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(recipes)
    .innerJoin(categories, eq(recipes.categoryId, categories.id))
    .leftJoin(provinces, eq(recipes.provinceId, provinces.id))
    .leftJoin(regions, eq(provinces.regionId, regions.id))
    .where(where);
  return row?.n ?? 0;
}

export const defaultCardOrder = [desc(recipes.isFeatured), asc(recipes.nameEn)] as const;

export async function cardsByIds(db: AppDatabase, ids: number[]): Promise<Map<number, RecipeCard>> {
  if (ids.length === 0) return new Map();
  const rows = await cardQuery(db).where(and(isPublished, inArray(recipes.id, ids)));
  return new Map(rows.map((row) => [row.r.id, toRecipeCard(row)]));
}
