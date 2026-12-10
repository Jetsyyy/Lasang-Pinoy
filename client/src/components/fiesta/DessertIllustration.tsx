import type { ReactNode } from 'react';
import { cx } from '../../lib/content';
import { BilaoTray, LeafLiner } from './Bilao';
import { dessertKind, type DessertKind } from './dessertKind';
import { useSvgId } from './svgId';

/**
 * Hand-drawn (SVG) top-down plates for each dessert: a bilao, a banana-leaf liner and the food.
 * These are illustrations, not photos; real photos can replace them once recipes are cooked.
 */
type Fill = (name: string) => string;

function Shadow({ cx: x, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill="#102b0a" fillOpacity="0.35" />;
}

/** A soft white gloss, for anything shiny. */
function Gloss({ x, y, rx, ry }: { x: number; y: number; rx: number; ry: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" fillOpacity="0.45" />;
}

const FOODS: Record<DessertKind, (f: Fill) => ReactNode> = {
  flan: (f) => (
    <>
      <Shadow cx={104} cy={108} rx={56} ry={42} />
      <ellipse cx="100" cy="102" rx="54" ry="40" fill={f('amber')} />
      <ellipse cx="100" cy="98" rx="47" ry="33" fill={f('caramel')} />
      <path
        d="M62 112q6 10 2 16M136 112q-4 9 0 15M98 132q2 6-1 10"
        stroke="#8A4512"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <Gloss x={84} y={86} rx={16} ry={6} />
      <circle cx="118" cy="104" r="2.5" fill="#fff" fillOpacity="0.4" />
      <circle cx="80" cy="108" r="1.8" fill="#fff" fillOpacity="0.4" />
    </>
  ),
  halaya: (f) => (
    <>
      <Shadow cx={104} cy={108} rx={58} ry={40} />
      <path d="M44 104q4-38 56-42q52 4 56 42q-6 30-56 32q-50-2-56-32Z" fill={f('ube')} />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${54 + i * 4} ${84 + i * 11}q46 ${-12 + i * 2} ${92 - i * 8} 0`}
          stroke="#B993E6"
          strokeOpacity="0.7"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      <g fill="#8A5524">
        <circle cx="96" cy="76" r="3" />
        <circle cx="110" cy="80" r="2.5" />
        <circle cx="86" cy="84" r="2.2" />
        <circle cx="104" cy="90" r="2.6" />
      </g>
      <Gloss x={78} y={78} rx={12} ry={4} />
    </>
  ),
  pie: (f) => (
    <>
      <Shadow cx={104} cy={106} rx={58} ry={58} />
      <circle cx="100" cy="100" r="58" fill={f('crust')} />
      <circle
        cx="100"
        cy="100"
        r="58"
        fill="none"
        stroke="#B7712F"
        strokeWidth="8"
        strokeDasharray="7 5"
      />
      <circle cx="100" cy="100" r="48" fill="#E9B26A" />
      <path d="M100 100L100 52A48 48 0 0 1 141.6 76Z" fill={f('cream')} />
      <path
        d="M100 100L100 52A48 48 0 0 1 141.6 76Z"
        fill="none"
        stroke="#C88A45"
        strokeWidth="2"
      />
      <g stroke="#fff" strokeOpacity="0.85" strokeWidth="2.5" strokeLinecap="round">
        <path d="M110 64l8 4M116 72l8 1M108 74l7 2" />
      </g>
      <g stroke="#9A5A22" strokeWidth="3" strokeLinecap="round">
        <path d="M76 98l10 8M88 124l6-10M116 116l-10-6M74 120l8-4" />
      </g>
      <Gloss x={78} y={82} rx={14} ry={5} />
    </>
  ),
  tarts: (f) => (
    <>
      {[
        [70, 72],
        [130, 72],
        [100, 104],
        [68, 132],
        [132, 132],
      ].map(([x = 0, y = 0], i) => (
        <g key={i}>
          <Shadow cx={x + 3} cy={y + 4} rx={22} ry={20} />
          <circle cx={x} cy={y} r="21" fill={f('crust')} />
          <circle
            cx={x}
            cy={y}
            r="21"
            fill="none"
            stroke="#B7712F"
            strokeWidth="4"
            strokeDasharray="4 3"
          />
          <circle cx={x} cy={y} r="14" fill="#8A4A1C" />
          <ellipse
            cx={x - 3}
            cy={y - 2}
            rx="6"
            ry="3.5"
            fill="#F1E2C4"
            transform={`rotate(-30 ${x} ${y})`}
          />
          <ellipse
            cx={x + 4}
            cy={y + 4}
            rx="5"
            ry="3"
            fill="#E8D3A8"
            transform={`rotate(20 ${x} ${y})`}
          />
        </g>
      ))}
    </>
  ),
  pastillas: () => (
    <>
      {[
        [62, 70, '#E46A9A'],
        [100, 62, '#F4B400'],
        [138, 70, '#4AA3DF'],
        [62, 112, '#4E8D3A'],
        [100, 104, '#E46A9A'],
        [138, 112, '#F4B400'],
        [80, 146, '#4AA3DF'],
        [120, 146, '#C0392B'],
      ].map(([x = 0, y = 0, c = '#fff'], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(i % 3) * 8 - 8})`}>
          <ellipse cx="2" cy="4" rx="22" ry="9" fill="#102b0a" fillOpacity="0.3" />
          <path d="M-24 -8l8 8l-8 8l4-8ZM24 -8l-8 8l8 8l-4-8Z" fill={c as string} />
          <path d="M-24 -8l8 8l-8 8M24 -8l-8 8l8 8" stroke="#fff" strokeOpacity="0.5" fill="none" />
          <rect x="-17" y="-9" width="34" height="18" rx="9" fill="#FFFBF0" />
          <rect
            x="-17"
            y="-9"
            width="34"
            height="18"
            rx="9"
            fill="none"
            stroke={c as string}
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          <ellipse cx="-4" cy="-4" rx="9" ry="2.5" fill="#fff" />
        </g>
      ))}
    </>
  ),
  espasol: () => (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(100 ${60 + i * 20}) rotate(-10)`}>
          <rect x="-50" y="-6" width="104" height="18" rx="9" fill="#102b0a" fillOpacity="0.3" />
          <rect x="-52" y="-9" width="104" height="17" rx="8.5" fill="#F4EBDA" />
          <rect x="-52" y="-9" width="104" height="6" rx="3" fill="#fff" fillOpacity="0.8" />
          {[-40, -24, -6, 12, 30, 44].map((x) => (
            <circle key={x} cx={x + (i % 2) * 5} cy={(x % 3) + 2} r="1.2" fill="#D9C7A4" />
          ))}
        </g>
      ))}
    </>
  ),
  suman: () => (
    <>
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={`translate(${100 + (i - 1) * 6} ${66 + i * 30}) rotate(${-14 + i * 4})`}
        >
          <rect x="-54" y="-8" width="112" height="24" rx="12" fill="#102b0a" fillOpacity="0.3" />
          <rect x="-56" y="-12" width="112" height="24" rx="12" fill="#5F9A33" />
          <g stroke="#fff" strokeOpacity="0.2">
            <path d="M-50 -6H50M-52 0H52M-50 6H50" />
          </g>
          <g stroke="#E8D3A8" strokeWidth="3">
            <path d="M-30 -12v24M0 -12v24M30 -12v24" />
          </g>
        </g>
      ))}
      <g transform="translate(96 148) rotate(-6)">
        <rect x="-42" y="-10" width="84" height="22" rx="11" fill="#102b0a" fillOpacity="0.3" />
        <rect x="-44" y="-13" width="84" height="22" rx="11" fill="#FBF6EC" />
        {[-34, -24, -14, -4, 6, 16, 26].map((x) => (
          <ellipse
            key={x}
            cx={x}
            cy={-3 + (x % 2)}
            rx="4"
            ry="2.4"
            fill="#fff"
            stroke="#E5D6BC"
            strokeWidth="0.8"
          />
        ))}
      </g>
    </>
  ),
  halohalo: () => (
    <>
      <Shadow cx={104} cy={106} rx={60} ry={60} />
      <circle
        cx="100"
        cy="100"
        r="60"
        fill="#DDEFF7"
        stroke="#fff"
        strokeWidth="6"
        strokeOpacity="0.85"
      />
      <circle cx="100" cy="100" r="52" fill="#F2F8FB" />
      <g fill="#fff">
        <circle cx="70" cy="80" r="6" />
        <circle cx="132" cy="122" r="7" />
        <circle cx="76" cy="126" r="5" />
      </g>
      <circle cx="104" cy="90" r="22" fill="#7E4FB8" />
      <path
        d="M90 82q14-8 28 2"
        stroke="#B993E6"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="66" y="98" width="24" height="18" rx="3" fill="#F6C35A" />
      <rect x="66" y="98" width="24" height="6" rx="3" fill="#9A5A12" />
      <g fill="#8C2D2D">
        <circle cx="122" cy="110" r="4" />
        <circle cx="128" cy="104" r="3.6" />
        <circle cx="116" cy="118" r="3.4" />
      </g>
      <rect x="112" y="68" width="12" height="12" rx="2" fill="#C0392B" fillOpacity="0.8" />
      <rect x="84" y="126" width="12" height="12" rx="2" fill="#4E8D3A" fillOpacity="0.85" />
      <rect x="104" y="124" width="10" height="10" rx="2" fill="#F4B400" />
      <path d="M60 60l84 84" stroke="#E46A9A" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  piaya: () => (
    <>
      {[
        [70, 72],
        [132, 76],
        [98, 128],
      ].map(([x = 0, y = 0], i) => (
        <g key={i}>
          <Shadow cx={x + 4} cy={y + 5} rx={32} ry={30} />
          <circle cx={x} cy={y} r="31" fill="#E8C688" />
          <circle cx={x} cy={y} r="31" fill="none" stroke="#C9934A" strokeWidth="3" />
          <path d={`M${x - 26} ${y + 6}q26 10 52 0`} stroke="#6B3A1A" strokeWidth="4" fill="none" />
          {[-14, -6, 4, 12, -10, 8, 0].map((d, j) => (
            <ellipse key={j} cx={x + d} cy={y - 14 + j * 3.5} rx="2" ry="1" fill="#FFF8E6" />
          ))}
        </g>
      ))}
    </>
  ),
  napoleones: () => (
    <>
      {[
        [72, 76],
        [128, 76],
        [72, 128],
        [128, 128],
      ].map(([x = 0, y = 0], i) => (
        <g key={i} transform={`rotate(${i % 2 ? 6 : -6} ${x} ${y})`}>
          <rect
            x={x - 22}
            y={y - 18}
            width="48"
            height="42"
            rx="5"
            fill="#102b0a"
            fillOpacity="0.3"
          />
          <rect x={x - 24} y={y - 21} width="48" height="42" rx="5" fill="#E9B26A" />
          <rect x={x - 24} y={y - 21} width="48" height="30" rx="5" fill="#FFFDF6" />
          <path d={`M${x - 20} ${y + 13}h40M${x - 20} ${y + 17}h40`} stroke="#C88A45" />
          <path
            d={`M${x - 18} ${y - 12}q8 6 16 0t16 0`}
            stroke="#EADFC6"
            strokeWidth="2"
            fill="none"
          />
        </g>
      ))}
    </>
  ),
  barquillos: () => (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(100 ${58 + i * 17}) rotate(${-24 + (i % 2) * 6})`}>
          <rect x="-54" y="-4" width="108" height="14" rx="7" fill="#102b0a" fillOpacity="0.3" />
          <rect x="-56" y="-7" width="110" height="14" rx="7" fill="#EBB458" />
          {[-44, -30, -16, -2, 12, 26, 40].map((x) => (
            <path key={x} d={`M${x} -7q5 7 0 14`} stroke="#C27A23" strokeWidth="1.6" fill="none" />
          ))}
          <ellipse cx="-56" cy="0" rx="3" ry="7" fill="#9A5A12" />
          <rect x="-50" y="-5" width="90" height="3" rx="1.5" fill="#fff" fillOpacity="0.4" />
        </g>
      ))}
    </>
  ),
  calamay: () => (
    <>
      {[
        [72, 80],
        [132, 92],
        [92, 136],
      ].map(([x = 0, y = 0], i) => (
        <g key={i}>
          <Shadow cx={x + 4} cy={y + 5} rx={30} ry={28} />
          <circle cx={x} cy={y} r="29" fill="#6E4325" />
          <circle cx={x} cy={y} r="29" fill="none" stroke="#4A2A18" strokeWidth="4" />
          <circle cx={x} cy={y} r="22" fill="#8A4A1C" />
          <ellipse cx={x - 7} cy={y - 8} rx="8" ry="4" fill="#fff" fillOpacity="0.45" />
          <path d={`M${x - 29} ${y}h58`} stroke="#C0392B" strokeWidth="3" />
        </g>
      ))}
    </>
  ),
  moron: () => (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${96 + i * 4} ${66 + i * 32}) rotate(${-12 + i * 5})`}>
          <rect x="-52" y="-9" width="106" height="26" rx="13" fill="#102b0a" fillOpacity="0.3" />
          <rect x="-54" y="-13" width="108" height="26" rx="13" fill="#F3E7CC" />
          {[-44, -28, -12, 4, 20, 36].map((x) => (
            <path key={x} d={`M${x} -13q14 13 0 26q14-13 16-26`} fill="#5A3020" />
          ))}
          <rect x="-48" y="-10" width="90" height="4" rx="2" fill="#fff" fillOpacity="0.35" />
        </g>
      ))}
    </>
  ),
  sansrival: () => (
    <>
      <Shadow cx={104} cy={108} rx={56} ry={48} />
      <rect x="48" y="58" width="104" height="86" rx="6" fill="#EBC789" />
      <rect
        x="48"
        y="58"
        width="104"
        height="86"
        rx="6"
        fill="none"
        stroke="#B97E37"
        strokeWidth="3"
      />
      {Array.from({ length: 24 }, (_, i) => (
        <ellipse
          key={i}
          cx={58 + (i % 6) * 17}
          cy={68 + Math.floor(i / 6) * 20}
          rx="5"
          ry="3"
          fill="#C28A4A"
          transform={`rotate(${(i * 37) % 90} ${58 + (i % 6) * 17} ${68 + Math.floor(i / 6) * 20})`}
        />
      ))}
      <path d="M100 58v86M48 101h104" stroke="#FFF3DC" strokeWidth="3" />
    </>
  ),
  pastel: () => (
    <>
      {[
        [70, 76],
        [130, 76],
        [70, 132],
        [130, 132],
      ].map(([x = 0, y = 0], i) => (
        <g key={i}>
          <Shadow cx={x + 4} cy={y + 5} rx={27} ry={25} />
          <path
            d={`M${x - 26} ${y}q2-24 26-24q24 0 26 24q-2 22-26 22q-24 0-26-22Z`}
            fill="#F3D9A6"
          />
          <path d={`M${x - 18} ${y - 6}q18-12 36 0`} stroke="#E5BE7A" strokeWidth="3" fill="none" />
          {i === 0 && <path d={`M${x + 4} ${y + 2}l14 6l-14 8Z`} fill="#F4B400" />}
          <ellipse cx={x - 8} cy={y - 10} rx="8" ry="3" fill="#fff" fillOpacity="0.55" />
          {[-8, 0, 8].map((d) => (
            <circle key={d} cx={x + d} cy={y + 10} r="1.2" fill="#fff" />
          ))}
        </g>
      ))}
    </>
  ),
  puto: () => (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const x = 64 + (i % 3) * 36;
        const y = 64 + Math.floor(i / 3) * 36;
        return (
          <g key={i}>
            <Shadow cx={x + 3} cy={y + 4} rx={16} ry={15} />
            <circle cx={x} cy={y} r="15" fill="#FFFDF6" stroke="#EADFC6" strokeWidth="1.5" />
            <ellipse cx={x - 4} cy={y - 5} rx="6" ry="2.5" fill="#fff" />
            {i % 2 === 0 && (
              <rect x={x - 6} y={y - 2} width="12" height="4" rx="1" fill="#F4B400" />
            )}
          </g>
        );
      })}
    </>
  ),
  inutak: (f) => (
    <>
      <Shadow cx={104} cy={106} rx={58} ry={58} />
      <circle cx="100" cy="100" r="58" fill="#F4EBDA" />
      <circle cx="100" cy="100" r="44" fill={f('ube')} />
      <circle cx="100" cy="100" r="30" fill="#F4EBDA" />
      <circle cx="100" cy="100" r="18" fill="#B5651D" />
      <Gloss x={84} y={78} rx={16} ry={5} />
    </>
  ),
  otap: () => (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <g
          key={i}
          transform={`translate(${70 + (i % 3) * 30} ${66 + i * 17}) rotate(${-20 + i * 9})`}
        >
          <ellipse cx="3" cy="4" rx="32" ry="17" fill="#102b0a" fillOpacity="0.3" />
          <ellipse cx="0" cy="0" rx="32" ry="17" fill="#E7B86E" />
          <path
            d="M-26 -4q26 -8 52 0M-26 4q26 8 52 0"
            stroke="#C88A45"
            strokeWidth="1.5"
            fill="none"
          />
          {[-18, -8, 2, 12, 20].map((x) => (
            <circle key={x} cx={x} cy={(x % 5) - 1} r="1.6" fill="#FFF8E6" />
          ))}
        </g>
      ))}
    </>
  ),
  binagol: () => (
    <>
      {[
        [72, 84],
        [130, 84],
        [100, 136],
      ].map(([x = 0, y = 0], i) => (
        <g key={i}>
          <Shadow cx={x + 4} cy={y + 5} rx={30} ry={28} />
          <circle cx={x} cy={y} r="29" fill="#6E4325" stroke="#4A2A18" strokeWidth="4" />
          <path d={`M${x - 24} ${y - 14}q24-18 48 0l-6 30q-18 8-36 0Z`} fill="#5F9A33" />
          <circle cx={x} cy={y + 2} r="13" fill="#C9A6E0" />
          <path d={`M${x - 26} ${y + 4}h52`} stroke="#E8D3A8" strokeWidth="3" />
        </g>
      ))}
    </>
  ),
  panyalam: () => (
    <>
      {[
        [72, 78],
        [128, 82],
        [100, 132],
      ].map(([x = 0, y = 0], i) => (
        <g key={i}>
          <Shadow cx={x + 4} cy={y + 5} rx={32} ry={30} />
          <circle
            cx={x}
            cy={y}
            r="31"
            fill="#E9B04F"
            stroke="#B7712F"
            strokeWidth="3"
            strokeDasharray="2 3"
          />
          <circle cx={x} cy={y} r="22" fill="#D9973A" />
          <ellipse cx={x - 8} cy={y - 10} rx="10" ry="3.5" fill="#fff" fillOpacity="0.45" />
        </g>
      ))}
    </>
  ),
};

export function DessertIllustration({
  slug,
  category,
  label,
  className,
  liner = true,
}: {
  slug: string;
  category?: string;
  /** Accessible description; omit when the art is decorative. */
  label?: string;
  className?: string;
  /** Draw the banana-leaf liner under the food. */
  liner?: boolean;
}) {
  const id = useSvgId('food');
  const f: Fill = (name) => `url(#${id}-${name})`;
  const kind = dessertKind(slug, category);
  return (
    <svg
      viewBox="0 0 200 200"
      className={cx('block', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <radialGradient id={`${id}-amber`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FBD983" />
          <stop offset="1" stopColor="#E09B2D" />
        </radialGradient>
        <radialGradient id={`${id}-caramel`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#C7782A" />
          <stop offset="1" stopColor="#6E3510" />
        </radialGradient>
        <radialGradient id={`${id}-ube`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#A57AD9" />
          <stop offset="1" stopColor="#4F2D7A" />
        </radialGradient>
        <radialGradient id={`${id}-crust`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#F4CF8E" />
          <stop offset="1" stopColor="#C47E3A" />
        </radialGradient>
        <linearGradient id={`${id}-cream`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFDF6" />
          <stop offset="1" stopColor="#EADFC6" />
        </linearGradient>
      </defs>
      <BilaoTray>
        {liner && <LeafLiner rotate={kind.length * 7 - 30} />}
        {FOODS[kind](f)}
      </BilaoTray>
    </svg>
  );
}
