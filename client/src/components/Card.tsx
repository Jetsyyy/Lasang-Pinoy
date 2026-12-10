import type { HTMLAttributes } from 'react';
import { cx } from '../lib/content';

/** Wavy banana-leaf edge used along the top of recipe cards. */
export function LeafEdge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cx('block h-3.5 w-full', className)}
    >
      <path
        d="M0 0H260V6Q245 14 230 6T200 6T170 6T140 6T110 6T80 6T50 6T20 6T0 6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Card({
  leaf = false,
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { leaf?: boolean }) {
  return (
    <div
      className={cx(
        'overflow-hidden rounded-[var(--radius-card)] bg-niyog-50 shadow-[var(--shadow-card)]',
        className,
      )}
      {...rest}
    >
      {leaf && <LeafEdge className="text-pandan" />}
      {children}
    </div>
  );
}
