import { useRef, type KeyboardEvent } from 'react';
import { cx } from '../lib/content';

export interface Segment<T extends string | number> {
  value: T;
  label: string;
  /** Spoken label when the visible one is a symbol, e.g. "½×". */
  ariaLabel?: string;
}

/**
 * Radio group with roving focus: Tab enters once, arrow keys move and select.
 * Follows the WAI-ARIA radio group pattern.
 */
export function SegmentedControl<T extends string | number>({
  label,
  segments,
  value,
  onChange,
  variant = 'pill',
  className,
}: {
  label: string;
  segments: Segment<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** `onDark`: hairline pill for dark surfaces (header). */
  variant?: 'pill' | 'square' | 'onDark';
  className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = segments.findIndex((s) => s.value === value);
  const focusIndex = selectedIndex === -1 ? 0 : selectedIndex;

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let next: number | undefined;
    if (delta) next = (index + delta + segments.length) % segments.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = segments.length - 1;
    if (next === undefined) return;
    e.preventDefault();
    const seg = segments[next];
    if (!seg) return;
    onChange(seg.value);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(
        variant === 'pill'
          ? 'flex rounded-full bg-niyog-200 p-1'
          : variant === 'onDark'
            ? 'flex rounded-full border border-white/20 p-0.5'
            : 'flex gap-1.5',
        className,
      )}
    >
      {segments.map((seg, i) => {
        const checked = seg.value === value;
        return (
          <button
            key={String(seg.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={seg.ariaLabel}
            tabIndex={i === focusIndex ? 0 : -1}
            onClick={() => onChange(seg.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cx(
              'min-h-11 font-semibold transition-colors',
              variant === 'onDark'
                ? cx(
                    'min-h-10 flex-1 rounded-full px-3 text-xs tracking-[0.15em]',
                    checked ? 'bg-capiz text-gabi' : 'text-capiz/80 hover:text-white',
                  )
                : variant === 'pill'
                  ? cx(
                      'flex-1 rounded-full px-3 text-sm',
                      checked ? 'bg-kape text-white' : 'text-kape hover:bg-niyog-300/60',
                    )
                  : cx(
                      'min-w-11 rounded-2xl border-[1.5px] px-2 text-sm',
                      checked
                        ? 'border-ube bg-ube text-white'
                        : 'border-niyog-300 bg-niyog-50 text-kape hover:border-ube',
                    ),
            )}
          >
            {seg.label}
          </button>
        );
      })}
    </div>
  );
}
