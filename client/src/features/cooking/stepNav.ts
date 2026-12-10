/** Reads `?step=` as a 1-based step number, clamped to the recipe's steps. */
export function parseStep(raw: string | null, total: number): number {
  const n = Number.parseInt(raw ?? '', 10);
  if (!Number.isFinite(n) || total < 1) return 1;
  return Math.min(Math.max(n, 1), total);
}

/** Reads `?servings=`; falls back to the recipe's base servings. */
export function parseServings(raw: string | null, base: number): number {
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) && n >= 1 && n <= 100 ? n : base;
}

/**
 * Decides whether a pointer gesture was a horizontal swipe.
 * Returns +1 (next step: swiped left), -1 (previous: swiped right) or 0.
 */
export function swipeDirection(dx: number, dy: number, threshold = 60): -1 | 0 | 1 {
  if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.5) return 0;
  return dx < 0 ? 1 : -1;
}
