import { cx } from '../../lib/content';

/** A bahay kubo (nipa hut) on stilts, drawn flat. */
export function BahayKubo({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 220 180"
      aria-hidden="true"
      className={cx('block', className)}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <g stroke="#5A3722" strokeWidth="6">
        <path d="M40 120v56M100 120v56M160 120v56M190 120v56" />
      </g>
      <rect x="30" y="96" width="170" height="34" fill="#D9B46E" />
      <g stroke="#B48A4F" strokeWidth="2">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M${36 + i * 10.5} 98v30`} />
        ))}
      </g>
      <rect x="92" y="102" width="34" height="28" fill="#5A3722" />
      <rect x="140" y="102" width="34" height="18" fill="#6B4329" />
      <path d="M8 100L110 22L212 100Z" fill="#C9A15B" />
      <g stroke="#A97A42" strokeWidth="2" fill="none">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${18 + i * 22} 98L110 ${26 + i}`} />
        ))}
      </g>
      <path d="M8 100L110 22L212 100" stroke="#8E6232" strokeWidth="5" fill="none" />
      <g stroke="#E2BF85" strokeWidth="3" strokeLinecap="round">
        {Array.from({ length: 20 }, (_, i) => (
          <path key={i} d={`M${10 + i * 10.3} 100l-2 ${6 + (i % 3) * 3}`} />
        ))}
      </g>
    </svg>
  );
}

/** Sky with sun rays and soft clouds. Fills its positioned parent. */
export function Sky({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cx('pointer-events-none absolute inset-0', className)}
      style={{
        background:
          'radial-gradient(40% 50% at 85% 0%, rgb(255 244 200 / 0.95), transparent 70%),' +
          'repeating-conic-gradient(from 200deg at 85% -5%, rgb(255 255 255 / 0.12) 0 4deg, transparent 4deg 12deg),' +
          'linear-gradient(180deg, #4AA3DF 0%, #8CCBF0 55%, #DFF1FB 100%)',
      }}
    >
      <svg
        viewBox="0 0 1200 300"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-10 w-full"
      >
        <g fill="#fff" fillOpacity="0.85">
          <ellipse cx="180" cy="80" rx="90" ry="26" />
          <ellipse cx="240" cy="66" rx="60" ry="30" />
          <ellipse cx="760" cy="120" rx="110" ry="24" />
          <ellipse cx="820" cy="104" rx="60" ry="28" />
          <ellipse cx="1040" cy="60" rx="70" ry="20" />
        </g>
      </svg>
    </div>
  );
}

/** Tall grass along the bottom edge of a scene. */
export function Grass({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 80"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cx('pointer-events-none block w-full', className)}
    >
      <path
        d="M0 80V40l20-26 10 28 18-34 12 32 22-22 8 24 20-30 14 30 16-20 12 22 24-32 10 30 18-24 14 26 20-28 12 28 18-20 16 24 22-30 10 28 20-26 14 30 18-22 12 24 24-30 10 28 18-24 16 28 20-26 12 26 22-32 12 30 16-20 14 24 20-28 10 28 22-24 14 26 18-30 12 30 20-22 14 24 24-28 10 26 18-26 16 30 20-24 12 26 22-30 12 28 16-22 14 26 20-28 10 28 22-26 14 28 18-30 12 30 20-24 14 26 18-26 16 28 20-30 V80Z"
        fill="#4E8D3A"
      />
      <path d="M0 80V58q300-16 600 0t600 0V80Z" fill="#3C6E2C" />
    </svg>
  );
}

/** A lake with a mountain behind and coconut palms, seen through a window. */
export function LakeView({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cx('block', className)}
    >
      <defs>
        <linearGradient id="lake-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4AA3DF" />
          <stop offset="1" stopColor="#CDE9F8" />
        </linearGradient>
        <linearGradient id="lake-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6FB9E4" />
          <stop offset="1" stopColor="#2F7FB5" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#lake-sky)" />
      <circle cx="310" cy="70" r="26" fill="#FFE9A8" />
      <path d="M0 190L90 120L150 150L230 80L330 160L400 130V200H0Z" fill="#5E8F6B" />
      <path d="M0 200L120 160L200 185L300 150L400 175V210H0Z" fill="#3F7A4E" />
      <rect y="200" width="400" height="100" fill="url(#lake-water)" />
      <g stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round">
        <path d="M40 228h40M150 246h60M260 232h50M90 270h50M300 280h40" />
      </g>
      <path d="M0 300V262q60-14 120 0V300Z" fill="#4E8D3A" />
      <g>
        <path d="M60 268q-6-60 8-110" stroke="#7A5230" strokeWidth="6" fill="none" />
        <g fill="#3C6E2C">
          <path d="M68 158q-40-4-56 20q30-14 56-16Z" />
          <path d="M68 158q30-24 62-8q-34-2-62 12Z" />
          <path d="M68 158q-14-30-44-34q26 12 40 38Z" />
          <path d="M68 158q20-30 50-30q-30 8-46 34Z" />
          <path d="M68 158q-30 10-38 44q14-30 40-40Z" />
        </g>
      </g>
    </svg>
  );
}
