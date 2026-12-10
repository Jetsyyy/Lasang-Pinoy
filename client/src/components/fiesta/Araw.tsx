import { cx } from '../../lib/content';

/** A hand-drawn mangga sun, the small flourish next to big script titles. */
export function Araw({ className }: { className?: string }) {
  const rays = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={cx('block', className)}>
      <g fill="#F4B400">
        {rays.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 50 50)`}>
            <path d="M50 2l5 22h-10z" />
            <path d="M42 8l3 16h-4zM58 8l1 16h-4z" opacity="0.85" />
          </g>
        ))}
        <circle cx="50" cy="50" r="20" />
      </g>
      <circle cx="44" cy="44" r="7" fill="#fff" fillOpacity="0.35" />
    </svg>
  );
}
