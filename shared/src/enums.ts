import { z } from 'zod';
import { BASE_UNITS, DIFFICULTIES, OCCASIONS, RECIPE_STATUSES, UNIT_SYSTEMS } from './constants';

export * from './constants';

export const difficultySchema = z.enum(DIFFICULTIES);
export type Difficulty = z.infer<typeof difficultySchema>;

export const occasionSchema = z.enum(OCCASIONS);
export type Occasion = z.infer<typeof occasionSchema>;

export const baseUnitSchema = z.enum(BASE_UNITS);
export type BaseUnit = z.infer<typeof baseUnitSchema>;

export const recipeStatusSchema = z.enum(RECIPE_STATUSES);
export type RecipeStatus = z.infer<typeof recipeStatusSchema>;

export const unitSystemSchema = z.enum(UNIT_SYSTEMS);
export type UnitSystem = z.infer<typeof unitSystemSchema>;
