import type { CSSProperties } from 'react';
import { cx } from '../../lib/content';

/** Fiesta flag colours, in the order they hang on the string. */
const FIESTA_COLORS = [
  'var(--color-rosas)',
  'var(--color-mangga)',
  'var(--color-dayap)',
  'var(--color-langit)',
  'var(--color-dalandan)',
  'var(--color-ube)',
  'var(--color-capiz)',
] as const;

/**
 * A string of banderitas sagging across the width of its container, each little flag swaying
 * on its own. Decorative (aria-hidden); still under prefers-reduced-motion; not printed.
 */
export function Banderitas({
  count = 24,
  sag = 30,
  offset = 0,
  className,
}: {
  /** Flags on the string. */
  count?: number;
  /** How far (px) the middle of the string hangs below its ends. */
  sag?: number;
  /** Shifts the colour order, so two strings near each other don't match. */
  offset?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cx('pointer-events-none relative print:hidden', className)}
      style={{ height: sag + 44 }}
    >
      <svg
        className="absolute inset-x-0 top-0 w-full overflow-visible"
        height={sag + 4}
        viewBox={`0 0 100 ${sag + 4}`}
        preserveAspectRatio="none"
      >
        <path
          d={`M0 2 Q50 ${2 * sag + 2} 100 2`}
          fill="none"
          stroke="rgb(243 236 223 / 0.55)"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const style = {
          left: `${t * 100}%`,
          top: 2 + 4 * sag * t * (1 - t) - 1,
          background: FIESTA_COLORS[(i + offset) % FIESTA_COLORS.length],
          animationDuration: `${2.6 + ((i * 7) % 5) * 0.35}s`,
          animationDelay: `${-((i * 3) % 7) * 0.3}s`,
        } as CSSProperties;
        return <span key={i} className="banderita" style={style} />;
      })}
    </div>
  );
}
