/** Pure helpers for the scroll-driven 3D hero. No three.js imports, so they're cheap to test. */

export type Vec3 = [number, number, number];

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const lerpVec = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** Ease in and out (smoothstep), so motion starts and settles gently. */
export const ease = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

/**
 * How far the visitor has scrolled through a pinned section, 0 at its top, 1 when its end
 * reaches the bottom of the screen.
 */
export function sectionProgress(top: number, height: number, viewport: number): number {
  const travel = height - viewport;
  if (travel <= 0) return top < 0 ? 1 : 0;
  return clamp01(-top / travel);
}

/** Camera path: high over the bilao at first, then down to the table as the photos rise. */
export function cameraAt(p: number): { position: Vec3; target: Vec3 } {
  const t = ease(p);
  return {
    // Aimed left of the bilao so it sits in the right half, clear of the headline.
    position: lerpVec([-1.4, 6.2, 5.6], [-0.6, 2.2, 7.2], t),
    target: lerpVec([-2.1, 0, 0.3], [-1.1, 1.4, 0], t),
  };
}

/**
 * Where photo `i` of `n` sits. Lying in the bilao at p = 0 (scattered, slightly turned); standing
 * in a gentle arc facing the camera at p = 1. Later photos start rising a little later.
 */
export function photoPose(
  i: number,
  n: number,
  p: number,
): { position: Vec3; rotation: Vec3; lift: number } {
  const angle = (i / n) * Math.PI * 2 + 0.4;
  const radius = 0.55 + (i % 3) * 0.42;
  const lying: Vec3 = [Math.cos(angle) * radius, 0.06 + i * 0.012, Math.sin(angle) * radius];
  const span = n > 1 ? i / (n - 1) - 0.5 : 0; // -0.5 … 0.5 across the arc
  const standing: Vec3 = [
    span * 7.6,
    1.35 + Math.cos(span * Math.PI) * 0.35,
    -0.6 - Math.abs(span) * 1.6,
  ];
  const delay = (i / Math.max(n, 1)) * 0.35;
  const lift = ease((p - delay) / 0.65);
  const position = lerpVec(lying, standing, lift);
  // A little arc in the air so photos don't slide straight through each other.
  position[1] += Math.sin(lift * Math.PI) * 0.6;
  const rotation: Vec3 = [
    lerp(-Math.PI / 2, -0.05, lift),
    lerp(0, -span * 0.9, lift),
    lerp(angle * 0.5, 0, lift),
  ];
  return { position, rotation, lift };
}
