import type { z } from 'zod';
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
  type ErrorCode,
  type RecipeListQuery,
} from '@lasang-pinoy/shared';

/** Same-origin /api/v1 by default (Vite proxies it in dev). Set VITE_API_URL for another host. */
export const API_BASE: string =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '/api/v1';

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode | 'NETWORK_ERROR' | 'BAD_RESPONSE',
    message: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

type Params = Record<string, string | number | boolean | undefined | null>;

export function buildUrl(path: string, params: Params = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const qs = search.toString();
  return `${API_BASE}${path}${qs ? `?${qs}` : ''}`;
}

async function get<T extends z.ZodType>(
  path: string,
  schema: T,
  params?: Params,
  signal?: AbortSignal,
): Promise<z.infer<T>> {
  let res: Response;
  try {
    res = await fetch(buildUrl(path, params), { signal, headers: { Accept: 'application/json' } });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiRequestError(0, 'NETWORK_ERROR', 'Could not reach the server');
  }
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const parsed = apiErrorSchema.safeParse(json);
    throw parsed.success
      ? new ApiRequestError(res.status, parsed.data.error.code, parsed.data.error.message)
      : new ApiRequestError(res.status, 'BAD_RESPONSE', `Request failed (${res.status})`);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new ApiRequestError(res.status, 'BAD_RESPONSE', 'Unexpected response from the server');
  }
  return parsed.data;
}

export type RecipeFilters = Partial<Omit<RecipeListQuery, 'featured'>> & { featured?: boolean };

export const api = {
  recipes: (q: RecipeFilters, signal?: AbortSignal) =>
    get('/recipes', recipeListResponseSchema, q, signal),
  recipe: (slug: string, signal?: AbortSignal) =>
    get(`/recipes/${encodeURIComponent(slug)}`, recipeDetailResponseSchema, {}, signal),
  dessertOfTheDay: (signal?: AbortSignal) =>
    get('/recipes/random', randomRecipeResponseSchema, {}, signal),
  byIngredient: (ingredients: string[], signal?: AbortSignal) =>
    get(
      '/recipes/by-ingredient',
      byIngredientResponseSchema,
      { ingredients: ingredients.join(',') },
      signal,
    ),
  regions: (signal?: AbortSignal) => get('/regions', regionListResponseSchema, {}, signal),
  categories: (signal?: AbortSignal) => get('/categories', categoryListResponseSchema, {}, signal),
  ingredients: (q?: string, signal?: AbortSignal) =>
    get('/ingredients', ingredientListResponseSchema, { q }, signal),
  ingredient: (slug: string, signal?: AbortSignal) =>
    get(`/ingredients/${encodeURIComponent(slug)}`, ingredientDetailResponseSchema, {}, signal),
  provinceRecipes: (slug: string, signal?: AbortSignal) =>
    get(`/provinces/${encodeURIComponent(slug)}/recipes`, recipeListResponseSchema, {}, signal),
};
