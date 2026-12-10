import { cx } from '../../lib/content';

/** A five-point parol (Christmas star lantern) with tassels. */
export function Parol({ color = '#F4B400', className }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 150" aria-hidden="true" className={cx('block animate-parol', className)}>
      <path d="M50 0v14" stroke="#E5D6BC" strokeWidth="1.5" />
      <path
        d="M50 14l10 26 28 2-22 17 8 27-24-16-24 16 8-27-22-17 28-2Z"
        fill={color}
        stroke="#fff"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
      <circle cx="50" cy="54" r="12" fill="#FFF6D8" />
      <circle cx="50" cy="54" r="12" fill="none" stroke={color} strokeWidth="2" />
      <g stroke={color} strokeWidth="3" strokeLinecap="round">
        <path d="M38 84q-4 24 2 52M50 74q0 30 0 66M62 84q4 24-2 52" fill="none" />
      </g>
    </svg>
  );
}
