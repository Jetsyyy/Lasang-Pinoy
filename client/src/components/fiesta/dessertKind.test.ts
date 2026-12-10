import { describe, expect, it } from 'vitest';
import { dessertKind } from './dessertKind';

describe('dessertKind', () => {
  it('uses the drawing made for a known recipe', () => {
    expect(dessertKind('leche-flan')).toBe('flan');
    expect(dessertKind('ube-halaya', 'minatamis')).toBe('halaya');
  });

  it('has a drawing for every Phase 2 dessert', () => {
    expect(dessertKind('bibingka')).toBe('bibingka');
    expect(dessertKind('brazo-de-mercedes')).toBe('brazo');
  });

  it('falls back to the category drawing for new recipes', () => {
    expect(dessertKind('pan-de-coco', 'baked')).toBe('pie');
    expect(dessertKind('pichi-pichi', 'steamed')).toBe('puto');
  });

  it('falls back to flan when nothing matches', () => {
    expect(dessertKind('unknown')).toBe('flan');
    expect(dessertKind('unknown', 'unknown')).toBe('flan');
  });
});
