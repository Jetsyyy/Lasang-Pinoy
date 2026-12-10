import { describe, expect, it } from 'vitest';
import { measureGuide } from './measureGuide';

describe('measureGuide', () => {
  it('weighs a tasa, cup and spoons from the density', () => {
    const rows = measureGuide(0.837); // white sugar
    expect(rows.map((r) => r.unit)).toEqual(['tasa', 'cup', 'kutsara', 'tbsp', 'kutsarita', 'tsp']);
    expect(rows[0]?.grams).toBeCloseTo(200.9, 1);
    expect(rows[1]?.grams).toBeCloseTo(198.0, 1);
    expect(rows[4]?.grams).toBeCloseTo(4.185, 3);
  });

  it('returns nothing without a known density', () => {
    expect(measureGuide(null)).toEqual([]);
    expect(measureGuide(0)).toEqual([]);
    expect(measureGuide(Number.NaN)).toEqual([]);
  });
});
