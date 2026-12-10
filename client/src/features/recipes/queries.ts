import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import { api, type RecipeFilters } from '../../lib/api';

export const recipeKeys = {
  list: (q: RecipeFilters) => ['recipes', 'list', q] as const,
  detail: (slug: string) => ['recipes', 'detail', slug] as const,
  dessertOfTheDay: () => ['recipes', 'dessert-of-the-day'] as const,
  byIngredient: (list: string[]) => ['recipes', 'by-ingredient', list] as const,
  province: (slug: string) => ['provinces', slug, 'recipes'] as const,
};

export function useRecipes(filters: RecipeFilters) {
  return useQuery({
    queryKey: recipeKeys.list(filters),
    queryFn: ({ signal }) => api.recipes(filters, signal),
    placeholderData: keepPreviousData,
  });
}

/** Shared with the router, which starts this fetch while the page's code downloads. */
export const recipeQuery = (slug: string) =>
  queryOptions({
    queryKey: recipeKeys.detail(slug),
    queryFn: ({ signal }) => api.recipe(slug, signal),
  });

export function useRecipe(slug: string) {
  return useQuery({ ...recipeQuery(slug), select: (res) => res.data });
}

export function useDessertOfTheDay() {
  return useQuery({
    queryKey: recipeKeys.dessertOfTheDay(),
    queryFn: ({ signal }) => api.dessertOfTheDay(signal),
    select: (res) => res.data,
    staleTime: 60 * 60 * 1000,
  });
}

export function useRecipesByIngredient(ingredients: string[]) {
  return useQuery({
    queryKey: recipeKeys.byIngredient(ingredients),
    queryFn: ({ signal }) => api.byIngredient(ingredients, signal),
    enabled: ingredients.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useProvinceRecipes(slug: string) {
  return useQuery({
    queryKey: recipeKeys.province(slug),
    queryFn: ({ signal }) => api.provinceRecipes(slug, signal),
    select: (res) => res.data,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => api.categories(signal),
    select: (res) => res.data,
    staleTime: 30 * 60 * 1000,
  });
}

export function useRegions() {
  return useQuery({
    queryKey: ['regions'],
    queryFn: ({ signal }) => api.regions(signal),
    select: (res) => res.data,
    staleTime: 30 * 60 * 1000,
  });
}

export function useIngredients() {
  return useQuery({
    queryKey: ['ingredients'],
    queryFn: ({ signal }) => api.ingredients(undefined, signal),
    select: (res) => res.data,
    staleTime: 30 * 60 * 1000,
  });
}

export function useIngredient(slug: string) {
  return useQuery({
    queryKey: ['ingredients', slug],
    queryFn: ({ signal }) => api.ingredient(slug, signal),
    select: (res) => res.data,
  });
}
