import { cx } from '../../lib/content';

const FLAG_COLORS = ['#C0392B', '#F4B400', '#4AA3DF', '#4E8D3A', '#E46A9A', '#6B3FA0', '#F8EBD0'];

interface Props {
  /** Number of flags on the string. */
  count?: number;
  /** How far the string sags, in viewBox units (the box is 1200 wide). */
  sag?: number;
  /** Rotate the colour list so stacked strings don't line up. */
  offset?: number;
  className?: string;
}

/** Point on the quadratic rope from (0, 8) to (1200, 8) with control (600, 8 + 2·sag). */
function rope(t: number, sag: number) {
  const x = 1200 * t;
  const y = 8 + 2 * sag * t * (1 - t) * 2;
  // Derivative, to tilt each flag with the rope.
  const dy = 4 * sag * (1 - 2 * t);
  return { x, y, angle: (Math.atan2(dy, 1200) * 180) / Math.PI };
}

/**
 * Banderitas: the string of triangle flags hung over every fiesta street.
 * Decorative only. The flags sway gently unless the user prefers reduced motion.
 */
export function Banderitas({ count = 18, sag = 26, offset = 0, className }: Props) {
  const flags = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return { ...rope(t, sag), color: FLAG_COLORS[(i + offset) % FLAG_COLORS.length] ?? '#F4B400' };
  });
  return (
    <svg
      viewBox={`0 0 1200 ${sag + 66}`}
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      className={cx('pointer-events-none block h-auto min-h-14 w-full', className)}
    >
      <path
        d={`M0 8Q600 ${8 + 2 * sag} 1200 8`}
        fill="none"
        stroke="#3B2A20"
        strokeOpacity="0.75"
        strokeWidth="2.5"
      />
      {flags.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.angle})`}>
          <g
            className="animate-sway"
            style={{ animationDelay: `${-(i % 5) * 0.7}s`, animationDuration: `${3.5 + (i % 3)}s` }}
          >
            <path d="M-22 0H22L0 52Z" fill={f.color} />
            <path d="M0 0H22L0 52Z" fill="#000" fillOpacity="0.12" />
            <path d="M-22 0H22" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" />
          </g>
        </g>
      ))}
    </svg>
  );
}
