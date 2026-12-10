import type { RecipeDetail } from '@lasang-pinoy/shared';
import { formatQuantity } from './units';

const minutes = (n: number) => `PT${n}M`;

/** Metric line for structured data, e.g. "200 g White sugar". */
function ingredientLine(item: RecipeDetail['ingredients'][number]): string {
  const name = item.ingredient.nameEn;
  if (item.quantityBase === null) return `${name}, to taste`;
  const q = formatQuantity(
    item.quantityBase,
    item.baseUnit,
    'metric',
    item.ingredient.densityGPerMl,
  );
  return q.unit === 'piece' ? `${q.amount} ${name}` : `${q.amount} ${q.unit} ${name}`;
}

/** schema.org Recipe, so search engines can show rich results. */
export function recipeJsonLd(recipe: RecipeDetail, opts: { url: string; image: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.nameEn,
    alternateName: recipe.localName ?? undefined,
    description: recipe.shortDescriptionEn,
    image: [opts.image],
    url: opts.url,
    author: { '@type': 'Organization', name: 'Lasang Pinoy' },
    recipeCuisine: 'Filipino',
    recipeCategory: recipe.category.nameEn,
    keywords: ['Filipino dessert', ...recipe.occasions].join(', '),
    prepTime: minutes(recipe.prepMinutes),
    cookTime: minutes(recipe.cookMinutes),
    totalTime: minutes(recipe.totalMinutes),
    recipeYield: `${recipe.baseServings} servings`,
    recipeIngredient: recipe.ingredients.map(ingredientLine),
    recipeInstructions: recipe.steps.map((s) => ({
      '@type': 'HowToStep',
      position: s.stepNumber,
      text: s.instructionEn,
    })),
  };
}

/** JSON safe to put inside a <script> tag: "<" can't close the tag early. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
