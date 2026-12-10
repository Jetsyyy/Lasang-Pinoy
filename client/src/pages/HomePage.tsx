import { useState, type CSSProperties, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RecipeCard as RecipeCardData } from '@lasang-pinoy/shared';
import { RecipeCard } from '../components/RecipeCard';
import { useDuration } from '../components/RecipeMeta';
import { Seo } from '../components/Seo';
import { RecipeCardSkeleton, Skeleton } from '../components/Skeleton';
import { Embers } from '../components/fx/Embers';
import { Banderitas } from '../components/fx/Banderitas';
import { DrumWall } from '../components/fx/DrumWall';
import { Magnetic } from '../components/fx/Magnetic';
import { Polaroid } from '../components/fx/Polaroid';
import { Sticker } from '../components/fx/Sticker';
import { TapeTicker } from '../components/fx/TapeTicker';
import { DessertPhoto } from '../components/immersive/DessertPhoto';
import { Reveal } from '../components/immersive/Reveal';
import { Tilt } from '../components/immersive/Tilt';
import { Hero3D } from '../features/hero3d/Hero3D';
import { useCan3D } from '../features/hero3d/useCan3D';
import { allPhotos, photoFor } from '../features/photos/photos';
import {
  useCategories,
  useDessertOfTheDay,
  useProvinceRecipes,
  useRecipes,
} from '../features/recipes/queries';
import { cx, pick, placeLabel } from '../lib/content';

const TRY_INGREDIENTS = ['malagkit', 'gata', 'ube', 'buko'];

/** Photos on the hero's 3D carousel, in order; any without a photo are skipped. */
const RING = [
  'halo-halo',
  'bibingka',
  'ube-halaya',
  'puto-bumbong',
  'leche-flan',
  'sapin-sapin',
  'turon',
  'kutsinta',
  'buko-pie',
  'ensaymada',
  'mais-con-yelo',
  'taho',
  'biko',
  'polvoron',
];

/** A dessert photographed for each category row (hover preview). */
const CATEGORY_PHOTO: Record<string, string> = {
  kakanin: 'sapin-sapin',
  steamed: 'leche-flan',
  baked: 'ensaymada',
  minatamis: 'polvoron',
  frozen: 'halo-halo',
  fried: 'turon',
};

export default function HomePage() {
  const { t } = useTranslation();
  return (
    <>
      <Seo description={t('home.intro')} path="/" />
      <Hero />
      <TapeTicker />
      <DessertOfTheDay />
      <Categories />
      <Featured />
      <Polaroids />
      <Wall />
      <Laguna />
      <Pasko />
    </>
  );
}

function Hero() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/recipes?q=${encodeURIComponent(q.trim())}` : '/recipes');
  };
  const ring = RING.filter((s) => photoFor(s)).slice(0, 10);
  const can3d = useCan3D();

  const copy = (
    <>
      <p className="eyebrow text-mangga-200">{t('home.eyebrow')}</p>
      <p aria-hidden="true" className="font-display mt-6 text-[clamp(4.5rem,12vw,9rem)] text-capiz">
        {t('home.heroOver')}
        <br />
        <span className="font-script -ml-1 text-mangga">{t('home.heroScript')}.</span>
      </p>
      <h1 className="font-script mt-6 max-w-xl text-[clamp(1.35rem,2.6vw,1.9rem)] leading-snug text-capiz">
        {t('app.tagline')}
      </h1>
      <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-capiz/80">{t('home.intro')}</p>

      <form
        role="search"
        onSubmit={submit}
        className="capiz-glass mt-8 flex max-w-lg items-center gap-1 rounded-full p-1.5"
      >
        <label htmlFor="home-search" className="sr-only">
          {t('home.searchLabel')}
        </label>
        <input
          id="home-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('home.searchPlaceholder')}
          className="h-12 min-w-0 flex-1 bg-transparent px-5 text-[16px] text-white placeholder:text-capiz/60 focus-visible:outline-none"
        />
        <Magnetic>
          <button
            type="submit"
            className="min-h-12 rounded-full bg-mangga px-6 font-semibold text-gabi transition-colors hover:bg-mangga-200"
          >
            {t('home.searchButton')}
          </button>
        </Magnetic>
      </form>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-[13px] text-capiz/75">{t('home.ingredientPrompt')}</span>
        {TRY_INGREDIENTS.map((name) => (
          <Link
            key={name}
            to={`/search/ingredients?i=${name}`}
            className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-4 text-[14px] text-capiz transition-colors hover:border-mangga hover:text-white"
          >
            {name}
          </Link>
        ))}
      </div>
    </>
  );

  if (can3d) return <Hero3D photos={ring.slice(0, 7)}>{copy}</Hero3D>;
  return (
    <section className="on-dark grain bg-gabi-glow relative isolate overflow-hidden text-capiz">
      <Bokeh />
      <Embers fiesta />
      <Banderitas className="absolute inset-x-0 top-[116px] md:top-[76px]" count={22} sag={22} />
      <Banderitas
        className="absolute top-[84px] right-[-6%] left-[50%] hidden opacity-90 lg:block"
        count={12}
        sag={36}
        offset={3}
      />
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl grid-cols-1 items-center gap-6 px-4 pt-44 pb-10 sm:px-8 md:pt-36 lg:grid-cols-[1.05fr_1fr] lg:pt-32">
        <div className="relative z-10">{copy}</div>
        <PhotoRing slugs={ring} />
      </div>
    </section>
  );
}

/**
 * Real dessert photos standing on a slowly turning 3D ring, like a lazy susan at a handaan.
 * Decorative: every dessert here is also linked from the sections below.
 */
function PhotoRing({ slugs }: { slugs: string[] }) {
  if (slugs.length < 3) return null;
  const step = 360 / slugs.length;
  const style = { '--ring-r': 'clamp(230px, 30vw, 400px)' } as CSSProperties;
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[min(62vw,520px)] w-full max-w-xl [perspective:1400px]"
    >
      {/* Warm light pooling under the ring. */}
      <div className="absolute inset-x-[10%] bottom-[6%] h-24 rounded-[50%] bg-[radial-gradient(closest-side,rgb(244_180_0/0.35),transparent)] blur-xl" />
      <div className="absolute top-1/2 left-1/2 size-0 [transform-style:preserve-3d] [transform:rotateX(-8deg)]">
        <div className="ring absolute size-0" style={style}>
          {slugs.map((slug, i) => (
            <div
              key={slug}
              className="photo-frame absolute -top-[clamp(95px,12vw,150px)] -left-[clamp(70px,9vw,110px)] h-[clamp(190px,24vw,300px)] w-[clamp(140px,18vw,220px)] [backface-visibility:hidden]"
              style={{ transform: `rotateY(${i * step}deg) translateZ(var(--ring-r))` }}
            >
              <DessertPhoto slug={slug} name={slug} decorative priority={i < 3} sizes="220px" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_30%,rgb(0_0_0/0.25))]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DessertOfTheDay() {
  const { t, i18n } = useTranslation();
  const duration = useDuration();
  const { data: recipe, isPending } = useDessertOfTheDay();
  const name = recipe ? pick(i18n.language, recipe.nameEn, recipe.nameFil) : '';
  return (
    <section aria-labelledby="dotd" className="bg-mangga px-4 py-24 text-kape sm:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <Tilt max={6}>
            <div className="photo-frame aspect-[5/4]">
              {recipe ? (
                <DessertPhoto
                  slug={recipe.slug}
                  name={name}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                />
              ) : (
                <Skeleton className="size-full rounded-none" />
              )}
              {recipe && (
                <p className="depth-2 absolute top-5 left-5 flex flex-col rounded-sm bg-rosas-800 px-4 py-3 text-capiz shadow-xl">
                  <span className="eyebrow text-[10px]">{t('home.dotdSticker')}</span>
                  <span className="font-display text-2xl">{duration(recipe.totalMinutes)}</span>
                </p>
              )}
            </div>
          </Tilt>
        </Reveal>
        <Reveal delay={120} className="space-y-6">
          <div className="flex items-center gap-4">
            <h2 id="dotd" className="eyebrow text-kape">
              {t('home.dotdLabel')}
            </h2>
            <Sticker tilt={4} tone="rosas">
              {t('fx.stickerTry')}
            </Sticker>
          </div>
          {isPending || !recipe ? (
            <div className="space-y-4" aria-busy="true">
              <Skeleton className="h-24 w-3/4" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <>
              <p className="font-display text-[clamp(3.25rem,7vw,6rem)] text-kape">{name}</p>
              <p className="max-w-lg text-lg leading-relaxed text-kape">
                {pick(i18n.language, recipe.shortDescriptionEn, recipe.shortDescriptionFil)}
              </p>
              <p className="eyebrow flex flex-wrap gap-x-4 gap-y-1 text-kape">
                <span>{placeLabel(recipe) ?? t('recipe.nationwide')}</span>
                <span aria-hidden="true">/</span>
                <span>{t(`difficulty.${recipe.difficulty}`)}</span>
              </p>
              <ArrowLink to={`/recipes/${recipe.slug}`}>{t('home.viewRecipe')}</ArrowLink>
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}

function ArrowLink({
  to,
  children,
  onDark = false,
}: {
  to: string;
  children: React.ReactNode;
  onDark?: boolean;
}) {
  return (
    <Link
      to={to}
      className={cx(
        'group inline-flex min-h-12 items-center gap-4 text-[17px] font-semibold',
        onDark ? 'text-capiz' : 'text-kape',
      )}
    >
      <span className="border-b border-current pb-0.5">{children}</span>
      <span
        aria-hidden="true"
        className={cx(
          'flex size-11 items-center justify-center rounded-full transition-transform group-hover:translate-x-1.5 motion-reduce:transition-none',
          onDark ? 'bg-mangga text-gabi' : 'bg-kape text-capiz',
        )}
      >
        →
      </span>
    </Link>
  );
}

/** Categories as an editorial index; hovering a row floats its photo beside it in 3D. */
function Categories() {
  const { t, i18n } = useTranslation();
  const { data } = useCategories();
  const [hover, setHover] = useState<string | null>(null);
  const preview = hover ? CATEGORY_PHOTO[hover] : undefined;

  return (
    <section
      aria-labelledby="cats"
      className="on-dark grain relative isolate overflow-hidden bg-rosas-800 px-4 py-24 text-capiz sm:px-8"
    >
      <Embers density={0.7} fiesta />
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_22rem]">
        <div>
          <p className="eyebrow text-mangga-200">{t('home.categoriesScript')}</p>
          <h2 id="cats" className="font-display mt-3 text-[clamp(2.5rem,5vw,4rem)]">
            {t('home.categories')}
          </h2>
          <ol className="mt-10 border-t border-white/25">
            {(data ?? []).map((c, i) => (
              <li key={c.slug} className="border-b border-white/25">
                <Link
                  to={`/recipes?category=${c.slug}`}
                  onPointerEnter={() => setHover(c.slug)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(c.slug)}
                  onBlur={() => setHover(null)}
                  className="group flex items-baseline gap-5 py-5 transition-[padding] duration-300 hover:pl-3 motion-reduce:transition-none"
                >
                  <span className="w-8 text-[13px] text-mangga-200 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display flex-1 text-[clamp(1.9rem,4vw,3.2rem)] transition-colors group-hover:text-mangga-200">
                    {pick(i18n.language, c.nameEn, c.nameFil)}
                  </span>
                  <span className="text-[14px] text-capiz tabular-nums">
                    {t('recipes.results', { count: c.recipeCount })}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        <div aria-hidden="true" className="relative hidden lg:block">
          <div className="sticky top-28 [perspective:1000px]">
            <div
              className={cx(
                'photo-frame aspect-[3/4] transition-all duration-500 ease-out motion-reduce:transition-none',
                preview
                  ? 'opacity-100 [transform:rotateY(-12deg)_rotateX(4deg)]'
                  : 'opacity-0 [transform:rotateY(-25deg)_translateZ(-80px)]',
              )}
            >
              {preview && (
                <DessertPhoto
                  key={preview}
                  slug={preview}
                  name={preview}
                  decorative
                  sizes="352px"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CardGrid({ recipes, loading }: { recipes?: RecipeCardData[]; loading: boolean }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
      {loading
        ? Array.from({ length: 4 }, (_, i) => (
            <li key={i}>
              <RecipeCardSkeleton />
            </li>
          ))
        : recipes?.map((r, i) => (
            <Reveal
              as="li"
              key={r.slug}
              delay={(i % 4) * 90}
              // Staggered heights, like photos pinned at different heights on a wall.
              className={cx(i % 4 === 1 && 'xl:mt-14', i % 4 === 3 && 'xl:mt-8')}
            >
              <RecipeCard recipe={r} />
            </Reveal>
          ))}
    </ul>
  );
}

function Featured() {
  const { t } = useTranslation();
  const { data, isPending } = useRecipes({ featured: true, limit: 8 });
  return (
    <section aria-labelledby="featured" className="bg-langit px-4 py-24 text-kape sm:px-8">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow flex items-center gap-4 text-kape">
              {t('home.featuredScript')}
              <Sticker tilt={-5}>{t('fx.stickerFresh')}</Sticker>
            </p>
            <h2 id="featured" className="font-display mt-3 text-[clamp(2.5rem,5vw,4rem)]">
              {t('home.featured')}
            </h2>
          </div>
          <ArrowLink to="/recipes">{t('home.seeAll')}</ArrowLink>
        </div>
        <CardGrid recipes={data?.data} loading={isPending} />
      </div>
    </section>
  );
}

const TILTS = [-4, 3, -2, 5, -3, 2];

/** Province desserts as taped polaroids on a cork-coloured board. */
function Polaroids() {
  const { t, i18n } = useTranslation();
  const { data } = useRecipes({ limit: 50 });
  // One dessert per province, only those with a real photo.
  const seen = new Set<string>();
  const picks = (data?.data ?? []).filter((r) => {
    const key = r.province?.slug;
    if (!key || seen.has(key) || !photoFor(r.slug)) return false;
    seen.add(key);
    return true;
  });
  if (picks.length < 3) return null;
  return (
    <section
      aria-labelledby="polaroids"
      className="relative overflow-hidden bg-dalandan px-4 py-24 text-kape sm:px-8"
    >
      <Banderitas className="absolute inset-x-0 top-0" count={26} sag={18} offset={1} />
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="eyebrow text-kape">{t('home.polaroidEyebrow')}</p>
          <h2 id="polaroids" className="font-display mt-3 text-[clamp(2.5rem,5vw,4rem)]">
            {t('home.polaroidTitle')}
          </h2>
          <p className="mt-4 text-lg text-kape">{t('home.polaroidBody')}</p>
        </div>
        <ul className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-6">
          {picks.slice(0, 6).map((r, i) => (
            <li key={r.slug} className={i % 2 ? 'lg:mt-10' : undefined}>
              <Polaroid
                slug={r.slug}
                name={pick(i18n.language, r.nameEn, r.nameFil)}
                place={placeLabel(r) ?? ''}
                tilt={TILTS[i % TILTS.length] ?? 0}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The curved, streaming wall of every photo, around a call to browse. */
function Wall() {
  const { t } = useTranslation();
  const slugs = allPhotos().map(([slug]) => slug);
  return (
    <section
      aria-labelledby="wall"
      className="on-dark grain relative isolate overflow-hidden bg-ube py-28 text-capiz [--wall-scrim:107_63_160]"
    >
      <Embers density={0.6} fiesta />
      <DrumWall slugs={slugs}>
        <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
          <p className="eyebrow text-mangga-200">{t('home.wallEyebrow')}</p>
          <h2 id="wall" className="font-display mt-4 text-[clamp(2.5rem,5vw,3.75rem)] leading-[1]">
            {t('home.wallTitle')}
          </h2>
          <p className="mt-5 text-lg text-capiz/85">{t('home.wallBody')}</p>
          <div className="mt-8">
            <Magnetic>
              <ArrowLink to="/recipes" onDark>
                {t('home.wallCta')}
              </ArrowLink>
            </Magnetic>
          </div>
        </div>
      </DrumWall>
    </section>
  );
}

/** Laguna's pasalubong, two photos layered in depth. */
function Laguna() {
  const { t, i18n } = useTranslation();
  const { data } = useProvinceRecipes('laguna');
  const recipes = (data ?? []).slice(0, 2);
  return (
    <section
      aria-labelledby="laguna"
      className="relative overflow-hidden bg-dayap px-4 py-24 text-kape sm:px-8"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
        <Reveal className="space-y-6">
          <p className="eyebrow text-kape">{t('home.lagunaEyebrow')}</p>
          <h2 id="laguna" className="font-display text-[clamp(3rem,7vw,5.5rem)]">
            {t('home.lagunaTitle')}
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-kape">{t('home.lagunaBody')}</p>
          <ul className="space-y-2">
            {recipes.map((r) => (
              <li key={r.slug}>
                <Link
                  to={`/recipes/${r.slug}`}
                  className="font-script text-3xl underline-offset-8 hover:underline"
                >
                  {pick(i18n.language, r.nameEn, r.nameFil)}
                </Link>
              </li>
            ))}
          </ul>
          <ArrowLink to="/recipes?province=laguna">{t('home.lagunaCta')}</ArrowLink>
        </Reveal>
        <div aria-hidden="true" className="relative h-[min(110vw,560px)] [perspective:1200px]">
          {recipes.map((r, i) => (
            <Reveal
              key={r.slug}
              delay={i * 160}
              className={cx('absolute w-[62%]', i === 0 ? 'top-0 left-0' : 'right-0 bottom-0')}
            >
              <Tilt max={7}>
                <div
                  className={cx(
                    'photo-frame aspect-[4/5]',
                    i === 0
                      ? '[transform:rotateY(10deg)_rotateZ(-2deg)]'
                      : '[transform:rotateY(-8deg)_rotateZ(2deg)_translateZ(40px)]',
                  )}
                >
                  <DessertPhoto slug={r.slug} name={r.nameEn} decorative sizes="40vw" />
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The Pang-Pasko trio chosen for the home page; other Christmas desserts fill in if one is missing. */
const PASKO_PICKS = ['bibingka', 'puto-bumbong', 'leche-flan'];

function pickPasko(recipes: RecipeCardData[]): RecipeCardData[] {
  const rank = (slug: string) => {
    const i = PASKO_PICKS.indexOf(slug);
    return i === -1 ? PASKO_PICKS.length : i;
  };
  return [...recipes].sort((a, b) => rank(a.slug) - rank(b.slug)).slice(0, 3);
}

/** Simbang Gabi night: warm parol lights out of focus behind three photos. */
function Pasko() {
  const { t } = useTranslation();
  const { data } = useRecipes({ occasion: 'pasko', limit: 50 });
  const picks = pickPasko(data?.data ?? []);
  if (!picks.length) return null;
  return (
    <section
      aria-labelledby="pasko"
      className="grain relative isolate overflow-hidden bg-[linear-gradient(180deg,#1b1030,#2a1748_55%,#15100c)] px-4 py-24 text-capiz sm:px-8"
    >
      <Bokeh />
      <Embers density={0.5} fiesta />
      <Banderitas className="absolute inset-x-0 top-0" count={26} sag={22} offset={5} />
      <div className="on-dark relative mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="eyebrow flex flex-wrap items-center gap-4 text-mangga-200">
            {t('home.paskoEyebrow')}
            <Sticker tilt={-4} tone="rosas">
              {t('fx.stickerPasko')}
            </Sticker>
          </p>
          <h2 id="pasko" className="font-display mt-3 text-[clamp(2.75rem,6vw,5rem)]">
            {t('home.paskoTitle')}
          </h2>
        </div>
        <ul className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((r, i) => (
            <Reveal as="li" key={r.slug} delay={i * 120} className={cx(i === 1 && 'lg:mt-16')}>
              <RecipeCard
                recipe={r}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Out-of-focus fiesta lights: rosas, mangga, dayap, langit, dalandan, ube. */
const BOKEH = [
  [8, 18, 120, '#ff4f8b'],
  [22, 70, 80, '#a3e048'],
  [40, 12, 60, '#ffc629'],
  [63, 40, 140, '#3cc3ff'],
  [80, 15, 90, '#ff9a2e'],
  [92, 65, 110, '#9b6bff'],
  [52, 85, 70, '#ff4f8b'],
] as const;

function Bokeh() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {BOKEH.map(([x, y, size, color], i) => (
        <span
          key={i}
          className="absolute rounded-full opacity-35 blur-2xl"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: size,
            height: size,
            background: color,
          }}
        />
      ))}
    </div>
  );
}
