import { useEffect, useRef } from 'react';

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, summary';

/**
 * A warm ring that trails the mouse, swells over links and buttons, and throws a few sparks on
 * click. The system cursor stays visible underneath, so nothing about pointing changes.
 * Mouse only; off for prefers-reduced-motion.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const r = ring.current;
    const d = dot.current;
    if (!r || !d) return;
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches)
      return;

    const pos = { x: -100, y: -100 };
    const lag = { x: -100, y: -100 };
    let frame = 0;
    let shown = false;

    const loop = () => {
      lag.x += (pos.x - lag.x) * 0.18;
      lag.y += (pos.y - lag.y) * 0.18;
      r.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0) translate(-50%, -50%)`;
      d.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!shown) {
        shown = true;
        r.style.opacity = d.style.opacity = '1';
      }
      const hot = e.target instanceof Element && !!e.target.closest(INTERACTIVE);
      r.dataset.hot = hot ? 'true' : 'false';
    };
    const leave = () => {
      shown = false;
      r.style.opacity = d.style.opacity = '0';
    };
    const click = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      for (let i = 0; i < 8; i++) {
        const s = document.createElement('span');
        const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 18 + Math.random() * 16;
        s.className = 'cursor-spark';
        s.style.left = `${e.clientX}px`;
        s.style.top = `${e.clientY}px`;
        s.style.setProperty('--dx', `${Math.cos(a) * dist}px`);
        s.style.setProperty('--dy', `${Math.sin(a) * dist}px`);
        document.body.appendChild(s);
        window.setTimeout(() => s.remove(), 600);
      }
    };

    frame = requestAnimationFrame(loop);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', click);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', click);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-[60]">
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
