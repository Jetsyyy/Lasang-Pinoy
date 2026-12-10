import { describe, expect, it } from 'vitest';
import { dessertKind } from './dessertKind';

describe('dessertKind', () => {
  it('uses the drawing made for a known recipe', () => {
    expect(dessertKind('leche-flan')).toBe('flan');
    expect(dessertKind('ube-halaya', 'minatamis')).toBe('halaya');
  });

  it('falls back to the category drawing for new recipes', () => {
    expect(dessertKind('bibingka', 'baked')).toBe('pie');
    expect(dessertKind('kutsinta', 'steamed')).toBe('puto');
  });

  it('falls back to flan when nothing matches', () => {
    expect(dessertKind('unknown')).toBe('flan');
    expect(dessertKind('unknown', 'unknown')).toBe('flan');
  });
});
