import { describe, expect, it } from 'vitest';
import {
  convert,
  formatDecimal,
  formatFraction,
  formatQuantity,
  roundPieces,
  scale,
} from './units';

const SUGAR = 0.837; // g per ml

describe('convert', () => {
  it('keeps pieces as pieces in every system', () => {
    for (const system of ['metric', 'us', 'filipino'] as const) {
      expect(convert(3, 'piece', system)).toEqual({ value: 3, unit: 'piece', notes: [] });
    }
  });

  it('keeps metric in base units and switches to kg / l at 1000', () => {
    expect(convert(250, 'g', 'metric')).toMatchObject({ value: 250, unit: 'g' });
    expect(convert(1500, 'g', 'metric')).toMatchObject({ value: 1.5, unit: 'kg' });
    expect(convert(370, 'ml', 'metric')).toMatchObject({ value: 370, unit: 'ml' });
    expect(convert(1000, 'ml', 'metric')).toMatchObject({ value: 1, unit: 'l' });
  });

  it('uses the Filipino measures: 1 tasa = 240 ml, 1 kutsara = 15 ml, 1 kutsarita = 5 ml', () => {
    expect(convert(240, 'ml', 'filipino')).toMatchObject({ value: 1, unit: 'tasa' });
    expect(convert(15, 'ml', 'filipino')).toMatchObject({ value: 1, unit: 'kutsara' });
    expect(convert(5, 'ml', 'filipino')).toMatchObject({ value: 1, unit: 'kutsarita' });
  });

  it('uses US customary cups and spoons', () => {
    expect(convert(236.588, 'ml', 'us').value).toBeCloseTo(1);
    expect(convert(236.588, 'ml', 'us').unit).toBe('cup');
    expect(convert(30, 'ml', 'us')).toMatchObject({ unit: 'tbsp' });
    expect(convert(5, 'ml', 'us')).toMatchObject({ unit: 'tsp' });
  });

  it('switches to cups at ¼ cup, not below', () => {
    expect(convert(60, 'ml', 'filipino').unit).toBe('tasa');
    expect(convert(59, 'ml', 'filipino').unit).toBe('kutsara');
  });

  it('converts weight to volume with density', () => {
    const r = convert(200, 'g', 'filipino', SUGAR);
    expect(r.unit).toBe('tasa');
    expect(r.value).toBeCloseTo(200 / SUGAR / 240);
  });

  describe('missing density', () => {
    it('keeps grams for Filipino measures and says why', () => {
      expect(convert(250, 'g', 'filipino')).toEqual({
        value: 250,
        unit: 'g',
        notes: ['no-density'],
      });
      expect(convert(250, 'g', 'filipino', null).unit).toBe('g');
    });

    it('uses ounces (an exact weight conversion) for US', () => {
      const r = convert(283.495, 'g', 'us');
      expect(r.unit).toBe('oz');
      expect(r.value).toBeCloseTo(10);
      expect(r.notes).toEqual(['no-density']);
    });

    it('does not need density for liquids already in ml', () => {
      expect(convert(240, 'ml', 'us').notes).toEqual([]);
    });
  });

  it('handles zero', () => {
    expect(convert(0, 'g', 'metric')).toMatchObject({ value: 0, unit: 'g' });
    expect(convert(0, 'ml', 'us')).toMatchObject({ value: 0, unit: 'tsp', notes: [] });
  });

  it('flags amounts smaller than ⅛ of the smallest spoon as a pinch', () => {
    expect(convert(0.3, 'g', 'filipino', 1.22).notes).toEqual(['pinch']);
    expect(convert(0.7, 'ml', 'us').notes).toEqual([]); // ≈ ⅛ tsp is still measurable
  });

  it('rejects negative, NaN and nonsense density', () => {
    expect(() => convert(-1, 'g', 'metric')).toThrow(RangeError);
    expect(() => convert(Number.NaN, 'g', 'metric')).toThrow(RangeError);
    expect(() => convert(1, 'g', 'us', 0)).toThrow(RangeError);
  });
});

describe('scale', () => {
  it('scales proportionally', () => {
    expect(scale(200, 8, 16)).toBe(400);
    expect(scale(200, 8, 4)).toBe(100);
    expect(scale(390, 8, 12)).toBe(585);
  });

  it('handles 0 target servings', () => {
    expect(scale(200, 8, 0)).toBe(0);
  });

  it('keeps very small amounts exact (no early rounding)', () => {
    expect(scale(0.5, 8, 1)).toBeCloseTo(0.0625);
  });

  it('rejects zero or negative base servings', () => {
    expect(() => scale(100, 0, 4)).toThrow(RangeError);
    expect(() => scale(100, -2, 4)).toThrow(RangeError);
    expect(() => scale(100, 4, -1)).toThrow(RangeError);
  });
});

describe('roundPieces', () => {
  it('keeps whole numbers', () => {
    expect(roundPieces(10)).toEqual({ value: 10, rounded: false });
  });

  it('rounds to the nearest half and flags it', () => {
    expect(roundPieces(1.4)).toEqual({ value: 1.5, rounded: true });
    expect(roundPieces(3.3)).toEqual({ value: 3.5, rounded: true });
  });

  it('never rounds a real amount down to nothing', () => {
    expect(roundPieces(0.2)).toEqual({ value: 0.5, rounded: true });
  });

  it('keeps zero as zero', () => {
    expect(roundPieces(0)).toEqual({ value: 0, rounded: false });
  });
});

describe('formatFraction', () => {
  it.each([
    [0, '0'],
    [1, '1'],
    [0.5, '½'],
    [0.333, '⅓'],
    [0.25, '¼'],
    [0.75, '¾'],
    [0.67, '⅔'],
    [1.5, '1½'],
    [2.25, '2¼'],
    [0.98, '1'],
    [0.125, '⅛'],
    [0.02, '⅛'], // tiny but not zero: never show "0" for something you must add
  ])('%s → %s', (input, expected) => {
    expect(formatFraction(input)).toBe(expected);
  });
});

describe('formatDecimal', () => {
  it.each([
    [390, '390'],
    [12.4, '12'],
    [2.5, '2.5'],
    [2.0, '2'],
    [0.25, '0.25'],
    [0, '0'],
  ])('%s → %s', (input, expected) => {
    expect(formatDecimal(input)).toBe(expected);
  });
});

describe('formatQuantity', () => {
  it('formats the Leche Flan sugar in each system', () => {
    expect(formatQuantity(200, 'g', 'metric', SUGAR)).toMatchObject({ amount: '200', unit: 'g' });
    expect(formatQuantity(200, 'g', 'us', SUGAR)).toMatchObject({ amount: '1', unit: 'cup' });
    expect(formatQuantity(200, 'g', 'filipino', SUGAR)).toMatchObject({
      amount: '1',
      unit: 'tasa',
    });
  });

  it('formats condensed milk (390 g, density 1.3) as 1¼ cups', () => {
    expect(formatQuantity(390, 'g', 'us', 1.3)).toMatchObject({ amount: '1¼', unit: 'cup' });
  });

  it('×½ of 1 egg → ½ egg with a note', () => {
    const half = scale(1, 8, 4);
    expect(formatQuantity(half, 'piece', 'metric')).toEqual({
      amount: '½',
      unit: 'piece',
      exactValue: 0.5,
      notes: ['piece-rounded'],
    });
  });

  it('×½ of 3 eggs → 1½ eggs with a note', () => {
    expect(formatQuantity(scale(3, 4, 2), 'piece', 'us')).toMatchObject({
      amount: '1½',
      notes: ['piece-rounded'],
    });
  });

  it('×½ of 10 yolks → 5, no note', () => {
    expect(formatQuantity(scale(10, 8, 4), 'piece', 'filipino')).toMatchObject({
      amount: '5',
      notes: [],
    });
  });

  it('awkward custom servings round eggs sensibly', () => {
    // 1 egg for 8 people, cooking for 3 → 0.375 egg → ½
    expect(formatQuantity(scale(1, 8, 3), 'piece', 'metric').amount).toBe('½');
  });

  it('shows a pinch instead of a tiny number', () => {
    expect(formatQuantity(0.2, 'g', 'us', 1.22)).toMatchObject({ amount: '', notes: ['pinch'] });
  });

  it('shows grams when density is missing in Filipino measures', () => {
    expect(formatQuantity(250, 'g', 'filipino', null)).toMatchObject({
      amount: '250',
      unit: 'g',
      notes: ['no-density'],
    });
  });

  it('shows small metric amounts with a decimal', () => {
    expect(formatQuantity(2.5, 'ml', 'metric')).toMatchObject({ amount: '2.5', unit: 'ml' });
  });
});
