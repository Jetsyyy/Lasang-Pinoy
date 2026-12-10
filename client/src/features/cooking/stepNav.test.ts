import { describe, expect, it } from 'vitest';
import { parseServings, parseStep, swipeDirection } from './stepNav';

describe('parseStep', () => {
  it('clamps to the available steps and defaults to 1', () => {
    expect(parseStep(null, 5)).toBe(1);
    expect(parseStep('3', 5)).toBe(3);
    expect(parseStep('0', 5)).toBe(1);
    expect(parseStep('99', 5)).toBe(5);
    expect(parseStep('abc', 5)).toBe(1);
  });
});

describe('parseServings', () => {
  it('accepts 1–100 and otherwise uses the base servings', () => {
    expect(parseServings('12', 8)).toBe(12);
    expect(parseServings(null, 8)).toBe(8);
    expect(parseServings('0', 8)).toBe(8);
    expect(parseServings('500', 8)).toBe(8);
  });
});

describe('swipeDirection', () => {
  it('reads left swipes as next and right swipes as previous', () => {
    expect(swipeDirection(-120, 10)).toBe(1);
    expect(swipeDirection(120, -10)).toBe(-1);
  });
  it('ignores short or mostly vertical drags', () => {
    expect(swipeDirection(-30, 0)).toBe(0);
    expect(swipeDirection(-80, 90)).toBe(0);
  });
});
