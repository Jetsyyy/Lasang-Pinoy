import Lenis from 'lenis';

/** Shared scroll speed (px per frame, smoothed) for effects like embers. 0 when still. */
export const scrollMotion = { velocity: 0 };

let lenis: Lenis | null = null;

/**
 * Smooth, weighted scrolling for mouse and trackpad. Touch keeps the phone's own scrolling, and
 * prefers-reduced-motion turns it off. Returns a cleanup function.
 */
export function startSmoothScroll(): () => void {
  if (
    lenis ||
    !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches
  ) {
    return () => {};
  }
  lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: { offset: -96 } });
  lenis.on('scroll', (l: Lenis) => {
    scrollMotion.velocity = l.velocity;
  });
  return () => {
    lenis?.destroy();
    lenis = null;
    scrollMotion.velocity = 0;
  };
}

/** Jump to the top without animation (new page). */
export function resetScroll(): void {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
}
