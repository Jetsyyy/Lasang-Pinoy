import type { ReactNode } from 'react';
import { Embers } from '../fx/Embers';
import { Banderitas } from '../fx/Banderitas';
import { DessertPhoto } from '../immersive/DessertPhoto';
import { photoFor } from '../../features/photos/photos';

/**
 * Page header in the immersive night style: large display title on dark narra with grain, and
 * (optionally) a small fanned stack of real dessert photos on wide screens.
 */
export function PageBanner({
  title,
  intro,
  eyebrow,
  photos = [],
}: {
  title: ReactNode;
  intro?: string;
  eyebrow?: string;
  /** Recipe slugs whose photos fan out beside the title (decorative). */
  photos?: string[];
}) {
  const shown = photos.filter((s) => photoFor(s)).slice(0, 3);
  return (
    <header className="on-dark grain bg-gabi-glow relative isolate overflow-hidden text-capiz print-plain">
      <Embers density={0.5} fiesta />
      <Banderitas className="absolute inset-x-0 top-[116px] md:top-[76px]" count={22} sag={18} />
      <div className="relative mx-auto flex max-w-7xl items-end justify-between gap-8 px-4 pt-48 pb-12 sm:px-8 md:pt-40">
        <div className="relative z-10 max-w-3xl">
          {eyebrow && <p className="eyebrow mb-4 text-mangga-200">{eyebrow}</p>}
          <h1 className="font-display text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.95] tracking-tight">
            {title}
          </h1>
          {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-capiz/80">{intro}</p>}
        </div>
        {shown.length > 0 && (
          <div aria-hidden="true" className="relative hidden h-56 w-72 shrink-0 lg:block">
            {shown.map((slug, i) => (
              <div
                key={slug}
                className="photo-frame absolute bottom-0 w-40 overflow-hidden"
                style={{
                  left: `${i * 3.5}rem`,
                  transform: `rotate(${(i - 1) * 7}deg) translateY(${i === 1 ? -1 : 0}rem)`,
                  zIndex: i === 1 ? 2 : 1,
                }}
              >
                <DessertPhoto
                  slug={slug}
                  name=""
                  decorative
                  sizes="160px"
                  className="aspect-[4/5]"
                />
              </div>
            ))}
          </div>
        )}
      </div>
      <div
        aria-hidden="true"
        className="h-px bg-gradient-to-r from-transparent via-mangga/50 to-transparent"
      />
    </header>
  );
}
