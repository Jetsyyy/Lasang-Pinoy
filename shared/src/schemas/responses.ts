import { z } from 'zod';
import { dataResponse, paginatedResponse } from './common';
import {
  byIngredientResultSchema,
  categorySchema,
  ingredientDetailSchema,
  ingredientSchema,
  recipeCardSchema,
  recipeDetailSchema,
  regionSchema,
} from './entities';

export const recipeListResponseSchema = paginatedResponse(recipeCardSchema);
export type RecipeListResponse = z.infer<typeof recipeListResponseSchema>;

export const recipeDetailResponseSchema = dataResponse(recipeDetailSchema);
export type RecipeDetailResponse = z.infer<typeof recipeDetailResponseSchema>;

export const randomRecipeResponseSchema = dataResponse(recipeCardSchema);
export type RandomRecipeResponse = z.infer<typeof randomRecipeResponseSchema>;

export const byIngredientResponseSchema = z.object({
  data: z.array(byIngredientResultSchema),
  meta: z.object({ ingredients: z.array(z.string()) }),
});
export type ByIngredientResponse = z.infer<typeof byIngredientResponseSchema>;

export const regionListResponseSchema = dataResponse(z.array(regionSchema));
export type RegionListResponse = z.infer<typeof regionListResponseSchema>;

export const categoryListResponseSchema = dataResponse(z.array(categorySchema));
export type CategoryListResponse = z.infer<typeof categoryListResponseSchema>;

export const ingredientListResponseSchema = dataResponse(z.array(ingredientSchema));
export type IngredientListResponse = z.infer<typeof ingredientListResponseSchema>;

export const ingredientDetailResponseSchema = dataResponse(ingredientDetailSchema);
export type IngredientDetailResponse = z.infer<typeof ingredientDetailResponseSchema>;
