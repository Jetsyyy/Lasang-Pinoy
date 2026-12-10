import type { ReactNode } from 'react';
import { cx } from '../../lib/content';
import { Banderitas } from './Banderitas';

/**
 * The shared "fiesta" backdrop: capiz-shell window lattice in warm afternoon light, darkened
 * enough that white text on it stays readable, with banderitas strung across the top.
 */
export function FiestaStage({
  children,
  className,
  flags = true,
}: {
  children: ReactNode;
  className?: string;
  flags?: boolean;
}) {
  return (
    <div
      className={cx('print-plain relative isolate overflow-hidden bg-capiz text-white', className)}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 print:hidden"
        style={{
          background:
            'radial-gradient(45% 55% at 12% 5%, rgb(255 226 150 / 0.45), transparent 70%),' +
            'radial-gradient(40% 50% at 92% 20%, rgb(255 200 110 / 0.3), transparent 70%),' +
            'radial-gradient(75% 55% at 50% 45%, rgb(35 20 10 / 0.68), transparent 100%),' +
            'linear-gradient(180deg, rgb(70 40 18 / 0.35), rgb(45 27 15 / 0.8))',
        }}
      />
      {flags && (
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 print:hidden">
          <Banderitas />
          <Banderitas className="-mt-[max(2.5rem,5%)] opacity-90" sag={40} offset={3} count={14} />
        </div>
      )}
      {children}
    </div>
  );
}

/** Script brand lockup: "LASANG" in caps over a big mangga "Pinoy", with the sun. */
export function ScriptTitle({
  over,
  script,
  className,
}: {
  over?: string;
  script: string;
  className?: string;
}) {
  return (
    <span className={cx('relative inline-block leading-none text-shadow-poster', className)}>
      {over && (
        <span className="block font-serif text-[0.32em] font-black tracking-[0.28em] text-niyog uppercase">
          {over}
        </span>
      )}
      <span className="-mt-[0.08em] block font-script text-mangga">{script}</span>
    </span>
  );
}
