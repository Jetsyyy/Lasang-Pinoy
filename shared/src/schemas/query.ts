import { z } from 'zod';
import { difficultySchema, occasionSchema } from '../enums';
import { paginationQuerySchema, slugSchema } from './common';

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v === '' ? undefined : v));

export const recipeListQuerySchema = paginationQuerySchema.extend({
  q: optionalTrimmed(100),
  category: slugSchema.optional(),
  region: slugSchema.optional(),
  province: slugSchema.optional(),
  difficulty: difficultySchema.optional(),
  /** Maximum total time (prep + cook + rest) in minutes. */
  maxTime: z.coerce.number().int().min(1).max(10_000).optional(),
  occasion: occasionSchema.optional(),
  /** "true" → only recipes picked for the home page. */
  featured: z.stringbool().optional(),
});
export type RecipeListQuery = z.infer<typeof recipeListQuerySchema>;

/** `?ingredients=malagkit,gata` — comma separated, 1 to 10 terms. */
export const byIngredientQuerySchema = z.object({
  ingredients: z
    .string()
    .trim()
    .min(1, 'Give at least one ingredient')
    .max(300)
    .transform((raw) =>
      [
        ...new Set(
          raw
            .split(',')
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean),
        ),
      ].slice(0, 10),
    )
    .refine((list) => list.length > 0, 'Give at least one ingredient'),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});
export type ByIngredientQuery = z.infer<typeof byIngredientQuerySchema>;

export const ingredientListQuerySchema = z.object({
  q: optionalTrimmed(100),
});
export type IngredientListQuery = z.infer<typeof ingredientListQuerySchema>;

export const randomRecipeQuerySchema = z.object({
  /** ISO date (YYYY-MM-DD). Same date → same "Dessert of the Day". Defaults to today (UTC). */
  date: z.iso.date().optional(),
});
export type RandomRecipeQuery = z.infer<typeof randomRecipeQuerySchema>;
