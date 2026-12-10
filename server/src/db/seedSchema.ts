import { z } from 'zod';
import {
  baseUnitSchema,
  difficultySchema,
  occasionSchema,
  recipeStatusSchema,
  slugSchema,
} from '@lasang-pinoy/shared';

/** Notes for the maintainer. Kept in the JSON, never written to the database. */
const todo = z.array(z.string()).default([]);

export const regionsSeedSchema = z.array(
  z.object({
    slug: slugSchema,
    name: z.string().min(1),
    provinces: z.array(z.object({ slug: slugSchema, name: z.string().min(1) })),
  }),
);

export const categoriesSeedSchema = z.array(
  z.object({ slug: slugSchema, nameEn: z.string().min(1), nameFil: z.string().min(1) }),
);

export const ingredientsSeedSchema = z.array(
  z.object({
    slug: slugSchema,
    nameEn: z.string().min(1),
    nameFil: z.string().min(1),
    localName: z.string().nullable().default(null),
    descriptionEn: z.string().nullable().default(null),
    descriptionFil: z.string().nullable().default(null),
    whereToBuyPh: z.string().nullable().default(null),
    whereToBuyPhFil: z.string().nullable().default(null),
    whereToBuyAbroad: z.string().nullable().default(null),
    whereToBuyAbroadFil: z.string().nullable().default(null),
    /** g per ml. Only fill in when sure; null means "never convert weight↔volume". */
    densityGPerMl: z.number().positive().nullable().default(null),
    substitutes: z
      .array(
        z
          .object({
            ingredient: slugSchema.optional(),
            text: z.string().optional(),
            textFil: z.string().optional(),
            ratio: z.string().optional(),
            tasteImpact: z.string().optional(),
            tasteImpactFil: z.string().optional(),
          })
          .refine((s) => s.ingredient || s.text, 'A substitute needs an ingredient or text'),
      )
      .default([]),
    todo,
  }),
);

export const recipeSeedSchema = z.object({
  slug: slugSchema,
  nameEn: z.string().min(1),
  nameFil: z.string().min(1),
  localName: z.string().nullable().default(null),
  province: slugSchema.nullable(),
  locality: z.string().nullable().default(null),
  category: slugSchema,
  shortDescriptionEn: z.string().min(1),
  shortDescriptionFil: z.string().min(1).nullable().default(null),
  originStoryEn: z.string().min(1),
  originStoryFil: z.string().min(1).nullable().default(null),
  prepMinutes: z.number().int().min(0),
  cookMinutes: z.number().int().min(0),
  restMinutes: z.number().int().min(0).default(0),
  baseServings: z.number().int().positive(),
  difficulty: difficultySchema,
  occasions: z.array(occasionSchema).default([]),
  isFeatured: z.boolean().default(false),
  isTested: z.boolean(),
  originVerified: z.boolean(),
  status: recipeStatusSchema,
  todo,
  ingredients: z
    .array(
      z.object({
        ingredient: slugSchema,
        /** In base units; null = to taste / not yet measured. */
        qty: z.number().nonnegative().nullable(),
        unit: baseUnitSchema,
        hint: z.string().nullable().default(null),
        group: z.string().nullable().default(null),
        groupFil: z.string().nullable().default(null),
        note: z.string().nullable().default(null),
        noteFil: z.string().nullable().default(null),
      }),
    )
    .min(1),
  steps: z
    .array(
      z.object({
        en: z.string().min(1),
        fil: z.string().min(1).nullable().default(null),
        timerSeconds: z.number().int().positive().nullable().default(null),
        tip: z.string().nullable().default(null),
        tipFil: z.string().nullable().default(null),
      }),
    )
    .min(1),
  troubleshooting: z
    .array(
      z.object({
        problem: z.string(),
        problemFil: z.string().nullable().default(null),
        cause: z.string(),
        causeFil: z.string().nullable().default(null),
        fix: z.string(),
        fixFil: z.string().nullable().default(null),
      }),
    )
    .default([]),
});
export type RecipeSeed = z.infer<typeof recipeSeedSchema>;
