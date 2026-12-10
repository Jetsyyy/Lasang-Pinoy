import { z } from 'zod';
import { baseUnitSchema, difficultySchema, occasionSchema } from '../enums';

export const regionSummarySchema = z.object({ slug: z.string(), name: z.string() });

export const provinceSummarySchema = z.object({
  slug: z.string(),
  name: z.string(),
  region: regionSummarySchema,
});
export type ProvinceSummary = z.infer<typeof provinceSummarySchema>;

export const categorySummarySchema = z.object({
  slug: z.string(),
  nameEn: z.string(),
  nameFil: z.string(),
});

export const categorySchema = categorySummarySchema.extend({ recipeCount: z.number().int() });
export type Category = z.infer<typeof categorySchema>;

export const regionSchema = regionSummarySchema.extend({
  recipeCount: z.number().int(),
  provinces: z.array(
    z.object({ slug: z.string(), name: z.string(), recipeCount: z.number().int() }),
  ),
});
export type Region = z.infer<typeof regionSchema>;

export const recipeCardSchema = z.object({
  slug: z.string(),
  nameEn: z.string(),
  nameFil: z.string(),
  localName: z.string().nullable(),
  shortDescriptionEn: z.string(),
  shortDescriptionFil: z.string().nullable(),
  /** null = enjoyed nationwide, not tied to one province. */
  province: provinceSummarySchema.nullable(),
  /** Town, city or community, e.g. "Calasiao". Shown with the province. */
  locality: z.string().nullable(),
  category: categorySummarySchema,
  prepMinutes: z.number().int(),
  cookMinutes: z.number().int(),
  restMinutes: z.number().int(),
  totalMinutes: z.number().int(),
  baseServings: z.number().int(),
  difficulty: difficultySchema,
  occasions: z.array(occasionSchema),
  heroImageUrl: z.string().nullable(),
  isTested: z.boolean(),
  originVerified: z.boolean(),
  isFeatured: z.boolean(),
});
export type RecipeCard = z.infer<typeof recipeCardSchema>;

export const ingredientRefSchema = z.object({
  slug: z.string(),
  nameEn: z.string(),
  nameFil: z.string(),
  localName: z.string().nullable(),
  /** grams per millilitre; null = we don't know, so never convert weight↔volume. */
  densityGPerMl: z.number().positive().nullable(),
});
export type IngredientRef = z.infer<typeof ingredientRefSchema>;

export const recipeIngredientSchema = z.object({
  id: z.number().int(),
  /** In base units. null = "to taste" or still to be measured. */
  quantityBase: z.number().nonnegative().nullable(),
  baseUnit: baseUnitSchema,
  displayHint: z.string().nullable(),
  groupLabelEn: z.string().nullable(),
  groupLabelFil: z.string().nullable(),
  note: z.string().nullable(),
  noteFil: z.string().nullable(),
  sortOrder: z.number().int(),
  ingredient: ingredientRefSchema,
});
export type RecipeIngredient = z.infer<typeof recipeIngredientSchema>;

export const stepSchema = z.object({
  stepNumber: z.number().int(),
  instructionEn: z.string(),
  instructionFil: z.string().nullable(),
  timerSeconds: z.number().int().positive().nullable(),
  imageUrl: z.string().nullable(),
  tipEn: z.string().nullable(),
  tipFil: z.string().nullable(),
});
export type Step = z.infer<typeof stepSchema>;

export const substituteSchema = z.object({
  id: z.number().int(),
  forIngredient: z.object({ slug: z.string(), nameEn: z.string(), nameFil: z.string() }),
  substitute: z.object({ slug: z.string(), nameEn: z.string(), nameFil: z.string() }).nullable(),
  substituteText: z.string().nullable(),
  substituteTextFil: z.string().nullable(),
  ratio: z.string().nullable(),
  tasteImpactNote: z.string().nullable(),
  tasteImpactNoteFil: z.string().nullable(),
});
export type Substitute = z.infer<typeof substituteSchema>;

export const troubleshootingSchema = z.object({
  id: z.number().int(),
  problemEn: z.string(),
  problemFil: z.string().nullable(),
  causeEn: z.string(),
  causeFil: z.string().nullable(),
  fixEn: z.string(),
  fixFil: z.string().nullable(),
});
export type Troubleshooting = z.infer<typeof troubleshootingSchema>;

export const recipeDetailSchema = recipeCardSchema.extend({
  originStoryEn: z.string(),
  originStoryFil: z.string().nullable(),
  ingredients: z.array(recipeIngredientSchema),
  steps: z.array(stepSchema),
  substitutes: z.array(substituteSchema),
  troubleshooting: z.array(troubleshootingSchema),
});
export type RecipeDetail = z.infer<typeof recipeDetailSchema>;

export const ingredientSchema = ingredientRefSchema.extend({
  descriptionEn: z.string().nullable(),
  descriptionFil: z.string().nullable(),
  whereToBuyPh: z.string().nullable(),
  whereToBuyPhFil: z.string().nullable(),
  whereToBuyAbroad: z.string().nullable(),
  whereToBuyAbroadFil: z.string().nullable(),
});
export type Ingredient = z.infer<typeof ingredientSchema>;

export const ingredientDetailSchema = ingredientSchema.extend({
  substitutes: z.array(substituteSchema),
  recipes: z.array(recipeCardSchema),
});
export type IngredientDetail = z.infer<typeof ingredientDetailSchema>;

export const byIngredientResultSchema = recipeCardSchema.extend({
  matchedIngredients: z.array(
    z.object({ slug: z.string(), nameEn: z.string(), nameFil: z.string() }),
  ),
});
export type ByIngredientResult = z.infer<typeof byIngredientResultSchema>;
