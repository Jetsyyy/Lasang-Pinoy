import { useId } from 'react';
import type { Floater } from './slides';

/** One ingredient piece as a small original SVG (viewBox 100×100). Decorative only. */
export function FloaterShape({ kind }: { kind: Floater }) {
  const id = useId().replace(/:/g, '');
  const g = (name: string) => `${id}-${name}`;
  switch (kind) {
    case 'pandan':
      return (
        <svg viewBox="0 0 100 100" className="size-full">
          <defs>
            <linearGradient id={g('p')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#9fd46a" />
              <stop offset="0.55" stopColor="#4e8d3a" />
              <stop offset="1" stopColor="#2f5722" />
            </linearGradient>
          </defs>
          <path d="M8 92 C30 60 58 30 94 6 C70 40 44 70 14 96 Z" fill={`url(#${g('p')})`} />
          <path
            d="M11 94 C36 66 62 38 92 8"
            stroke="#d9f0b8"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            fill="none"
          />
        </svg>
      );
    case 'niyog':
      return (
        <svg viewBox="0 0 100 100" className="size-full">
          <defs>
            <linearGradient id={g('n')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#efe6d6" />
            </linearGradient>
          </defs>
          <path d="M6 58 C14 26 86 26 94 58 C80 50 20 50 6 58 Z" fill="#5a3a22" />
          <path d="M10 60 C24 46 76 46 90 60 C80 78 20 78 10 60 Z" fill={`url(#${g('n')})`} />
          <path
            d="M22 60 C38 54 62 54 78 60"
            stroke="#ffffff"
            strokeOpacity="0.9"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      );
    case 'sago':
      return (
        <svg viewBox="0 0 100 100" className="size-full">
          <defs>
            <radialGradient id={g('s')} cx="0.35" cy="0.3" r="0.75">
              <stop offset="0" stopColor="#fff7e8" stopOpacity="0.95" />
              <stop offset="0.45" stopColor="#c89a62" stopOpacity="0.75" />
              <stop offset="1" stopColor="#6a4426" stopOpacity="0.9" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="42" fill={`url(#${g('s')})`} />
          <ellipse cx="36" cy="32" rx="12" ry="7" fill="#ffffff" fillOpacity="0.8" />
        </svg>
      );
    case 'mais':
      return (
        <svg viewBox="0 0 100 100" className="size-full">
          <defs>
            <radialGradient id={g('m')} cx="0.4" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#fff3b0" />
              <stop offset="0.6" stopColor="#f4c430" />
              <stop offset="1" stopColor="#c98a00" />
            </radialGradient>
          </defs>
          <path
            d="M22 30 C22 10 78 10 78 30 L72 76 C66 94 34 94 28 76 Z"
            fill={`url(#${g('m')})`}
          />
          <ellipse cx="40" cy="28" rx="10" ry="6" fill="#ffffff" fillOpacity="0.55" />
        </svg>
      );
    case 'saging':
      return (
        <svg viewBox="0 0 100 100" className="size-full">
          <defs>
            <radialGradient id={g('b')} cx="0.5" cy="0.45" r="0.6">
              <stop offset="0" stopColor="#fff6cf" />
              <stop offset="1" stopColor="#f0d27a" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="44" fill="#d9a441" />
          <circle cx="50" cy="50" r="39" fill={`url(#${g('b')})`} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={50 + 9 * Math.cos((i * Math.PI) / 3)}
              cy={50 + 9 * Math.sin((i * Math.PI) / 3)}
              r="2.4"
              fill="#7a5230"
              fillOpacity="0.7"
            />
          ))}
        </svg>
      );
    case 'ube':
      return (
        <svg viewBox="0 0 100 100" className="size-full">
          <path d="M50 10 L88 30 L50 50 L12 30 Z" fill="#a77fd8" />
          <path d="M12 30 L50 50 L50 92 L12 72 Z" fill="#6b3fa0" />
          <path d="M88 30 L50 50 L50 92 L88 72 Z" fill="#4f2d7a" />
          <path
            d="M22 30 L50 16 L60 21"
            stroke="#e4d6f5"
            strokeOpacity="0.7"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      );
    case 'pinipig':
      return (
        <svg viewBox="0 0 100 100" className="size-full">
          <path
            d="M14 56 C10 30 60 12 84 34 C96 50 74 84 44 84 C26 84 16 72 14 56 Z"
            fill="#cfd9a0"
          />
          <path
            d="M24 54 C26 40 52 28 72 40"
            stroke="#fffbe8"
            strokeOpacity="0.8"
            strokeWidth="3"
            fill="none"
          />
          <path d="M14 56 C16 72 26 84 44 84 C30 78 22 70 14 56 Z" fill="#9fae63" />
        </svg>
      );
  }
}
