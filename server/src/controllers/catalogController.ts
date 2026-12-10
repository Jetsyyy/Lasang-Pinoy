import type { RequestHandler } from 'express';
import {
  ingredientListQuerySchema,
  paginationQuerySchema,
  slugParamsSchema,
  type CategoryListResponse,
  type IngredientDetailResponse,
  type IngredientListResponse,
  type RecipeListResponse,
  type RegionListResponse,
} from '@lasang-pinoy/shared';
import type { AppDatabase } from '../db/client';
import {
  getIngredient,
  listCategories,
  listIngredients,
  listRegions,
  provinceExists,
} from '../services/catalogService';
import { listRecipes } from '../services/recipeService';
import { HttpError } from '../utils/httpError';
import { validate } from '../utils/validate';

export function catalogController(db: AppDatabase) {
  const regions: RequestHandler = async (_req, res) => {
    const body: RegionListResponse = { data: await listRegions(db) };
    res.json(body);
  };

  const provinceRecipes: RequestHandler = async (req, res) => {
    const { slug } = validate(slugParamsSchema, req.params);
    const { page, limit } = validate(paginationQuerySchema, req.query);
    if (!(await provinceExists(db, slug))) throw HttpError.notFound(`Province "${slug}" not found`);
    const body: RecipeListResponse = await listRecipes(db, {
      page,
      limit,
      q: undefined,
      province: slug,
    });
    res.json(body);
  };

  const categories: RequestHandler = async (_req, res) => {
    const body: CategoryListResponse = { data: await listCategories(db) };
    res.json(body);
  };

  const ingredients: RequestHandler = async (req, res) => {
    const { q } = validate(ingredientListQuerySchema, req.query);
    const body: IngredientListResponse = { data: await listIngredients(db, q) };
    res.json(body);
  };

  const ingredient: RequestHandler = async (req, res) => {
    const { slug } = validate(slugParamsSchema, req.params);
    const found = await getIngredient(db, slug);
    if (!found) throw HttpError.notFound(`Ingredient "${slug}" not found`);
    const body: IngredientDetailResponse = { data: found };
    res.json(body);
  };

  return { regions, provinceRecipes, categories, ingredients, ingredient };
}
