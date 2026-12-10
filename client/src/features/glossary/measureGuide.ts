import { ML_PER, type VolumeUnit } from '../../lib/units';

export interface MeasureRow {
  unit: VolumeUnit;
  grams: number;
}

/**
 * How much one cup or spoon of an ingredient weighs, from its density (g/ml).
 * Returns nothing when the density is unknown: we never guess.
 */
export function measureGuide(densityGPerMl: number | null): MeasureRow[] {
  if (densityGPerMl === null || !Number.isFinite(densityGPerMl) || densityGPerMl <= 0) return [];
  const units: VolumeUnit[] = ['tasa', 'cup', 'kutsara', 'tbsp', 'kutsarita', 'tsp'];
  return units.map((unit) => ({ unit, grams: ML_PER[unit] * densityGPerMl }));
}
