import { describe, expect, it } from 'vitest';
import en from './en.json';
import fil from './fil.json';

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v as object, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe('translations', () => {
  it('Filipino has exactly the same keys as English', () => {
    expect(keys(fil).sort()).toEqual(keys(en).sort());
  });

  it('keeps the required Filipino microcopy', () => {
    expect(en.status.loading).toBe('Hinahalo pa…');
    expect(en.status.saved).toBe('Sarap! Na-save na.');
    expect(en.notFound.title).toBe('Naku! Naubos na yata ang hinahanap mo.');
  });
});
