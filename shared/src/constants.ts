/**
 * Plain lists with no zod, so the client can import them without pulling zod into its first
 * bundle (`@lasang-pinoy/shared/constants`). The zod enums in enums.ts are built from these.
 */
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const OCCASIONS = ['pasko', 'fiesta', 'undas', 'merienda', 'everyday'] as const;
/** Quantities are always stored in one of these base units. */
export const BASE_UNITS = ['g', 'ml', 'piece'] as const;
export const RECIPE_STATUSES = ['draft', 'published'] as const;
/** Measurement systems a reader can switch between on a recipe. */
export const UNIT_SYSTEMS = ['metric', 'us', 'filipino'] as const;
export const LANGUAGES = ['en', 'fil'] as const;
export type Language = (typeof LANGUAGES)[number];
