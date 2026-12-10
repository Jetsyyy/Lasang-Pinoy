import { useRef, type PointerEvent } from 'react';
import { cx } from '../../lib/content';

/**
 * A little paper sticker you can peel and drag around (mouse or finger). Pure decoration, so
 * it is hidden from screen readers; keep to about three per page.
 */
export function Sticker({
  children,
  className,
  tilt = -6,
  tone = 'mangga',
}: {
  children: string;
  className?: string;
  tilt?: number;
  /** Paper colour; pick one that stands out from the section behind it. */
  tone?: 'mangga' | 'rosas' | 'langit' | 'dayap' | 'capiz';
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const offset = useRef({ x: 0, y: 0 });

  const place = (lifted: boolean) => {
    const el = ref.current;
    if (!el) return;
    const { x, y } = offset.current;
    el.style.transform = `translate(${x}px, ${y}px) rotate(${tilt + (lifted ? 4 : 0)}deg) scale(${lifted ? 1.08 : 1})`;
  };
  const down = (e: PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.current.x, oy: offset.current.y };
    place(true);
  };
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (!d) return;
    offset.current = { x: d.ox + e.clientX - d.x, y: d.oy + e.clientY - d.y };
    place(true);
  };
  const up = () => {
    drag.current = null;
    place(false);
  };

  return (
    <span
      ref={ref}
      aria-hidden="true"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      style={{ transform: `rotate(${tilt}deg)` }}
      className={cx(
        `sticker sticker-${tone} inline-flex cursor-grab touch-none items-center gap-1.5 select-none active:cursor-grabbing print:hidden`,
        className,
      )}
    >
      {children}
    </span>
  );
}
