import type { Region } from '@lasang-pinoy/shared';
import type { MapProvince } from './phMap.generated';

export interface MapEntry {
  slug: string;
  name: string;
  region: { slug: string; name: string };
  recipeCount: number;
}

/**
 * Joins our provinces (from the API) to the map shapes by slug.
 * Returns the provinces that have at least one published recipe and a shape,
 * in the order the API lists them, plus any of ours missing from the map
 * (so a bad slug shows up in tests rather than silently vanishing).
 */
export function joinMap(
  regions: readonly Region[],
  shapes: readonly MapProvince[],
): { entries: MapEntry[]; unmatched: string[] } {
  const known = new Set(shapes.map((s) => s.slug));
  const entries: MapEntry[] = [];
  const unmatched: string[] = [];
  for (const region of regions) {
    for (const p of region.provinces) {
      if (!known.has(p.slug)) {
        unmatched.push(p.slug);
        continue;
      }
      if (p.recipeCount > 0) {
        entries.push({
          slug: p.slug,
          name: p.name,
          region: { slug: region.slug, name: region.name },
          recipeCount: p.recipeCount,
        });
      }
    }
  }
  return { entries, unmatched };
}
