import { describe, expect, it } from 'vitest';
import i18n from '../../i18n';
import type { RecipeIngredient } from '@lasang-pinoy/shared';
import { displayIngredients } from './ingredientDisplay';

const sugar: RecipeIngredient = {
  id: 1,
  quantityBase: 200,
  baseUnit: 'g',
  displayHint: '1 tasa',
  groupLabelEn: 'For the caramel',
  groupLabelFil: 'Para sa caramel',
  note: null,
  noteFil: null,
  sortOrder: 0,
  ingredient: {
    slug: 'white-sugar',
    nameEn: 'White sugar',
    nameFil: 'Puting asukal',
    localName: 'asukal',
    densityGPerMl: 0.837,
  },
};
const egg: RecipeIngredient = {
  ...sugar,
  id: 2,
  quantityBase: 1,
  baseUnit: 'piece',
  groupLabelEn: 'For the flan',
  groupLabelFil: 'Para sa flan',
  ingredient: {
    slug: 'egg',
    nameEn: 'Egg (large)',
    nameFil: 'Itlog',
    localName: null,
    densityGPerMl: null,
  },
};
const powderedMilk: RecipeIngredient = {
  ...sugar,
  id: 3,
  quantityBase: 250,
  groupLabelEn: 'For the flan',
  groupLabelFil: 'Para sa flan',
  ingredient: {
    slug: 'powdered-milk',
    nameEn: 'Powdered milk',
    nameFil: 'Gatas na pulbos',
    localName: null,
    densityGPerMl: null,
  },
};
const sugarToTaste: RecipeIngredient = {
  ...sugar,
  id: 4,
  quantityBase: null,
  groupLabelEn: null,
  groupLabelFil: null,
};

const t = i18n.getFixedT('en');

describe('displayIngredients', () => {
  it('groups consecutive items and converts to the chosen system', () => {
    const groups = displayIngredients([sugar, egg], {
      system: 'filipino',
      baseServings: 8,
      servings: 8,
      lang: 'en',
      t,
    });
    expect(groups.map((g) => g.label)).toEqual(['For the caramel', 'For the flan']);
    expect(groups[0]?.items[0]).toMatchObject({ amount: '1 tasa', name: 'White sugar (asukal)' });
    expect(groups[1]?.items[0]).toMatchObject({ amount: '1 pc', conversionNote: null });
  });

  it('notes when half an egg is needed', () => {
    const [group] = displayIngredients([egg], {
      system: 'metric',
      baseServings: 8,
      servings: 4,
      lang: 'en',
      t,
    });
    expect(group?.items[0]?.amount).toBe('½ pc');
    expect(group?.items[0]?.conversionNote).toMatch(/Rounded from 0.5/);
  });

  it('explains when there is no reliable cup measure', () => {
    const [group] = displayIngredients([powderedMilk], {
      system: 'filipino',
      baseServings: 8,
      servings: 8,
      lang: 'en',
      t,
    });
    expect(group?.items[0]).toMatchObject({ amount: '250 g' });
    expect(group?.items[0]?.conversionNote).toMatch(/by weight/);
  });

  it('shows "to taste" for unmeasured items and uses Filipino labels', () => {
    const [group] = displayIngredients([sugarToTaste], {
      system: 'us',
      baseServings: 8,
      servings: 16,
      lang: 'fil',
      t: i18n.getFixedT('fil'),
    });
    expect(group?.items[0]).toMatchObject({ amount: 'ayon sa panlasa', name: 'Puting asukal' }); // local name already in it
  });

  it('pluralises cups', () => {
    const [group] = displayIngredients([sugar], {
      system: 'us',
      baseServings: 8,
      servings: 16,
      lang: 'en',
      t,
    });
    expect(group?.items[0]?.amount).toBe('2 cups');
  });
});
