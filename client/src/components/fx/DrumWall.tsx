import type { ReactNode } from 'react';
import { DessertPhoto } from '../immersive/DessertPhoto';

/**
 * Walls of real dessert photos bent around the middle like the inside of a drum: columns stream
 * up and down on both sides of `children`. Phones get two rolling rows instead. Decorative: every
 * dessert is linked elsewhere on the page. Still under prefers-reduced-motion.
 */
export function DrumWall({ slugs, children }: { slugs: string[]; children: ReactNode }) {
  const cols = [0, 1, 2, 3, 4, 5].map((c) => slugs.filter((_, i) => i % 6 === c));
  const column = (items: string[], c: number) => {
    const angle = [34, 22, 10, -10, -22, -34][c] ?? 0;
    const depth = [-60, 0, 30, 30, 0, -60][c] ?? 0;
    return (
      <div
        key={c}
        className="h-full overflow-hidden [mask-image:linear-gradient(transparent,black_14%,black_86%,transparent)]"
        style={{ transform: `rotateY(${angle}deg) translateZ(${depth}px)` }}
      >
        <div className={c % 2 ? 'drum-col drum-down' : 'drum-col'}>
          {[...items, ...items].map((slug, i) => (
            <div key={`${slug}-${i}`} className="photo-frame mb-4 aspect-[4/5] w-full">
              <DessertPhoto slug={slug} name={slug} decorative sizes="180px" />
            </div>
          ))}
        </div>
      </div>
    );
  };
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden [perspective:1100px] md:block"
      >
        <div className="mx-auto grid h-full max-w-7xl grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,2.4fr)_repeat(3,minmax(0,1fr))] gap-4 px-4 [transform-style:preserve-3d]">
          {cols.slice(0, 3).map((items, c) => column(items, c))}
          <div />
          {cols.slice(3).map((items, c) => column(items, c + 3))}
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(var(--wall-scrim,21_16_12)/0.92)_16%,rgb(var(--wall-scrim,21_16_12)/0.08)_58%,rgb(var(--wall-scrim,21_16_12)/0.45)_100%)]" />
      </div>
      <div className="relative z-10">{children}</div>
      {/* Phones: two rolling rows under the text. */}
      <div aria-hidden="true" className="mt-12 space-y-3 overflow-hidden md:hidden">
        {[0, 1].map((r) => (
          <div key={r} className={r ? 'drum-row drum-row-back' : 'drum-row'}>
            {[...slugs, ...slugs]
              .filter((_, i) => i % 2 === r)
              .map((slug, i) => (
                <div key={`${slug}-${i}`} className="photo-frame aspect-[4/5] w-28 shrink-0">
                  <DessertPhoto slug={slug} name={slug} decorative sizes="112px" />
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
