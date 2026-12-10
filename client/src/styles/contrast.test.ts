import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/** Reads the color tokens straight from the @theme block, so this test can't drift. */
const css = readFileSync(path.join(__dirname, 'index.css'), 'utf8');
const tokens = Object.fromEntries(
  [...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]),
) as Record<string, string>;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const WHITE = '#ffffff';
const t = (name: string): string => {
  const v = tokens[name];
  if (!v) throw new Error(`Unknown token --color-${name}`);
  return v;
};

/** A translucent color (e.g. `text-capiz/70`) as it actually renders over a solid background. */
function over(fg: string, bg: string, alpha: number): string {
  const ch = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return (
    '#' +
    [1, 3, 5]
      .map((i) => Math.round(ch(fg, i) * alpha + ch(bg, i) * (1 - alpha)))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Every text/background pair the UI uses for normal-size text. AA needs 4.5:1. */
const TEXT_PAIRS: [string, string, string][] = [
  ['kape on niyog', t('kape'), t('niyog')],
  ['kape on niyog-50', t('kape'), t('niyog-50')],
  ['kape on niyog-200', t('kape'), t('niyog-200')],
  ['kape-muted on niyog', t('kape-muted'), t('niyog')],
  ['kape-muted on niyog-50', t('kape-muted'), t('niyog-50')],
  ['latik-700 on niyog', t('latik-700'), t('niyog')],
  ['ube on niyog', t('ube'), t('niyog')],
  ['ube-700 on ube-50', t('ube-700'), t('ube-50')],
  ['white on ube', WHITE, t('ube')],
  ['white on ube-700', WHITE, t('ube-700')],
  ['kape on mangga', t('kape'), t('mangga')],
  ['kape on mangga-100', t('kape'), t('mangga-100')],
  ['pandan-800 on pandan-50', t('pandan-800'), t('pandan-50')],
  ['white on pandan-700', WHITE, t('pandan-700')],
  ['white on pandan-800', WHITE, t('pandan-800')],
  ['white on latik-700', WHITE, t('latik-700')],
  ['white on kape', WHITE, t('kape')],
  ['mangga-200 on kape', t('mangga-200'), t('kape')],
  ['niyog on kape', t('niyog'), t('kape')],
  // Fiesta surfaces: wood, banana leaf, signboards.
  ['niyog on kahoy', t('niyog'), t('kahoy')],
  ['mangga on kahoy', t('mangga'), t('kahoy')],
  ['mangga-200 on kahoy', t('mangga-200'), t('kahoy')],
  ['white on dahon', WHITE, t('dahon')],
  ['mangga on dahon', t('mangga'), t('dahon')],
  ['mangga-200 on dahon', t('mangga-200'), t('dahon')],
  ['white on gumamela', WHITE, t('gumamela')],
  ['kape on langit-50', t('kape'), t('langit-50')],
  ['ube-700 on langit-50', t('ube-700'), t('langit-50')],
  // Fiesta bands on the home page.
  ['kape on mangga (band)', t('kape'), t('mangga')],
  ['kape on dayap', t('kape'), t('dayap')],
  ['kape on langit', t('kape'), t('langit')],
  ['kape on dalandan', t('kape'), t('dalandan')],
  ['capiz on rosas-800', t('capiz'), t('rosas-800')],
  ['mangga-200 on rosas-800', t('mangga-200'), t('rosas-800')],
  ['capiz on ube', t('capiz'), t('ube')],
  ['capiz/85 on ube', over(t('capiz'), t('ube'), 0.85), t('ube')],
  ['mangga-200 on ube', t('mangga-200'), t('ube')],
  // Immersive night surfaces (gabi). The glow only lightens a few corners slightly; gabi-700
  // stands in for the lightest point.
  ['capiz on gabi', t('capiz'), t('gabi')],
  ['capiz on gabi-700', t('capiz'), t('gabi-700')],
  ['capiz/80 on gabi-700', over(t('capiz'), t('gabi-700'), 0.8), t('gabi-700')],
  ['capiz/70 on gabi-700', over(t('capiz'), t('gabi-700'), 0.7), t('gabi-700')],
  ['mangga on gabi-700', t('mangga'), t('gabi-700')],
  ['mangga-200 on gabi-700', t('mangga-200'), t('gabi-700')],
  ['gabi on capiz', t('gabi'), t('capiz')],
  ['kape on mangga (hero button)', t('kape'), t('mangga')],
];

describe('WCAG AA contrast for text', () => {
  it.each(TEXT_PAIRS)('%s ≥ 4.5:1', (_name, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('documents why mangga, latik and pandan are not used as small text on niyog', () => {
    expect(contrast(t('mangga'), t('niyog'))).toBeLessThan(4.5);
    expect(contrast(t('latik'), t('niyog'))).toBeLessThan(4.5);
    expect(contrast(t('pandan'), t('niyog'))).toBeLessThan(4.5);
  });
});
