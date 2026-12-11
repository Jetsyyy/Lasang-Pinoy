import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RecipeCard } from '@lasang-pinoy/shared';
import { useDuration } from '../../components/RecipeMeta';
import { Skeleton } from '../../components/Skeleton';
import { DessertPhoto } from '../../components/immersive/DessertPhoto';
import { Magnetic } from '../../components/fx/Magnetic';
import { cx, pick, placeLabel } from '../../lib/content';
import { useDessertOfTheDay, useRecipes } from '../recipes/queries';
import { CUTOUTS } from './cutouts.generated';
import { FloaterShape } from './FloaterShape';
import {
  BANDS,
  buildSlides,
  counterLabel,
  edgeMask,
  wordSize,
  wrapIndex,
  type Floater,
  type Slide,
} from './slides';

/** Where ingredient pieces float, as % of the stage; depth drives parallax, size and blur. */
const SLOTS = [
  { x: 20, y: 18, size: 92, depth: 1, rotate: -18, blur: 0 },
  { x: 76, y: 14, size: 58, depth: 0.45, rotate: 24, blur: 2 },
  { x: 82, y: 66, size: 116, depth: 1.3, rotate: 12, blur: 0 },
  { x: 12, y: 62, size: 66, depth: 0.6, rotate: -30, blur: 1.5 },
  { x: 60, y: 6, size: 40, depth: 0.3, rotate: 40, blur: 3 },
] as const;

/**
 * The home page's dessert showcase: the dessert's name huge behind a cut-out photo, ingredient
 * pieces floating around it, one fiesta colour per dessert. The Dessert of the Day comes first.
 * Arrows, swipe and the arrow keys change slides; nothing moves on its own.
 */
export function Showcase() {
  const { t } = useTranslation();
  const { data: dotd } = useDessertOfTheDay();
  const { data: list } = useRecipes({ limit: 50 });
  const slides = useMemo(() => buildSlides(list?.data ?? [], dotd), [list, dotd]);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [announce, setAnnounce] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);

  const count = slides.length;
  const current = slides[Math.min(index, count - 1)];
  const band = BANDS[current?.band ?? 'mangga'];

  const go = (step: number) => {
    if (count < 2) return;
    setDir(step);
    setAnnounce(true);
    setIndex((i) => wrapIndex(i, step, count));
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else return;
    e.preventDefault();
  };

  // Mouse parallax: the pieces drift toward the pointer, the word the other way.
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const el = stage.current;
    if (!el || e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onLeave = () => {
    stage.current?.style.setProperty('--px', '0');
    stage.current?.style.setProperty('--py', '0');
  };
  const onDown = (e: PointerEvent) => {
    swipe.current = e.pointerType === 'mouse' ? null : e.clientX;
  };
  const onUp = (e: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1);
  };

  return (
    <section
      aria-labelledby="showcase"
      aria-roledescription={t('showcase.carousel')}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cx(
        'grain relative isolate overflow-hidden transition-colors duration-700 motion-reduce:transition-none',
        band.bg,
        band.dark ? 'on-dark text-capiz' : 'text-kape',
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pt-10 sm:px-8 lg:pt-14">
        <h2 id="showcase" className="eyebrow">
          {t('showcase.title')}
        </h2>
        {count > 1 && (
          <p className="eyebrow tabular-nums" aria-hidden="true">
            {counterLabel(index, count)}
          </p>
        )}
      </div>

      {current ? (
        <ShowcaseSlide
          slide={current}
          dark={band.dark}
          dir={dir}
          stageRef={stage}
          position={t('showcase.position', { n: index + 1, total: count })}
          onPointerDown={onDown}
          onPointerUp={onUp}
          controls={
            count > 1 ? (
              <div className="flex items-center gap-3">
                <ArrowButton
                  label={t('showcase.previous')}
                  onClick={() => go(-1)}
                  onKeyDown={onKey}
                  light
                >
                  ←
                </ArrowButton>
                <ArrowButton label={t('showcase.next')} onClick={() => go(1)} onKeyDown={onKey}>
                  →
                </ArrowButton>
              </div>
            ) : null
          }
        />
      ) : (
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:px-8" aria-busy="true">
          <Skeleton className="h-[clamp(260px,40vw,520px)] w-full rounded-3xl" />
          <span className="sr-only">{t('status.loading')}</span>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {announce && current
          ? `${t('showcase.position', { n: index + 1, total: count })}: ${current.recipe.nameEn}`
          : ''}
      </p>
    </section>
  );
}

function ShowcaseSlide({
  slide,
  dark,
  dir,
  stageRef,
  position,
  controls,
  onPointerDown,
  onPointerUp,
}: {
  slide: Slide<RecipeCard>;
  dark: boolean;
  dir: number;
  stageRef: React.RefObject<HTMLDivElement | null>;
  position: string;
  controls: React.ReactNode;
  onPointerDown: (e: PointerEvent) => void;
  onPointerUp: (e: PointerEvent) => void;
}) {
  const { t, i18n } = useTranslation();
  const duration = useDuration();
  const { recipe } = slide;
  const name = pick(i18n.language, recipe.nameEn, recipe.nameFil);
  const cutout = CUTOUTS[recipe.slug];
  const mask = cutout ? edgeMask(cutout.edges) : undefined;
  const tags = [
    pick(i18n.language, recipe.category.nameEn, recipe.category.nameFil),
    placeLabel(recipe) ?? t('recipe.nationwide'),
    t(`difficulty.${recipe.difficulty}`),
  ];

  return (
    <div
      role="group"
      aria-roledescription={t('showcase.slide')}
      aria-label={position}
      style={{ '--dir': dir } as CSSProperties}
    >
      {/* Stage: the giant word, the dessert, and the floating ingredients. */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="relative h-[clamp(340px,92vw,520px)] touch-pan-y select-none lg:[--piece-scale:1] lg:h-[clamp(560px,78svh,760px)]"
      >
        <p
          key={`word-${recipe.slug}`}
          aria-hidden="true"
          className={cx(
            'showcase-word font-display pointer-events-none absolute inset-x-0 top-[4%] text-center lg:top-[30%] leading-[0.8] whitespace-nowrap',
            dark ? 'text-capiz' : 'text-kape',
          )}
          style={{ fontSize: wordSize(name), fontWeight: 800 }}
        >
          <span
            className="showcase-parallax inline-block"
            style={{ '--depth': -0.25 } as CSSProperties}
          >
            {name}
          </span>
        </p>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 size-[min(78vw,640px)] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.38),transparent)]"
        />

        <div
          className={cx(
            'showcase-parallax absolute inset-x-0 top-[26%] bottom-[2%] flex justify-center drop-shadow-[0_30px_40px_rgb(20_12_8/0.35)] lg:top-[12%] lg:bottom-[4%]',
            // A dessert cut off by the photo's bottom edge stands on the band's floor.
            cutout?.edges.includes('bottom') ? 'items-end' : 'items-center',
          )}
          style={{ '--depth': 0.35 } as CSSProperties}
        >
          {cutout ? (
            <img
              key={`dish-${recipe.slug}`}
              src={cutout.src}
              srcSet={`${cutout.srcSmall} 600w, ${cutout.src} 1000w`}
              sizes="(min-width: 1024px) 44vw, 80vw"
              width={cutout.width}
              height={cutout.height}
              alt={t('photo.alt', { name })}
              loading="lazy"
              decoding="async"
              draggable={false}
              // Sized to the picture itself (no letterboxing), so the edge fade lands on its edges.
              className="showcase-dish h-auto max-h-full w-auto max-w-[min(84vw,560px)]"
              style={{
                maskImage: mask,
                WebkitMaskImage: mask,
                maskComposite: 'intersect',
                WebkitMaskComposite: 'source-in',
              }}
            />
          ) : (
            // No clean cut-out for this dessert: its photo as an arched print instead.
            <div
              key={`dish-${recipe.slug}`}
              className="showcase-dish photo-frame aspect-[4/5] h-full rounded-t-full"
            >
              <DessertPhoto slug={recipe.slug} name={name} sizes="(min-width: 1024px) 30vw, 60vw" />
            </div>
          )}
        </div>

        <div
          key={`pieces-${recipe.slug}`}
          aria-hidden="true"
          className="pointer-events-none print:hidden"
        >
          {SLOTS.map((slot, i) => (
            <FloatingPiece
              key={i}
              kind={slide.floaters[i % slide.floaters.length] ?? 'niyog'}
              slot={slot}
              index={i}
            />
          ))}
        </div>

        <ul className="absolute top-2 right-8 hidden flex-col items-end gap-2 xl:flex">
          {tags.map((tag) => (
            <li
              key={tag}
              className={cx(
                'rounded-full border px-4 py-1.5 text-sm font-medium backdrop-blur-sm',
                dark ? 'border-capiz/40 bg-capiz/10' : 'border-kape/30 bg-capiz/30',
              )}
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>

      {/* Frosted recipe card; on large screens it sits over the stage's lower left corner. */}
      <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-12 sm:px-8 lg:-mt-48 lg:flex-row lg:items-end lg:justify-between lg:pb-14">
        <article
          key={`card-${recipe.slug}`}
          className="showcase-card flex max-w-xl gap-4 rounded-3xl bg-capiz/90 p-4 text-kape shadow-[0_24px_60px_-20px_rgb(20_12_8/0.45)] backdrop-blur-md sm:p-5"
        >
          <dl className="flex flex-none flex-col gap-2">
            <Stat label={t('recipe.totalTime')} value={duration(recipe.totalMinutes)} />
            <Stat label={t('recipe.servingsLabel')} value={String(recipe.baseServings)} />
          </dl>
          <div className="min-w-0 space-y-2">
            <p className="eyebrow text-[10px] text-kape">
              {slide.isDessertOfTheDay ? t('home.dotdLabel') : t('showcase.featured')}
            </p>
            <h3 className="font-display text-[clamp(1.6rem,3vw,2.1rem)]">{name}</h3>
            <p className="line-clamp-3 text-[15px] leading-relaxed text-kape">
              {pick(i18n.language, recipe.shortDescriptionEn, recipe.shortDescriptionFil)}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Magnetic>
                <Link
                  to={`/recipes/${recipe.slug}/cook`}
                  className="inline-flex min-h-12 items-center rounded-full bg-kape px-6 font-semibold text-capiz transition-colors hover:bg-gabi"
                >
                  {t('recipe.startCooking')}
                </Link>
              </Magnetic>
              <Link
                to={`/recipes/${recipe.slug}`}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-kape/30 px-5 font-semibold hover:bg-kape/5"
              >
                {t('home.viewRecipe')}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </article>
        {controls}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex w-[5.5rem] flex-col rounded-2xl bg-niyog-50 px-3 py-2.5">
      <dd className="font-display text-lg leading-tight [font-variant-numeric:lining-nums]">
        {value}
      </dd>
      <dt className="text-[12px] text-kape">{label}</dt>
    </div>
  );
}

function FloatingPiece({
  kind,
  slot,
  index,
}: {
  kind: Floater;
  slot: (typeof SLOTS)[number];
  index: number;
}) {
  return (
    <div
      className="showcase-parallax absolute"
      style={
        {
          left: `${slot.x}%`,
          top: `${slot.y}%`,
          width: `calc(${slot.size}px * var(--piece-scale, 0.6))`,
          height: `calc(${slot.size}px * var(--piece-scale, 0.6))`,
          '--depth': slot.depth,
          filter: slot.blur ? `blur(${slot.blur}px)` : undefined,
        } as CSSProperties
      }
    >
      <div
        className="showcase-piece size-full drop-shadow-[0_12px_14px_rgb(20_12_8/0.3)]"
        style={
          {
            '--rot': `${slot.rotate}deg`,
            animationDelay: `${index * 90}ms, ${index * -1.3}s`,
          } as CSSProperties
        }
      >
        <FloaterShape kind={kind} />
      </div>
    </div>
  );
}

function ArrowButton({
  label,
  onClick,
  onKeyDown,
  light = false,
  children,
}: {
  label: string;
  onClick: () => void;
  /** Left/right arrow keys also change slides while a button has focus. */
  onKeyDown: (e: KeyboardEvent) => void;
  light?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cx(
        'flex size-14 items-center justify-center rounded-full text-xl shadow-lg transition-transform hover:scale-105 motion-reduce:transition-none',
        light ? 'bg-capiz text-kape' : 'bg-kape text-capiz',
      )}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
