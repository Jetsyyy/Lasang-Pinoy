import { z } from 'zod';

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const difficultySchema = z.enum(DIFFICULTIES);
export type Difficulty = z.infer<typeof difficultySchema>;

export const OCCASIONS = ['pasko', 'fiesta', 'undas', 'merienda', 'everyday'] as const;
export const occasionSchema = z.enum(OCCASIONS);
export type Occasion = z.infer<typeof occasionSchema>;

/** Quantities are always stored in one of these base units. */
export const BASE_UNITS = ['g', 'ml', 'piece'] as const;
export const baseUnitSchema = z.enum(BASE_UNITS);
export type BaseUnit = z.infer<typeof baseUnitSchema>;

export const RECIPE_STATUSES = ['draft', 'published'] as const;
export const recipeStatusSchema = z.enum(RECIPE_STATUSES);
export type RecipeStatus = z.infer<typeof recipeStatusSchema>;

/** Measurement systems a reader can switch between on a recipe. */
export const UNIT_SYSTEMS = ['metric', 'us', 'filipino'] as const;
export const unitSystemSchema = z.enum(UNIT_SYSTEMS);
export type UnitSystem = z.infer<typeof unitSystemSchema>;

export const LANGUAGES = ['en', 'fil'] as const;
export type Language = (typeof LANGUAGES)[number];
