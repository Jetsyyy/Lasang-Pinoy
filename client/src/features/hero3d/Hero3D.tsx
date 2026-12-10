import { Banderitas } from '../../components/fx/Banderitas';
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { sectionProgress } from './motion';

const BilaoScene = lazy(() => import('./BilaoScene'));

/**
 * A pinned, scroll-driven hero: the 3D bilao fills the screen while the visitor scrolls through
 * 2.2 screens of height; `children` (headline, search) stays readable over a scrim on the left.
 */
export function Hero3D({ photos, children }: { photos: string[]; children: ReactNode }) {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState(true);
  const [p, setP] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        progress.current = sectionProgress(r.top, r.height, window.innerHeight);
        setP(Math.round(progress.current * 20) / 20);
      });
    };
    const move = (e: PointerEvent) => {
      pointer.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -((e.clientY / window.innerHeight) * 2 - 1),
      };
    };
    const io = new IntersectionObserver(([entry]) => setActive(!!entry?.isIntersecting));
    io.observe(el);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <section ref={section} className="on-dark relative h-[220vh] bg-gabi text-capiz">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 animate-[fade-in_1.2s_ease-out_both]">
          <Suspense fallback={null}>
            <BilaoScene photos={photos} active={active} progress={progress} pointer={pointer} />
          </Suspense>
        </div>
        {/* Scrim so the headline passes contrast over the scene. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(21_16_12/0.92)_0%,rgb(21_16_12/0.75)_32%,transparent_62%),linear-gradient(0deg,rgb(21_16_12/0.9),transparent_25%)]"
        />
        <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />
        <Banderitas className="absolute inset-x-0 top-[68px]" count={30} sag={26} />
        <Banderitas
          className="absolute top-[84px] right-[-4%] left-[48%] opacity-90"
          count={14}
          sag={40}
          offset={3}
        />
        <div
          className="relative mx-auto flex h-full max-w-7xl items-center px-4 pt-28 sm:px-8"
          style={{ opacity: 1 - Math.max(0, p - 0.55) * 1.6 }}
        >
          <div className="max-w-xl">{children}</div>
        </div>
        <p
          aria-hidden="true"
          className="eyebrow absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-capiz/70 transition-opacity"
          style={{ opacity: p < 0.1 ? 1 : 0 }}
        >
          {t('home.scrollHint')}
        </p>
      </div>
    </section>
  );
}
