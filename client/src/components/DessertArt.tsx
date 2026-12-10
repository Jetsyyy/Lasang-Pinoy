import { cx } from '../lib/content';

/** Tint per category, so placeholders still help tell desserts apart. */
const TINTS: Record<string, { bg: string; fill: string }> = {
  kakanin: { bg: '#EEF4E6', fill: '#F3E7C4' },
  frozen: { bg: '#E9F3F8', fill: '#B99AE0' },
  baked: { bg: '#F6EBDD', fill: '#C98C55' },
  minatamis: { bg: '#FDF3DA', fill: '#FFF6E2' },
  steamed: { bg: '#FDF1D3', fill: '#F4B400' },
  fried: { bg: '#FBE9D7', fill: '#E3A35B' },
};
const FALLBACK = { bg: '#F2ECF8', fill: '#8457BD' };

/**
 * Local SVG placeholder: a bilao (woven tray) with a dessert-coloured centre.
 * Real photos replace this once recipes are cooked and photographed.
 */
export function DessertArt({
  category,
  label,
  className,
}: {
  category: string;
  /** Accessible description; omit when the art is decorative. */
  label?: string;
  className?: string;
}) {
  const tint = TINTS[category] ?? FALLBACK;
  return (
    <div
      className={cx('flex items-center justify-center', className)}
      style={{ background: tint.bg }}
    >
      <svg
        viewBox="0 0 140 140"
        className="h-[78%] max-h-40 w-auto"
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        <circle cx="70" cy="70" r="62" fill="#E9D6B4" stroke="#A47148" strokeWidth="5" />
        <circle
          cx="70"
          cy="70"
          r="52"
          fill="none"
          stroke="#C9A97A"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <circle cx="70" cy="70" r="34" fill={tint.fill} />
        <circle
          cx="70"
          cy="70"
          r="34"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.45"
          strokeWidth="3"
          strokeDasharray="4 6"
        />
      </svg>
    </div>
  );
}
