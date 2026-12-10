import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cx } from '../lib/content';

const base =
  'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] font-medium transition-colors';

/** A toggle chip for filters. `selected` is announced through aria-pressed. */
export function Chip({
  selected = false,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx(
        base,
        selected
          ? 'border-kape bg-kape text-niyog'
          : 'border-niyog-300 bg-niyog-50 text-kape hover:border-latik-700',
        className,
      )}
      {...rest}
    />
  );
}

export function ChipLink({
  className,
  swatch,
  children,
  ...rest
}: LinkProps & { swatch?: string; children: ReactNode }) {
  return (
    <Link
      className={cx(
        base,
        'border-niyog-300 bg-niyog-50 text-kape hover:border-latik-700',
        className,
      )}
      {...rest}
    >
      {swatch && (
        <span
          aria-hidden="true"
          className="-ml-2 size-7 rounded-full"
          style={{ background: swatch }}
        />
      )}
      {children}
    </Link>
  );
}
