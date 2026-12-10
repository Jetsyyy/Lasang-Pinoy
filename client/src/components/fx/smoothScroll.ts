import type Lenis from 'lenis';

/** Shared scroll speed (px per frame, smoothed) for effects like embers. 0 when still. */
export const scrollMotion = { velocity: 0 };

let lenis: Lenis | null = null;

/**
 * Smooth, weighted scrolling for mouse and trackpad. Touch keeps the phone's own scrolling, and
 * prefers-reduced-motion turns it off. Lenis is downloaded only when it will run, so phones never
 * pay for it. Returns a cleanup function.
 */
export function startSmoothScroll(): () => void {
  if (
    lenis ||
    !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches
  ) {
    return () => {};
  }
  let cancelled = false;
  void import('lenis').then(({ default: Lenis }) => {
    if (cancelled || lenis) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: { offset: -96 } });
    lenis.on('scroll', (l: Lenis) => {
      scrollMotion.velocity = l.velocity;
    });
  });
  return () => {
    cancelled = true;
    lenis?.destroy();
    lenis = null;
    scrollMotion.velocity = 0;
  };
}

/** Jump to the top without animation (new page). */
export function resetScroll(): void {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
}
