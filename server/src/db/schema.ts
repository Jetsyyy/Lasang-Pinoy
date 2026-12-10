import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { BASE_UNITS, DIFFICULTIES, OCCASIONS, RECIPE_STATUSES } from '@lasang-pinoy/shared';

export const difficultyEnum = pgEnum('difficulty', DIFFICULTIES);
export const occasionEnum = pgEnum('occasion', OCCASIONS);
export const baseUnitEnum = pgEnum('base_unit', BASE_UNITS);
export const recipeStatusEnum = pgEnum('recipe_status', RECIPE_STATUSES);

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const regions = pgTable('regions', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  ...timestamps,
});

export const provinces = pgTable(
  'provinces',
  {
    id: serial('id').primaryKey(),
    regionId: integer('region_id')
      .notNull()
      .references(() => regions.id, { onDelete: 'restrict' }),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    ...timestamps,
  },
  (t) => [index('provinces_region_id_idx').on(t.regionId)],
);

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameEn: text('name_en').notNull(),
  nameFil: text('name_fil').notNull(),
  ...timestamps,
});

export const recipes = pgTable(
  'recipes',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    nameEn: text('name_en').notNull(),
    nameFil: text('name_fil').notNull(),
    localName: text('local_name'),
    /** null = nationwide */
    provinceId: integer('province_id').references(() => provinces.id, { onDelete: 'set null' }),
    /** Town, city or community the dessert is tied to, e.g. "Calasiao" or "Baguio City". */
    locality: text('locality'),
    categoryId: integer('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    shortDescriptionEn: text('short_description_en').notNull(),
    shortDescriptionFil: text('short_description_fil'),
    originStoryEn: text('origin_story_en').notNull(),
    originStoryFil: text('origin_story_fil'),
    prepMinutes: integer('prep_minutes').notNull().default(0),
    cookMinutes: integer('cook_minutes').notNull().default(0),
    restMinutes: integer('rest_minutes').notNull().default(0),
    baseServings: integer('base_servings').notNull(),
    difficulty: difficultyEnum('difficulty').notNull(),
    occasions: occasionEnum('occasions')
      .array()
      .notNull()
      .default(sql`'{}'::occasion[]`),
    heroImageUrl: text('hero_image_url'),
    isTested: boolean('is_tested').notNull().default(false),
    originVerified: boolean('origin_verified').notNull().default(false),
    isFeatured: boolean('is_featured').notNull().default(false),
    status: recipeStatusEnum('status').notNull().default('draft'),
    ...timestamps,
  },
  (t) => [
    index('recipes_province_id_idx').on(t.provinceId),
    index('recipes_category_id_idx').on(t.categoryId),
    index('recipes_status_idx').on(t.status),
    index('recipes_occasions_idx').using('gin', t.occasions),
    check('recipes_servings_positive', sql`${t.baseServings} > 0`),
    check(
      'recipes_minutes_non_negative',
      sql`${t.prepMinutes} >= 0 AND ${t.cookMinutes} >= 0 AND ${t.restMinutes} >= 0`,
    ),
  ],
);

export const ingredients = pgTable('ingredients', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameEn: text('name_en').notNull(),
  nameFil: text('name_fil').notNull(),
  localName: text('local_name'),
  descriptionEn: text('description_en'),
  descriptionFil: text('description_fil'),
  whereToBuyPh: text('where_to_buy_ph'),
  whereToBuyPhFil: text('where_to_buy_ph_fil'),
  whereToBuyAbroad: text('where_to_buy_abroad'),
  whereToBuyAbroadFil: text('where_to_buy_abroad_fil'),
  /** grams per millilitre, used for weight↔volume conversion. null = unknown, never guess. */
  densityGPerMl: numeric('density_g_per_ml', { precision: 6, scale: 3, mode: 'number' }),
  ...timestamps,
});

export const recipeIngredients = pgTable(
  'recipe_ingredients',
  {
    id: serial('id').primaryKey(),
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),
    ingredientId: integer('ingredient_id')
      .notNull()
      .references(() => ingredients.id, { onDelete: 'restrict' }),
    /** Always in base units (g, ml or piece). null = to taste / not yet measured. */
    quantityBase: numeric('quantity_base', { precision: 10, scale: 2, mode: 'number' }),
    baseUnit: baseUnitEnum('base_unit').notNull(),
    displayHint: text('display_hint'),
    groupLabelEn: text('group_label_en'),
    groupLabelFil: text('group_label_fil'),
    note: text('note'),
    noteFil: text('note_fil'),
    sortOrder: integer('sort_order').notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index('recipe_ingredients_recipe_id_idx').on(t.recipeId),
    index('recipe_ingredients_ingredient_id_idx').on(t.ingredientId),
    check('recipe_ingredients_qty_non_negative', sql`${t.quantityBase} >= 0`),
  ],
);

export const steps = pgTable(
  'steps',
  {
    id: serial('id').primaryKey(),
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),
    stepNumber: integer('step_number').notNull(),
    instructionEn: text('instruction_en').notNull(),
    instructionFil: text('instruction_fil'),
    timerSeconds: integer('timer_seconds'),
    imageUrl: text('image_url'),
    tipEn: text('tip_en'),
    tipFil: text('tip_fil'),
    ...timestamps,
  },
  (t) => [
    uniqueIndex('steps_recipe_step_unique').on(t.recipeId, t.stepNumber),
    check('steps_timer_positive', sql`${t.timerSeconds} IS NULL OR ${t.timerSeconds} > 0`),
  ],
);

export const substitutes = pgTable(
  'substitutes',
  {
    id: serial('id').primaryKey(),
    ingredientId: integer('ingredient_id')
      .notNull()
      .references(() => ingredients.id, { onDelete: 'cascade' }),
    substituteIngredientId: integer('substitute_ingredient_id').references(() => ingredients.id, {
      onDelete: 'cascade',
    }),
    substituteText: text('substitute_text'),
    substituteTextFil: text('substitute_text_fil'),
    ratio: text('ratio'),
    tasteImpactNote: text('taste_impact_note'),
    tasteImpactNoteFil: text('taste_impact_note_fil'),
    ...timestamps,
  },
  (t) => [
    index('substitutes_ingredient_id_idx').on(t.ingredientId),
    check(
      'substitutes_has_target',
      sql`${t.substituteIngredientId} IS NOT NULL OR ${t.substituteText} IS NOT NULL`,
    ),
  ],
);

export const troubleshooting = pgTable(
  'troubleshooting',
  {
    id: serial('id').primaryKey(),
    recipeId: integer('recipe_id')
      .notNull()
      .references(() => recipes.id, { onDelete: 'cascade' }),
    problemEn: text('problem_en').notNull(),
    problemFil: text('problem_fil'),
    causeEn: text('cause_en').notNull(),
    causeFil: text('cause_fil'),
    fixEn: text('fix_en').notNull(),
    fixFil: text('fix_fil'),
    ...timestamps,
  },
  (t) => [index('troubleshooting_recipe_id_idx').on(t.recipeId)],
);

export const regionsRelations = relations(regions, ({ many }) => ({ provinces: many(provinces) }));
export const provincesRelations = relations(provinces, ({ one, many }) => ({
  region: one(regions, { fields: [provinces.regionId], references: [regions.id] }),
  recipes: many(recipes),
}));
export const categoriesRelations = relations(categories, ({ many }) => ({
  recipes: many(recipes),
}));
export const recipesRelations = relations(recipes, ({ one, many }) => ({
  province: one(provinces, { fields: [recipes.provinceId], references: [provinces.id] }),
  category: one(categories, { fields: [recipes.categoryId], references: [categories.id] }),
  ingredients: many(recipeIngredients),
  steps: many(steps),
  troubleshooting: many(troubleshooting),
}));
export const ingredientsRelations = relations(ingredients, ({ many }) => ({
  recipeIngredients: many(recipeIngredients),
  substitutes: many(substitutes, { relationName: 'substituteFor' }),
}));
export const recipeIngredientsRelations = relations(recipeIngredients, ({ one }) => ({
  recipe: one(recipes, { fields: [recipeIngredients.recipeId], references: [recipes.id] }),
  ingredient: one(ingredients, {
    fields: [recipeIngredients.ingredientId],
    references: [ingredients.id],
  }),
}));
export const stepsRelations = relations(steps, ({ one }) => ({
  recipe: one(recipes, { fields: [steps.recipeId], references: [recipes.id] }),
}));
export const substitutesRelations = relations(substitutes, ({ one }) => ({
  ingredient: one(ingredients, {
    fields: [substitutes.ingredientId],
    references: [ingredients.id],
    relationName: 'substituteFor',
  }),
  substituteIngredient: one(ingredients, {
    fields: [substitutes.substituteIngredientId],
    references: [ingredients.id],
  }),
}));
export const troubleshootingRelations = relations(troubleshooting, ({ one }) => ({
  recipe: one(recipes, { fields: [troubleshooting.recipeId], references: [recipes.id] }),
}));
