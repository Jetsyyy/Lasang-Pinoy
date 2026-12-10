import { useTranslation } from 'react-i18next';

/**
 * Two strips of packing tape crossing the page with words streaming along them, like the tape
 * on a box of pasalubong. Decorative (the words are flavour, not content); still under
 * prefers-reduced-motion.
 */
export function TapeTicker() {
  const { t } = useTranslation();
  const words = t('fx.tape', { returnObjects: true }) as string[];
  const row = (outline: boolean) =>
    Array.from({ length: 4 }, (_, k) =>
      words.map((w, i) => (
        <span key={`${k}-${i}`} className="flex shrink-0 items-center gap-6 pr-6">
          <span className={outline ? 'tape-outline' : undefined}>{w}</span>
          <span aria-hidden="true">✦</span>
        </span>
      )),
    );
  return (
    <div aria-hidden="true" className="relative z-10 -my-6 overflow-hidden py-10 print:hidden">
      <div className="tape -rotate-[2.5deg] bg-mangga text-gabi shadow-[0_10px_30px_rgb(0_0_0/0.35)]">
        <div className="tape-track">{row(false)}</div>
      </div>
      <div className="tape absolute inset-x-0 top-1/2 rotate-[2deg] bg-gabi-800 text-mangga-200 shadow-[0_10px_30px_rgb(0_0_0/0.35)]">
        <div className="tape-track tape-reverse">{row(true)}</div>
      </div>
    </div>
  );
}
