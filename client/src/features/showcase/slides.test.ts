import { describe, expect, it } from 'vitest';
import { buildSlides, counterLabel, DEFAULT_ENTRY, edgeMask, wordSize, wrapIndex } from './slides';

const entries = [
  { slug: 'a', band: 'ube', floaters: ['ube'] },
  { slug: 'b', band: 'dayap', floaters: ['pandan'] },
  { slug: 'c', band: 'langit', floaters: ['sago'] },
] as const;
const r = (slug: string) => ({ slug });

describe('buildSlides', () => {
  it('puts the Dessert of the Day first, in the default colour when not curated', () => {
    const slides = buildSlides([r('a'), r('b')], r('z'), entries);
    expect(slides.map((s) => s.slug)).toEqual(['z', 'a', 'b']);
    expect(slides[0]).toMatchObject({ isDessertOfTheDay: true, band: DEFAULT_ENTRY.band });
    expect(slides[1]?.isDessertOfTheDay).toBe(false);
  });

  it('keeps the curated colour for the day’s dessert and does not repeat it', () => {
    const slides = buildSlides([r('a'), r('b'), r('c')], r('b'), entries);
    expect(slides.map((s) => s.slug)).toEqual(['b', 'a', 'c']);
    expect(slides[0]?.band).toBe('dayap');
  });

  it('skips curated desserts that are not published', () => {
    expect(buildSlides([r('c')], null, entries).map((s) => s.slug)).toEqual(['c']);
  });
});

describe('wrapIndex', () => {
  it('wraps both ways', () => {
    expect(wrapIndex(0, -1, 5)).toBe(4);
    expect(wrapIndex(4, 1, 5)).toBe(0);
    expect(wrapIndex(2, 1, 5)).toBe(3);
    expect(wrapIndex(0, 1, 0)).toBe(0);
  });
});

describe('wordSize', () => {
  it('caps short names and shrinks long ones to fit', () => {
    expect(wordSize('Taho')).toBe('26vw');
    expect(wordSize('Brazo de Mercedes')).toBe('9.7vw');
  });
});

describe('counterLabel', () => {
  it('pads to two digits', () => {
    expect(counterLabel(2, 7)).toBe('03 / 07');
  });
});

describe('edgeMask', () => {
  it('fades each cut side, nothing when the dessert is whole', () => {
    expect(edgeMask([])).toBeUndefined();
    expect(edgeMask(['bottom', 'right'])).toBe(
      'linear-gradient(to top, transparent 0%, #000 22%), linear-gradient(to left, transparent 0%, #000 22%)',
    );
  });
});
