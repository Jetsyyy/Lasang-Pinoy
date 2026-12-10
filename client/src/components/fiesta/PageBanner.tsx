import type { ReactNode } from 'react';
import { Araw } from './Araw';
import { FiestaStage } from './FiestaStage';

/** Page header in the fiesta style: script title over the capiz window with banderitas. */
export function PageBanner({ title, intro }: { title: ReactNode; intro?: string }) {
  return (
    <FiestaStage>
      <header className="relative mx-auto max-w-7xl px-4 pt-24 pb-10 sm:px-8 sm:pt-28">
        <h1 className="relative inline-block pr-10 font-script text-[clamp(2.75rem,7vw,4.5rem)] leading-[1.05] font-normal text-shadow-poster">
          {title}
          <Araw className="absolute -top-3 right-0 size-9" />
        </h1>
        {intro && (
          <p className="mt-2 max-w-2xl text-lg leading-relaxed text-niyog text-shadow-poster">
            {intro}
          </p>
        )}
      </header>
      <div aria-hidden="true" className="bg-kahoy h-4 border-t-4 border-[#7a4a2c]" />
    </FiestaStage>
  );
}
