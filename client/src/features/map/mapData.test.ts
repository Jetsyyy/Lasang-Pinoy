import { describe, expect, it } from 'vitest';
import type { Region } from '@lasang-pinoy/shared';
import { joinMap } from './mapData';
import { PH_PROVINCES } from './phMap.generated';

const regions: Region[] = [
  {
    slug: 'luzon',
    name: 'Luzon',
    recipeCount: 3,
    provinces: [
      { slug: 'laguna', name: 'Laguna', recipeCount: 2 },
      { slug: 'metro-manila', name: 'Metro Manila', recipeCount: 0 },
      { slug: 'atlantis', name: 'Atlantis', recipeCount: 1 },
    ],
  },
  {
    slug: 'mindanao',
    name: 'Mindanao',
    recipeCount: 1,
    provinces: [{ slug: 'camiguin', name: 'Camiguin', recipeCount: 1 }],
  },
];

describe('joinMap', () => {
  it('keeps provinces with recipes that exist on the map', () => {
    const { entries, unmatched } = joinMap(regions, PH_PROVINCES);
    expect(entries.map((e) => e.slug)).toEqual(['laguna', 'camiguin']);
    expect(entries[0]).toMatchObject({ region: { slug: 'luzon' }, recipeCount: 2 });
    expect(unmatched).toEqual(['atlantis']);
  });
});

describe('PH_PROVINCES', () => {
  it('has every province we seed, with a pin inside the viewBox', () => {
    const seeded = [
      'benguet',
      'bulacan',
      'laguna',
      'metro-manila',
      'pangasinan',
      'rizal',
      'bohol',
      'cebu',
      'iloilo',
      'leyte',
      'negros-occidental',
      'negros-oriental',
      'camiguin',
    ];
    const bySlug = new Map(PH_PROVINCES.map((p) => [p.slug, p]));
    for (const slug of seeded) {
      const p = bySlug.get(slug);
      expect(p, slug).toBeDefined();
      expect(p?.cx).toBeGreaterThan(0);
      expect(p?.cy).toBeGreaterThan(0);
      expect(p?.d.startsWith('M')).toBe(true);
    }
  });
});
