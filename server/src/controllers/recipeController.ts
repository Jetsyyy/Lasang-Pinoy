import type { RequestHandler } from 'express';
import {
  byIngredientQuerySchema,
  randomRecipeQuerySchema,
  recipeListQuerySchema,
  slugParamsSchema,
  type ByIngredientResponse,
  type RandomRecipeResponse,
  type RecipeDetailResponse,
  type RecipeListResponse,
} from '@lasang-pinoy/shared';
import type { AppDatabase } from '../db/client';
import {
  getRecipeBySlug,
  listRecipes,
  recipeOfTheDay,
  recipesByIngredients,
} from '../services/recipeService';
import { HttpError } from '../utils/httpError';
import { validate } from '../utils/validate';

export function recipeController(db: AppDatabase) {
  const list: RequestHandler = async (req, res) => {
    const query = validate(recipeListQuerySchema, req.query);
    const body: RecipeListResponse = await listRecipes(db, query);
    res.json(body);
  };

  const bySlug: RequestHandler = async (req, res) => {
    const { slug } = validate(slugParamsSchema, req.params);
    const recipe = await getRecipeBySlug(db, slug);
    if (!recipe) throw HttpError.notFound(`Recipe "${slug}" not found`);
    const body: RecipeDetailResponse = { data: recipe };
    res.json(body);
  };

  const random: RequestHandler = async (req, res) => {
    const { date } = validate(randomRecipeQuerySchema, req.query);
    const today = new Date().toISOString().slice(0, 10);
    const recipe = await recipeOfTheDay(db, date ?? today);
    if (!recipe) throw HttpError.notFound('No published recipes yet');
    const body: RandomRecipeResponse = { data: recipe };
    res.set('Cache-Control', 'public, max-age=300').json(body);
  };

  const byIngredient: RequestHandler = async (req, res) => {
    const { ingredients, limit } = validate(byIngredientQuerySchema, req.query);
    const body: ByIngredientResponse = {
      data: await recipesByIngredients(db, ingredients, limit),
      meta: { ingredients },
    };
    res.json(body);
  };

  return { list, bySlug, random, byIngredient };
}
