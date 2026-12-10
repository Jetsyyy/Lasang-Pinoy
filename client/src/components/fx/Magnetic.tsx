import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cx } from '../../lib/content';

/**
 * Pulls its child a few pixels toward the mouse, like a button leaning in to be pressed.
 * Mouse only; still for touch and prefers-reduced-motion.
 */
export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <span
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={cx(
        'inline-flex transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]',
        className,
      )}
    >
      {children}
    </span>
  );
}
