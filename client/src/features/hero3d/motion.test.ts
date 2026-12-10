import { describe, expect, it } from 'vitest';
import { cameraAt, clamp01, ease, lerp, photoPose, sectionProgress } from './motion';

describe('hero motion helpers', () => {
  it('clamps and eases between 0 and 1', () => {
    expect(clamp01(-2)).toBe(0);
    expect(clamp01(3)).toBe(1);
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.5)).toBeCloseTo(0.5);
    expect(lerp(2, 4, 0.25)).toBe(2.5);
  });

  it('measures progress through a pinned section', () => {
    expect(sectionProgress(0, 2000, 800)).toBe(0);
    expect(sectionProgress(-600, 2000, 800)).toBe(0.5);
    expect(sectionProgress(-5000, 2000, 800)).toBe(1);
    expect(sectionProgress(100, 2000, 800)).toBe(0);
    // A section no taller than the screen has nothing to scroll through.
    expect(sectionProgress(-1, 800, 800)).toBe(1);
  });

  it('moves the camera from above the bilao down toward the table', () => {
    const start = cameraAt(0);
    const end = cameraAt(1);
    expect(start.position[1]).toBeGreaterThan(end.position[1]);
    expect(end.target[1]).toBeGreaterThan(start.target[1]);
  });

  it('lays photos flat at the start and stands them up at the end', () => {
    for (let i = 0; i < 7; i++) {
      const flat = photoPose(i, 7, 0);
      expect(flat.lift).toBe(0);
      expect(flat.rotation[0]).toBeCloseTo(-Math.PI / 2);
      const up = photoPose(i, 7, 1);
      expect(up.lift).toBe(1);
      expect(up.position[1]).toBeGreaterThan(1);
    }
  });

  it('spreads standing photos left to right in order', () => {
    const xs = Array.from({ length: 5 }, (_, i) => photoPose(i, 5, 1).position[0]);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });
});
