/**
 * Unit conversion, scaling and formatting for recipe quantities.
 *
 * Quantities are stored in base units (g, ml, piece) and converted only for display.
 * Weight↔volume conversion needs the ingredient's density (g per ml). Without it we
 * never guess: weight stays a weight.
 *
 * Everything here is a pure function so it can be unit-tested.
 */
import type { BaseUnit, UnitSystem } from '@lasang-pinoy/shared';

/** Millilitres per unit. US values are the legal US customary sizes. */
export const ML_PER = {
  cup: 236.588,
  tbsp: 14.787,
  tsp: 4.929,
  tasa: 240,
  kutsara: 15,
  kutsarita: 5,
} as const;

export const GRAMS_PER_OUNCE = 28.3495;

export type VolumeUnit = keyof typeof ML_PER;
export type DisplayUnit = 'g' | 'kg' | 'ml' | 'l' | 'oz' | 'piece' | VolumeUnit;

export type ConversionNote =
  /** No density, so a weight could not become a cup or spoon measure. */
  | 'no-density'
  /** A piece count (e.g. eggs) was rounded to a half; `exactValue` holds the real amount. */
  | 'piece-rounded'
  /** Smaller than ⅛ of the smallest spoon. */
  | 'pinch';

export interface Converted {
  value: number;
  unit: DisplayUnit;
}

const VOLUME_LADDER: Record<'us' | 'filipino', readonly [VolumeUnit, VolumeUnit, VolumeUnit]> = {
  us: ['cup', 'tbsp', 'tsp'],
  filipino: ['tasa', 'kutsara', 'kutsarita'],
};

function assertQuantity(n: number, name: string): void {
  if (!Number.isFinite(n) || n < 0) {
    throw new RangeError(`${name} must be a finite number ≥ 0, got ${n}`);
  }
}

/** Picks cups for ¼ cup and up, tablespoons for 1 tbsp and up, otherwise teaspoons. */
function volumeIn(ml: number, system: 'us' | 'filipino'): Converted {
  const [big, mid, small] = VOLUME_LADDER[system];
  if (ml >= ML_PER[big] / 4 - 1e-9) return { value: ml / ML_PER[big], unit: big };
  if (ml >= ML_PER[mid] - 1e-9) return { value: ml / ML_PER[mid], unit: mid };
  return { value: ml / ML_PER[small], unit: small };
}

/**
 * Converts a base-unit quantity into the chosen measurement system.
 *
 * - piece → always pieces
 * - metric → g/kg or ml/l
 * - us → cups/tbsp/tsp (needs density for weights; otherwise ounces, which is exact)
 * - filipino → tasa/kutsara/kutsarita (needs density for weights; otherwise grams)
 */
export function convert(
  quantityBase: number,
  baseUnit: BaseUnit,
  targetSystem: UnitSystem,
  ingredientDensity?: number | null,
): Converted & { notes: ConversionNote[] } {
  assertQuantity(quantityBase, 'quantityBase');
  if (ingredientDensity != null && !(ingredientDensity > 0)) {
    throw new RangeError(`ingredientDensity must be > 0, got ${ingredientDensity}`);
  }

  if (baseUnit === 'piece') return { value: quantityBase, unit: 'piece', notes: [] };

  if (targetSystem === 'metric') {
    if (baseUnit === 'g') {
      return quantityBase >= 1000
        ? { value: quantityBase / 1000, unit: 'kg', notes: [] }
        : { value: quantityBase, unit: 'g', notes: [] };
    }
    return quantityBase >= 1000
      ? { value: quantityBase / 1000, unit: 'l', notes: [] }
      : { value: quantityBase, unit: 'ml', notes: [] };
  }

  let ml: number;
  if (baseUnit === 'ml') {
    ml = quantityBase;
  } else if (ingredientDensity) {
    ml = quantityBase / ingredientDensity;
  } else if (targetSystem === 'us') {
    return { value: quantityBase / GRAMS_PER_OUNCE, unit: 'oz', notes: ['no-density'] };
  } else {
    return { value: quantityBase, unit: 'g', notes: ['no-density'] };
  }

  const smallest = ML_PER[VOLUME_LADDER[targetSystem][2]];
  const notes: ConversionNote[] = ml > 0 && ml < smallest / 8 ? ['pinch'] : [];
  return { ...volumeIn(ml, targetSystem), notes };
}

/** Scales a base quantity from the recipe's base servings to the target servings. */
export function scale(quantityBase: number, baseServings: number, targetServings: number): number {
  assertQuantity(quantityBase, 'quantityBase');
  if (!Number.isFinite(baseServings) || baseServings <= 0) {
    throw new RangeError(`baseServings must be > 0, got ${baseServings}`);
  }
  assertQuantity(targetServings, 'targetServings');
  return (quantityBase * targetServings) / baseServings;
}

/**
 * Pieces (eggs, leaves) can't be split arbitrarily: round to the nearest half,
 * never below ½ for a non-zero amount, and flag it when the number changed.
 */
export function roundPieces(value: number): { value: number; rounded: boolean } {
  assertQuantity(value, 'value');
  if (value === 0) return { value: 0, rounded: false };
  const half = Math.max(0.5, Math.round(value * 2) / 2);
  return { value: half, rounded: Math.abs(half - value) > 1e-9 || !Number.isInteger(half) };
}

const FRACTIONS: readonly [number, string][] = [
  [0, ''],
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [1, ''],
];

/**
 * Friendly kitchen number: 1.5 → "1½", 0.333 → "⅓", 2 → "2".
 * Rounds to the nearest ⅛, ¼, ⅓, ½, ⅔ or ¾.
 */
export function formatFraction(value: number): string {
  assertQuantity(value, 'value');
  let whole = Math.floor(value);
  const rest = value - whole;
  let best = FRACTIONS[0] as [number, string];
  for (const f of FRACTIONS) {
    if (Math.abs(f[0] - rest) < Math.abs(best[0] - rest)) best = f;
  }
  if (best[0] === 1) {
    whole += 1;
    best = FRACTIONS[0] as [number, string];
  }
  if (whole === 0 && best[1] === '') return value > 0 ? '⅛' : '0';
  return `${whole === 0 ? '' : whole}${best[1]}`;
}

/** Plain decimal for metric: 2.5, 12, 0.25 — never more than needed. */
export function formatDecimal(value: number): string {
  assertQuantity(value, 'value');
  if (value >= 10) return String(Math.round(value));
  const digits = value >= 1 ? 1 : 2;
  return String(Number(value.toFixed(digits)));
}

const DECIMAL_UNITS: ReadonlySet<DisplayUnit> = new Set(['g', 'kg', 'ml', 'l', 'oz']);

export interface DisplayQuantity {
  /** e.g. "1½", "250", "0.5". Empty when `notes` has 'pinch'. */
  amount: string;
  unit: DisplayUnit;
  /** The value before rounding, in `unit`. */
  exactValue: number;
  notes: ConversionNote[];
}

/** Converts and formats in one step, as the recipe page shows it. */
export function formatQuantity(
  quantityBase: number,
  baseUnit: BaseUnit,
  targetSystem: UnitSystem,
  ingredientDensity?: number | null,
): DisplayQuantity {
  const converted = convert(quantityBase, baseUnit, targetSystem, ingredientDensity);
  const notes = [...converted.notes];

  if (converted.unit === 'piece') {
    const { value, rounded } = roundPieces(converted.value);
    if (rounded) notes.push('piece-rounded');
    return { amount: formatFraction(value), unit: 'piece', exactValue: converted.value, notes };
  }
  if (notes.includes('pinch')) {
    return { amount: '', unit: converted.unit, exactValue: converted.value, notes };
  }
  const amount = DECIMAL_UNITS.has(converted.unit)
    ? formatDecimal(converted.value)
    : formatFraction(converted.value);
  return { amount, unit: converted.unit, exactValue: converted.value, notes };
}
