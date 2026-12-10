import { describe, expect, it } from 'vitest';
import { formatClock, pick, placeLabel, splitMinutes } from './content';

describe('pick', () => {
  it('uses Filipino when chosen and available, English otherwise', () => {
    expect(pick('fil', 'Steps', 'Paraan')).toBe('Paraan');
    expect(pick('fil', 'Steps', null)).toBe('Steps');
    expect(pick('en', 'Steps', 'Paraan')).toBe('Steps');
  });
});

describe('placeLabel', () => {
  it('joins locality and province', () => {
    expect(
      placeLabel({
        locality: 'Calasiao',
        province: {
          slug: 'pangasinan',
          name: 'Pangasinan',
          region: { slug: 'luzon', name: 'Luzon' },
        },
      }),
    ).toBe('Calasiao, Pangasinan');
    expect(placeLabel({ locality: 'Bicol Region', province: null })).toBe('Bicol Region');
    expect(placeLabel({ locality: null, province: null })).toBeNull();
  });
});

describe('time helpers', () => {
  it('splits minutes', () => {
    expect(splitMinutes(155)).toEqual({ h: 2, m: 35 });
  });
  it('formats a clock', () => {
    expect(formatClock(2400)).toBe('40:00');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(7200)).toBe('2:00:00');
    expect(formatClock(-3)).toBe('0:00');
  });
});
