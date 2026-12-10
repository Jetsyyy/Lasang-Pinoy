import { useEffect, useRef } from 'react';
import { scrollMotion } from './smoothScroll';

/** Confetti-coloured sparks for fiesta sections: rosas, mangga, dayap, langit, dalandan, ube. */
const FIESTA_RGB = [
  '255,92,150',
  '255,200,40',
  '170,230,80',
  '70,190,255',
  '255,160,50',
  '170,120,255',
];

/**
 * Sparks drifting up from an unseen uling, behind a dark section's content
 * (the section needs `relative isolate`). They rush upward
 * while you scroll. Decorative; paused off screen; off for prefers-reduced-motion.
 */
export function Embers({
  density = 1,
  fiesta = false,
}: {
  density?: number;
  /** Multicolour fiesta sparks instead of warm uling embers. */
  fiesta?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const count = Math.round(Math.min(70, (w * h) / 18000) * density);
    const sparks = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.6,
      v: 12 + Math.random() * 28,
      phase: Math.random() * 6.28,
      heat: Math.random(),
      rgb: FIESTA_RGB[Math.floor(Math.random() * FIESTA_RGB.length)] ?? '255,200,40',
    }));

    let visible = false;
    let frame = 0;
    let last = performance.now();
    let boost = 1;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      boost += (1 + Math.min(Math.abs(scrollMotion.velocity) / 8, 5) - boost) * 0.1;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const s of sparks) {
        s.y -= s.v * dt * boost;
        s.x += Math.sin(now / 900 + s.phase) * 8 * dt;
        if (s.y < -10) {
          s.y = h + 10;
          s.x = Math.random() * w;
        }
        const fade = Math.min(1, s.y / (h * 0.35)); // cool off near the top
        const flick = 0.6 + Math.sin(now / 120 + s.phase * 7) * 0.4;
        const a = fade * flick * 0.9;
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
        if (fiesta) {
          g.addColorStop(0, `rgba(${s.rgb},${a})`);
          g.addColorStop(1, `rgba(${s.rgb},0)`);
        } else {
          g.addColorStop(0, `rgba(255,${190 + s.heat * 50},${90 + s.heat * 60},${a})`);
          g.addColorStop(1, 'rgba(255,120,30,0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (visible) frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);
    window.addEventListener('resize', resize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [density, fiesta]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full print:hidden"
    />
  );
}
