import type { CSSProperties } from 'react';
import { cx } from '../../lib/content';

interface Leaf {
  left: string;
  size: number;
  dur: number;
  delay: number;
  drift: number;
  spin: number;
  blur?: boolean;
}

/** Fixed positions, so the scene is the same on every render (no layout shift, no hydration noise). */
const LEAVES: Leaf[] = [
  { left: '4%', size: 34, dur: 16, delay: -2, drift: 60, spin: 320 },
  { left: '15%', size: 22, dur: 13, delay: -9, drift: -40, spin: -260 },
  { left: '27%', size: 70, dur: 19, delay: -5, drift: 80, spin: 200, blur: true },
  { left: '41%', size: 26, dur: 15, delay: -12, drift: 50, spin: 380 },
  { left: '58%', size: 30, dur: 17, delay: -1, drift: -70, spin: -300 },
  { left: '70%', size: 20, dur: 12, delay: -7, drift: 40, spin: 280 },
  { left: '82%', size: 84, dur: 21, delay: -14, drift: -60, spin: -180, blur: true },
  { left: '92%', size: 28, dur: 14, delay: -4, drift: -30, spin: 340 },
];

function LeafShape({ shade }: { shade: number }) {
  const fill = ['#5E9E3A', '#7DB547', '#3F7E2A'][shade % 3];
  return (
    <svg viewBox="0 0 40 24" className="block size-full">
      <path d="M2 12C10 0 30 0 38 12C30 24 10 24 2 12Z" fill={fill} />
      <path d="M3 12H37" stroke="#2F5722" strokeOpacity="0.6" strokeWidth="1" />
      <path
        d="M10 12l-3-5M16 12l-3-6M22 12l-2-6M28 12l-2-5M10 12l-3 5M16 12l-3 6M22 12l-2 6M28 12l-2 5"
        stroke="#fff"
        strokeOpacity="0.25"
        strokeWidth="0.8"
      />
    </svg>
  );
}

/** Leaves drifting down through a scene. Purely decorative; hidden under reduced motion. */
export function FallingLeaves({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden print:hidden',
        className,
      )}
    >
      {LEAVES.map((l, i) => (
        <span
          key={i}
          className={cx('animate-leaf absolute top-[8%]', l.blur && 'blur-[3px]')}
          style={
            {
              left: l.left,
              width: l.size,
              height: l.size * 0.6,
              '--dur': `${l.dur}s`,
              '--delay': `${l.delay}s`,
              '--drift': `${l.drift}px`,
              '--spin': `${l.spin}deg`,
            } as CSSProperties
          }
        >
          <LeafShape shade={i} />
        </span>
      ))}
    </div>
  );
}
