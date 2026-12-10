import type { ReactNode } from 'react';
import { useSvgId } from './svgId';

/**
 * A woven bamboo bilao seen from above, drawn in a 200 × 200 box.
 * Use it inside an <svg viewBox="0 0 200 200">; children are drawn on the tray.
 */
export function BilaoTray({ children }: { children?: ReactNode }) {
  const id = useSvgId('bilao');
  const stitches = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <g>
      <defs>
        <pattern
          id={`${id}-weave`}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45 100 100)"
        >
          <rect width="16" height="16" fill="#C99A5B" />
          {/* Basket weave: three strips one way, three the other, swapped below. */}
          <g fill="#E2BF85" stroke="#A97A42" strokeWidth="0.6">
            <rect x="0.3" y="0.3" width="7.4" height="2.4" rx="0.8" />
            <rect x="0.3" y="2.9" width="7.4" height="2.4" rx="0.8" />
            <rect x="0.3" y="5.5" width="7.4" height="2.2" rx="0.8" />
            <rect x="8.3" y="8.3" width="7.4" height="2.4" rx="0.8" />
            <rect x="8.3" y="10.9" width="7.4" height="2.4" rx="0.8" />
            <rect x="8.3" y="13.5" width="7.4" height="2.2" rx="0.8" />
          </g>
          <g fill="#D7AE6E" stroke="#A97A42" strokeWidth="0.6">
            <rect x="8.3" y="0.3" width="2.4" height="7.4" rx="0.8" />
            <rect x="10.9" y="0.3" width="2.4" height="7.4" rx="0.8" />
            <rect x="13.5" y="0.3" width="2.2" height="7.4" rx="0.8" />
            <rect x="0.3" y="8.3" width="2.4" height="7.4" rx="0.8" />
            <rect x="2.9" y="8.3" width="2.4" height="7.4" rx="0.8" />
            <rect x="5.5" y="8.3" width="2.2" height="7.4" rx="0.8" />
          </g>
        </pattern>
        <radialGradient id={`${id}-depth`} cx="45%" cy="40%" r="60%">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#3B2A20" stopOpacity="0.45" />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0D49C" />
          <stop offset="0.5" stopColor="#C99A5B" />
          <stop offset="1" stopColor="#8E6232" />
        </linearGradient>
      </defs>
      <ellipse cx="104" cy="108" rx="96" ry="94" fill="#000" fillOpacity="0.28" />
      <circle cx="100" cy="100" r="94" fill={`url(#${id}-weave)`} />
      <circle cx="100" cy="100" r="94" fill={`url(#${id}-depth)`} />
      <circle cx="100" cy="100" r="91" fill="none" stroke={`url(#${id}-rim)`} strokeWidth="9" />
      <g stroke="#C0392B" strokeWidth="2.2" strokeLinecap="round">
        {stitches.map((deg) => (
          <path key={deg} d="M100 5.5v8" transform={`rotate(${deg} 100 100)`} />
        ))}
      </g>
      {children}
    </g>
  );
}

/** Two square-cut banana leaves laid on the tray, like a real bilao service. */
export function LeafLiner({ rotate = -12 }: { rotate?: number }) {
  const id = useSvgId('leaf');
  const veins = Array.from({ length: 13 }, (_, i) => 42 + i * 9.5);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7DBA48" />
          <stop offset="0.5" stopColor="#4E9A2E" />
          <stop offset="1" stopColor="#2F6B1E" />
        </linearGradient>
      </defs>
      <g transform={`rotate(${rotate + 24} 100 100)`}>
        <rect x="36" y="36" width="128" height="128" rx="10" fill="#3B7A24" />
      </g>
      <g transform={`rotate(${rotate} 100 100)`}>
        <rect x="32" y="32" width="136" height="136" rx="10" fill={`url(#${id}-g)`} />
        <g stroke="#fff" strokeOpacity="0.18" strokeWidth="1.2">
          {veins.map((x) => (
            <path key={x} d={`M${x} 34V166`} />
          ))}
        </g>
        <path d="M100 32V168" stroke="#2F5722" strokeOpacity="0.35" strokeWidth="3" />
        <rect
          x="32"
          y="32"
          width="136"
          height="136"
          rx="10"
          fill="none"
          stroke="#2F5722"
          strokeOpacity="0.4"
          strokeWidth="2"
        />
      </g>
    </g>
  );
}
