import { and, asc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type {
  ByIngredientResult,
  RecipeCard,
  RecipeDetail,
  RecipeListQuery,
  RecipeListResponse,
  Substitute,
} from '@lasang-pinoy/shared';
import type { AppDatabase } from '../db/client';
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
} from '../db/schema';
import { likePattern } from '../utils/like';
import { offsetFor, paginationMeta } from '../utils/pagination';
import {
  cardQuery,
  cardsByIds,
  countCards,
  defaultCardOrder,
  isPublished,
  toRecipeCard,
  totalMinutesSql,
} from './recipeCards';

export function recipeFilters(q: Omit<RecipeListQuery, 'page' | 'limit'>): SQL | undefined {
  const conditions: (SQL | undefined)[] = [isPublished];
  if (q.q) {
    const p = likePattern(q.q);
    conditions.push(
      or(
        ilike(recipes.nameEn, p),
        ilike(recipes.nameFil, p),
        ilike(recipes.localName, p),
        ilike(recipes.shortDescriptionEn, p),
        ilike(provinces.name, p),
      ),
    );
  }
  if (q.category) conditions.push(eq(categories.slug, q.category));
  if (q.region) conditions.push(eq(regions.slug, q.region));
  if (q.province) conditions.push(eq(provinces.slug, q.province));
  if (q.difficulty) conditions.push(eq(recipes.difficulty, q.difficulty));
  if (q.maxTime) conditions.push(sql`${totalMinutesSql} <= ${q.maxTime}`);
  if (q.featured !== undefined) conditions.push(eq(recipes.isFeatured, q.featured));
  if (q.occasion) conditions.push(sql`${q.occasion}::occasion = ANY(${recipes.occasions})`);
  return and(...conditions);
}

export async function listRecipes(
  db: AppDatabase,
  query: RecipeListQuery,
): Promise<RecipeListResponse> {
  const where = recipeFilters(query);
  const [rows, total] = await Promise.all([
    cardQuery(db)
      .where(where)
      .orderBy(...defaultCardOrder)
      .limit(query.limit)
      .offset(offsetFor(query.page, query.limit)),
    countCards(db, where),
  ]);
  return { data: rows.map(toRecipeCard), meta: paginationMeta(query.page, query.limit, total) };
}

export async function getRecipeBySlug(db: AppDatabase, slug: string): Promise<RecipeDetail | null> {
  const [row] = await cardQuery(db)
    .where(and(isPublished, eq(recipes.slug, slug)))
    .limit(1);
  if (!row) return null;
  const recipeId = row.r.id;

  const [ingredientRows, stepRows, troubleRows] = await Promise.all([
    db
      .select({ ri: recipeIngredients, i: ingredients })
      .from(recipeIngredients)
      .innerJoin(ingredients, eq(recipeIngredients.ingredientId, ingredients.id))
      .where(eq(recipeIngredients.recipeId, recipeId))
      .orderBy(asc(recipeIngredients.sortOrder), asc(recipeIngredients.id)),
    db.select().from(steps).where(eq(steps.recipeId, recipeId)).orderBy(asc(steps.stepNumber)),
    db
      .select()
      .from(troubleshooting)
      .where(eq(troubleshooting.recipeId, recipeId))
      .orderBy(asc(troubleshooting.id)),
  ]);

  const ingredientIds = [...new Set(ingredientRows.map(({ i }) => i.id))];

  return {
    ...toRecipeCard(row),
    originStoryEn: row.r.originStoryEn,
    originStoryFil: row.r.originStoryFil,
    ingredients: ingredientRows.map(({ ri, i }) => ({
      id: ri.id,
      quantityBase: ri.quantityBase,
      baseUnit: ri.baseUnit,
      displayHint: ri.displayHint,
      groupLabelEn: ri.groupLabelEn,
      groupLabelFil: ri.groupLabelFil,
      note: ri.note,
      noteFil: ri.noteFil,
      sortOrder: ri.sortOrder,
      ingredient: {
        slug: i.slug,
        nameEn: i.nameEn,
        nameFil: i.nameFil,
        localName: i.localName,
        densityGPerMl: i.densityGPerMl,
      },
    })),
    steps: stepRows.map((s) => ({
      stepNumber: s.stepNumber,
      instructionEn: s.instructionEn,
      instructionFil: s.instructionFil,
      timerSeconds: s.timerSeconds,
      imageUrl: s.imageUrl,
      tipEn: s.tipEn,
      tipFil: s.tipFil,
    })),
    substitutes: await substitutesFor(db, ingredientIds),
    troubleshooting: troubleRows.map((t) => ({
      id: t.id,
      problemEn: t.problemEn,
      problemFil: t.problemFil,
      causeEn: t.causeEn,
      causeFil: t.causeFil,
      fixEn: t.fixEn,
      fixFil: t.fixFil,
    })),
  };
}

export async function substitutesFor(
  db: AppDatabase,
  ingredientIds: number[],
): Promise<Substitute[]> {
  if (ingredientIds.length === 0) return [];
  const forIng = alias(ingredients, 'for_ingredient');
  const subIng = alias(ingredients, 'sub_ingredient');
  const rows = await db
    .select({ s: substitutes, f: forIng, sub: subIng })
    .from(substitutes)
    .innerJoin(forIng, eq(substitutes.ingredientId, forIng.id))
    .leftJoin(subIng, eq(substitutes.substituteIngredientId, subIng.id))
    .where(inArray(substitutes.ingredientId, ingredientIds))
    .orderBy(asc(forIng.nameEn), asc(substitutes.id));
  return rows.map(({ s, f, sub }) => ({
    id: s.id,
    forIngredient: { slug: f.slug, nameEn: f.nameEn, nameFil: f.nameFil },
    substitute: sub ? { slug: sub.slug, nameEn: sub.nameEn, nameFil: sub.nameFil } : null,
    substituteText: s.substituteText,
    substituteTextFil: s.substituteTextFil,
    ratio: s.ratio,
    tasteImpactNote: s.tasteImpactNote,
    tasteImpactNoteFil: s.tasteImpactNoteFil,
  }));
}

/** Days since 1970-01-01 (UTC) for an ISO date. */
export function dayNumber(isoDate: string): number {
  return Math.floor(Date.parse(`${isoDate}T00:00:00Z`) / 86_400_000);
}

/**
 * "Dessert of the Day": the same recipe for everyone on a given date.
 * Multiplying by a large prime spreads consecutive days across the list.
 */
export async function recipeOfTheDay(db: AppDatabase, isoDate: string): Promise<RecipeCard | null> {
  const ids = await db
    .select({ id: recipes.id })
    .from(recipes)
    .where(isPublished)
    .orderBy(asc(recipes.id));
  if (ids.length === 0) return null;
  const index = (((dayNumber(isoDate) * 7919) % ids.length) + ids.length) % ids.length;
  const picked = ids[index];
  if (!picked) return null;
  const cards = await cardsByIds(db, [picked.id]);
  return cards.get(picked.id) ?? null;
}

/** "May malagkit ako, ano pwede?" — recipes that use any of the given ingredients. */
export async function recipesByIngredients(
  db: AppDatabase,
  terms: string[],
  limit: number,
): Promise<ByIngredientResult[]> {
  const termConditions = terms.map((term) => {
    const p = likePattern(term);
    return or(
      ilike(ingredients.slug, p),
      ilike(ingredients.nameEn, p),
      ilike(ingredients.nameFil, p),
      ilike(ingredients.localName, p),
    );
  });

  const matched = await db
    .select({
      id: ingredients.id,
      slug: ingredients.slug,
      nameEn: ingredients.nameEn,
      nameFil: ingredients.nameFil,
      localName: ingredients.localName,
    })
    .from(ingredients)
    .where(or(...termConditions));
  if (matched.length === 0) return [];

  // Which search terms each ingredient satisfies, so "malagkit + gata" ranks above "malagkit" only.
  const termsByIngredient = new Map<number, Set<string>>();
  for (const ing of matched) {
    const hay = [ing.slug, ing.nameEn, ing.nameFil, ing.localName ?? ''].join(' ').toLowerCase();
    termsByIngredient.set(ing.id, new Set(terms.filter((t) => hay.includes(t))));
  }

  const uses = await db
    .selectDistinct({
      recipeId: recipeIngredients.recipeId,
      ingredientId: recipeIngredients.ingredientId,
    })
    .from(recipeIngredients)
    .innerJoin(recipes, eq(recipeIngredients.recipeId, recipes.id))
    .where(
      and(
        isPublished,
        inArray(
          recipeIngredients.ingredientId,
          matched.map((m) => m.id),
        ),
      ),
    );

  const byRecipe = new Map<number, { ingredientIds: Set<number>; terms: Set<string> }>();
  for (const use of uses) {
    const entry = byRecipe.get(use.recipeId) ?? { ingredientIds: new Set(), terms: new Set() };
    entry.ingredientIds.add(use.ingredientId);
    termsByIngredient.get(use.ingredientId)?.forEach((t) => entry.terms.add(t));
    byRecipe.set(use.recipeId, entry);
  }

  const cards = await cardsByIds(db, [...byRecipe.keys()]);
  const ingredientById = new Map(matched.map((m) => [m.id, m]));

  return [...byRecipe.entries()]
    .flatMap(([recipeId, entry]) => {
      const card = cards.get(recipeId);
      if (!card) return [];
      const matchedIngredients = [...entry.ingredientIds]
        .map((id) => ingredientById.get(id))
        .filter((m) => m !== undefined)
        .map(({ slug, nameEn, nameFil }) => ({ slug, nameEn, nameFil }));
      return [{ card, termCount: entry.terms.size, matchedIngredients }];
    })
    .sort((a, b) => b.termCount - a.termCount || a.card.nameEn.localeCompare(b.card.nameEn))
    .slice(0, limit)
    .map(({ card, matchedIngredients }) => ({ ...card, matchedIngredients }));
}
