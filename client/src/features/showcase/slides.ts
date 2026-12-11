/**
 * The home page's dessert showcase: which desserts it shows, in which fiesta colour, and the
 * small pure helpers behind the slider (order, wrap-around, word size). Unit-tested.
 */

/** Fiesta colour bands. `dark` bands carry capiz text, the bright ones kape (see contrast.test.ts). */
export const BANDS = {
  ube: { bg: 'bg-ube', dark: true },
  'rosas-800': { bg: 'bg-rosas-800', dark: true },
  mangga: { bg: 'bg-mangga', dark: false },
  dayap: { bg: 'bg-dayap', dark: false },
  langit: { bg: 'bg-langit', dark: false },
  dalandan: { bg: 'bg-dalandan', dark: false },
} as const;
export type Band = keyof typeof BANDS;

/** Ingredient pieces drawn around the dessert (see Floaters.tsx). */
export type Floater = 'pandan' | 'niyog' | 'sago' | 'mais' | 'saging' | 'ube' | 'pinipig';

export interface ShowcaseEntry {
  slug: string;
  band: Band;
  floaters: readonly Floater[];
}

/** Curated in this order. Desserts that aren't published yet are skipped. */
export const SHOWCASE: readonly ShowcaseEntry[] = [
  { slug: 'ube-halaya', band: 'ube', floaters: ['ube', 'niyog', 'ube'] },
  { slug: 'buko-pandan', band: 'dayap', floaters: ['pandan', 'niyog', 'pandan'] },
  { slug: 'taho', band: 'langit', floaters: ['sago', 'sago', 'sago'] },
  { slug: 'sorbetes', band: 'rosas-800', floaters: ['ube', 'mais', 'niyog'] },
  { slug: 'mais-con-yelo', band: 'mangga', floaters: ['mais', 'pinipig', 'mais'] },
  { slug: 'turon', band: 'dalandan', floaters: ['saging', 'pandan', 'saging'] },
];

/** The Dessert of the Day gets this when it isn't one of the curated desserts. */
export const DEFAULT_ENTRY: Omit<ShowcaseEntry, 'slug'> = {
  band: 'mangga',
  floaters: ['niyog', 'pandan', 'pinipig'],
};

export interface Slide<T> extends ShowcaseEntry {
  recipe: T;
  isDessertOfTheDay: boolean;
}

/**
 * Slides in order: the Dessert of the Day first (in its curated colour when it has one), then
 * the curated desserts that exist, without repeating the day's dessert.
 */
export function buildSlides<T extends { slug: string }>(
  recipes: readonly T[],
  dessertOfTheDay: T | null | undefined,
  entries: readonly ShowcaseEntry[] = SHOWCASE,
): Slide<T>[] {
  const bySlug = new Map(recipes.map((r) => [r.slug, r]));
  const slides: Slide<T>[] = [];
  if (dessertOfTheDay) {
    const entry = entries.find((e) => e.slug === dessertOfTheDay.slug);
    slides.push({
      ...DEFAULT_ENTRY,
      ...entry,
      slug: dessertOfTheDay.slug,
      recipe: dessertOfTheDay,
      isDessertOfTheDay: true,
    });
  }
  for (const entry of entries) {
    const recipe = bySlug.get(entry.slug);
    if (!recipe || entry.slug === dessertOfTheDay?.slug) continue;
    slides.push({ ...entry, recipe, isDessertOfTheDay: false });
  }
  return slides;
}

/** Index after moving by `step`, wrapping around both ends. */
export function wrapIndex(index: number, step: number, count: number): number {
  if (count <= 0) return 0;
  return (((index + step) % count) + count) % count;
}

/**
 * Font size for the giant name behind the dessert, so long names ("Brazo de Mercedes") still
 * fit on one line, and short ones ("Taho") are wide enough to show on both sides of it.
 */
export function wordSize(name: string): string {
  const chars = Math.max(name.trim().length, 4);
  const vw = Math.min(26, Math.round((165 / chars) * 10) / 10);
  return `${vw}vw`;
}

/** "03 / 07" */
export function counterLabel(index: number, count: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(index + 1)} / ${pad(count)}`;
}

/**
 * CSS mask that fades the sides where a cut-out runs off its original photo, so a plate cut
 * straight by the camera's frame melts into the band instead of ending in a hard line.
 */
export function edgeMask(
  edges: readonly ('top' | 'right' | 'bottom' | 'left')[],
): string | undefined {
  if (edges.length === 0) return undefined;
  const to = { top: 'to bottom', right: 'to left', bottom: 'to top', left: 'to right' } as const;
  return edges.map((e) => `linear-gradient(${to[e]}, transparent 0%, #000 22%)`).join(', ');
}
