import type { Language, RecipeCard } from '@lasang-pinoy/shared';

/** Picks the Filipino text when the reader chose Filipino and it exists; otherwise English. */
export function pick(lang: string, en: string, fil: string | null | undefined): string;
export function pick(
  lang: string,
  en: string | null | undefined,
  fil: string | null | undefined,
): string | null;
export function pick(
  lang: string,
  en: string | null | undefined,
  fil: string | null | undefined,
): string | null {
  return (lang as Language) === 'fil' && fil ? fil : (en ?? null);
}

/** "Calasiao, Pangasinan" · "Laguna" · "Bicol Region" · null (nationwide). */
export function placeLabel(recipe: Pick<RecipeCard, 'province' | 'locality'>): string | null {
  const parts = [recipe.locality, recipe.province?.name].filter(Boolean);
  // "Baguio City, Benguet" reads better than repeating; keep both when both exist.
  return parts.length ? parts.join(', ') : null;
}

/** Minutes → { h, m } for "1 hr 30 min". */
export function splitMinutes(total: number): { h: number; m: number } {
  return { h: Math.floor(total / 60), m: total % 60 };
}

/** Seconds → "40:00" or "1:05:00". */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(h ? 2 : 1, '0');
  const ss = String(sec).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
