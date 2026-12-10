import { describe, expect, it } from 'vitest';
import { byIngredientQuerySchema, recipeListQuerySchema } from './query';

describe('recipeListQuerySchema', () => {
  it('applies pagination defaults', () => {
    expect(recipeListQuerySchema.parse({})).toMatchObject({ page: 1, limit: 12 });
  });

  it('coerces numbers from query strings', () => {
    const q = recipeListQuerySchema.parse({ page: '2', limit: '5', maxTime: '60' });
    expect(q).toMatchObject({ page: 2, limit: 5, maxTime: 60 });
  });

  it('treats an empty search string as no search', () => {
    expect(recipeListQuerySchema.parse({ q: '   ' }).q).toBeUndefined();
  });

  it('rejects unknown difficulty and oversized limit', () => {
    expect(recipeListQuerySchema.safeParse({ difficulty: 'extreme' }).success).toBe(false);
    expect(recipeListQuerySchema.safeParse({ limit: '500' }).success).toBe(false);
  });
});

describe('byIngredientQuerySchema', () => {
  it('splits, trims, lowercases and de-duplicates', () => {
    const q = byIngredientQuerySchema.parse({ ingredients: ' Malagkit, gata ,malagkit,, ' });
    expect(q.ingredients).toEqual(['malagkit', 'gata']);
  });

  it('rejects an empty list', () => {
    expect(byIngredientQuerySchema.safeParse({ ingredients: ' , ,' }).success).toBe(false);
  });
});
