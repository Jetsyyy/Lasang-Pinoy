import { Router } from 'express';
import type { AppDatabase } from '../db/client';
import { catalogController } from '../controllers/catalogController';
import { recipeController } from '../controllers/recipeController';

/** All routes under /api/v1. Express 5 forwards rejected promises to the error handler. */
export function apiRouter(db: AppDatabase): Router {
  const router = Router();
  const recipes = recipeController(db);
  const catalog = catalogController(db);

  router.get('/health', (_req, res) => {
    res.json({ data: { status: 'ok' } });
  });

  // Fixed paths must come before /recipes/:slug.
  router.get('/recipes', recipes.list);
  router.get('/recipes/random', recipes.random);
  router.get('/recipes/by-ingredient', recipes.byIngredient);
  router.get('/recipes/:slug', recipes.bySlug);

  router.get('/regions', catalog.regions);
  router.get('/provinces/:slug/recipes', catalog.provinceRecipes);
  router.get('/categories', catalog.categories);
  router.get('/ingredients', catalog.ingredients);
  router.get('/ingredients/:slug', catalog.ingredient);

  return router;
}
