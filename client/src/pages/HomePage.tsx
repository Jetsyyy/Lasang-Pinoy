import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { RecipeCard as RecipeCardData } from '@lasang-pinoy/shared';
import { Badge } from '../components/Badge';
import { buttonClasses } from '../components/buttonStyles';
import { ChipLink } from '../components/Chip';
import { RecipeCard } from '../components/RecipeCard';
import { useDuration } from '../components/RecipeMeta';
import { Seo } from '../components/Seo';
import { RecipeCardSkeleton, Skeleton } from '../components/Skeleton';
import { Araw } from '../components/fiesta/Araw';
import { Banderitas } from '../components/fiesta/Banderitas';
import { DessertIllustration } from '../components/fiesta/DessertIllustration';
import { FallingLeaves } from '../components/fiesta/FallingLeaves';
import { FiestaStage, ScriptTitle } from '../components/fiesta/FiestaStage';
import { Parol } from '../components/fiesta/Parol';
import { BahayKubo, Grass, LakeView, Sky } from '../components/fiesta/Scenery';
import {
  useCategories,
  useDessertOfTheDay,
  useProvinceRecipes,
  useRecipes,
} from '../features/recipes/queries';
import { cx, pick, placeLabel } from '../lib/content';

const TRY_INGREDIENTS = ['malagkit', 'gata', 'ube', 'buko'];

/** Painted signboards, one colour per category (every pair passes WCAG AA). */
const SIGNS = [
  'bg-mangga text-kape',
  'bg-gumamela text-white',
  'bg-pandan-700 text-white',
  'bg-ube text-white',
  'bg-langit-50 text-kape',
  'bg-latik-700 text-white',
];

/** The three plates on the hero's wooden table. */
const HERO_PLATES = ['ube-halaya', 'leche-flan', 'suman-sa-antipolo'];

export default function HomePage() {
  const { t } = useTranslation();
  return (
    <>
      <Seo description={t('home.intro')} path="/" />
      <Hero />
      <DessertOfTheDay />
      <Categories />
      <Featured />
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
  return (
    <FiestaStage className="pb-0">
      <FallingLeaves />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 pt-28 text-center sm:px-8 sm:pt-36">
        <p className="relative text-[clamp(4rem,13vw,9.5rem)]">
          <ScriptTitle over={t('home.heroOver')} script={t('home.heroScript')} />
          <Araw className="absolute -top-2 -right-6 size-[0.5em] sm:-right-12" />
        </p>
        <h1 className="mt-4 font-serif text-[clamp(1.35rem,3vw,2rem)] leading-snug font-bold text-shadow-poster">
          {t('app.tagline')}
        </h1>
        <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-niyog text-shadow-poster">
          {t('home.intro')}
        </p>
        <form
          role="search"
          onSubmit={submit}
          className="mt-7 flex w-full max-w-xl gap-1.5 rounded-full bg-niyog-50 p-1.5 shadow-[0_12px_40px_rgb(0_0_0/0.35)]"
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
            className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-4 text-[17px] text-kape placeholder:text-kape-muted"
          />
          <button type="submit" className={buttonClasses({ size: 'md' }, 'min-h-12 px-6')}>
            {t('home.searchButton')}
          </button>
        </form>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm font-semibold text-niyog text-shadow-poster">
            {t('home.ingredientPrompt')}
          </span>
          {TRY_INGREDIENTS.map((name) => (
            <ChipLink key={name} to={`/search/ingredients?i=${name}`} className="min-h-10">
              {name}
            </ChipLink>
          ))}
        </div>
      </div>

      {/* The wooden table with three plates on it. */}
      <div aria-hidden="true" className="relative mt-10">
        <div className="relative z-10 mx-auto flex max-w-5xl items-end justify-center gap-[3%] px-4">
          {HERO_PLATES.map((slug, i) => (
            <DessertIllustration
              key={slug}
              slug={slug}
              className={cx(
                'w-[30%] max-w-64 drop-shadow-[0_18px_18px_rgb(0_0_0/0.45)]',
                i === 1 && 'mb-6 w-[34%] max-w-72',
              )}
            />
          ))}
        </div>
        <div className="bg-kahoy -mt-[9%] h-24 border-t-8 border-[#7a4a2c] shadow-[inset_0_10px_20px_rgb(0_0_0/0.35)] sm:-mt-24 sm:h-32" />
      </div>
    </FiestaStage>
  );
}

function DessertOfTheDay() {
  const { t, i18n } = useTranslation();
  const duration = useDuration();
  const { data: recipe, isPending } = useDessertOfTheDay();
  return (
    <section
      aria-labelledby="dotd"
      className="bg-dahon relative isolate overflow-hidden px-4 py-20 text-white sm:px-8"
    >
      <LeafCorner className="absolute -top-10 -left-16 -z-10 w-72 opacity-60 blur-[2px]" />
      <LeafCorner className="absolute -right-20 -bottom-16 -z-10 w-96 rotate-180 opacity-50 blur-[3px]" />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-10">
        <div className="min-w-0 flex-[999_1_30rem] space-y-5">
          <h2
            id="dotd"
            className="inline-block rounded-[2rem_0.4rem_2rem_0.4rem] bg-mangga px-5 py-2 font-sans text-sm font-bold tracking-[0.14em] text-kape uppercase shadow-lg"
          >
            {t('home.dotdLabel')}
          </h2>
          {isPending || !recipe ? (
            <div className="space-y-4" aria-busy="true">
              <Skeleton className="h-24 w-3/4 bg-white/15" />
              <Skeleton className="h-16 w-full bg-white/15" />
            </div>
          ) : (
            <>
              <p className="font-script text-[clamp(3.5rem,9vw,7.5rem)] leading-[0.95] text-shadow-poster">
                {pick(i18n.language, recipe.nameEn, recipe.nameFil)}
              </p>
              <p className="max-w-xl text-lg leading-relaxed">
                {pick(i18n.language, recipe.shortDescriptionEn, recipe.shortDescriptionFil)}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge tone="onDark">{placeLabel(recipe) ?? t('recipe.nationwide')}</Badge>
                <Badge tone="onDark">{t(`difficulty.${recipe.difficulty}`)}</Badge>
              </div>
              <Link
                to={`/recipes/${recipe.slug}`}
                className={buttonClasses({ variant: 'accent', size: 'lg' }, 'mt-2 shadow-lg')}
              >
                {t('home.viewRecipe')}
              </Link>
            </>
          )}
        </div>
        <div className="relative mx-auto w-full max-w-md flex-[1_1_18rem]">
          {recipe && (
            <>
              <DessertIllustration
                slug={recipe.slug}
                category={recipe.category.slug}
                className="w-full drop-shadow-[0_24px_24px_rgb(0_0_0/0.45)]"
              />
              <p className="absolute top-2 -left-2 flex size-28 rotate-[-10deg] flex-col items-center justify-center rounded-[1.75rem] bg-pandan-700 text-center leading-tight font-black shadow-xl ring-4 ring-white/80 sm:size-32">
                <span className="text-[11px] tracking-widest uppercase">
                  {t('home.dotdSticker')}
                </span>
                <span className="text-2xl">{duration(recipe.totalMinutes)}</span>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function LeafCorner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 120" aria-hidden="true" className={className}>
      <path d="M4 60C40 0 160 0 196 60C160 120 40 120 4 60Z" fill="#7DB547" />
      <path d="M6 60H194" stroke="#2F5722" strokeWidth="2" />
      <g stroke="#fff" strokeOpacity="0.3">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${20 + i * 12} 60l-10-30M${20 + i * 12} 60l-10 30`} />
        ))}
      </g>
    </svg>
  );
}

function Categories() {
  const { t, i18n } = useTranslation();
  const { data } = useCategories();
  return (
    <section aria-labelledby="cats" className="relative isolate overflow-hidden pt-16">
      <Sky className="-z-10" />
      <Banderitas className="absolute inset-x-0 top-0 -z-10" sag={34} offset={2} />
      <BahayKubo className="absolute bottom-10 -left-10 -z-10 hidden w-80 md:block lg:left-[4%]" />
      <BahayKubo
        flip
        className="absolute right-[-3rem] bottom-10 -z-10 hidden w-72 md:block lg:right-[4%]"
      />
      <div className="mx-auto max-w-3xl px-4 pt-6 text-center sm:px-8">
        <p className="font-script text-5xl text-ube-700 sm:text-6xl">
          {t('home.categoriesScript')}
        </p>
        <h2 id="cats" className="mt-1 text-2xl font-bold text-kape sm:text-3xl">
          {t('home.categories')}
        </h2>
      </div>
      {/* Wooden signpost with one painted arrow per category. */}
      <div className="relative mx-auto mt-6 w-full max-w-md px-4 pb-20">
        <div
          aria-hidden="true"
          className="bg-kahoy absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 rounded-t-md shadow-lg"
        />
        <ul className="relative space-y-3">
          {(data ?? []).map((c, i) => {
            const right = i % 2 === 0;
            return (
              <li
                key={c.slug}
                className={cx('flex', right ? 'justify-end pl-6' : 'justify-start pr-6')}
              >
                <Link
                  to={`/recipes?category=${c.slug}`}
                  className={cx(
                    'flex min-h-14 w-[88%] items-center gap-3 px-7 font-serif text-xl font-black shadow-[0_6px_0_rgb(0_0_0/0.18)] transition-transform hover:scale-[1.03] motion-reduce:hover:scale-100',
                    right
                      ? '[clip-path:polygon(0_0,88%_0,100%_50%,88%_100%,0_100%)] -rotate-2 justify-start'
                      : '[clip-path:polygon(12%_0,100%_0,100%_100%,12%_100%,0_50%)] rotate-2 justify-end',
                    SIGNS[i % SIGNS.length],
                  )}
                >
                  {pick(i18n.language, c.nameEn, c.nameFil)}
                  <span className="rounded-full bg-black/15 px-2 py-0.5 font-sans text-sm font-bold">
                    {c.recipeCount}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <Grass className="absolute inset-x-0 bottom-0 -z-10 h-16" />
    </section>
  );
}

function CardGrid({ recipes, loading }: { recipes?: RecipeCardData[]; loading: boolean }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-6">
      {loading
        ? Array.from({ length: 4 }, (_, i) => (
            <li key={i}>
              <RecipeCardSkeleton />
            </li>
          ))
        : recipes?.map((r) => (
            <li key={r.slug}>
              <RecipeCard recipe={r} />
            </li>
          ))}
    </ul>
  );
}

function Featured() {
  const { t } = useTranslation();
  const { data, isPending } = useRecipes({ featured: true, limit: 8 });
  return (
    <section aria-labelledby="featured" className="bg-banig border-y-8 border-latik py-16">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-script text-4xl text-ube sm:text-5xl">{t('home.featuredScript')}</p>
            <h2 id="featured" className="text-3xl font-bold sm:text-4xl">
              {t('home.featured')}
            </h2>
          </div>
          <Link to="/recipes" className={buttonClasses({ variant: 'secondary' })}>
            {t('home.seeAll')} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <CardGrid recipes={data?.data} loading={isPending} />
      </div>
    </section>
  );
}

function Laguna() {
  const { t, i18n } = useTranslation();
  const { data } = useProvinceRecipes('laguna');
  return (
    <section aria-labelledby="laguna" className="px-4 py-16 sm:px-8">
      <div className="bg-kahoy mx-auto flex max-w-7xl flex-wrap items-stretch gap-8 rounded-[2rem] p-5 text-white shadow-[var(--shadow-lift)] sm:p-8">
        <div className="flex flex-[1_1_18rem] flex-col justify-center gap-3 p-2">
          <p className="text-[13px] font-bold tracking-[0.14em] text-mangga-200 uppercase">
            {t('home.lagunaEyebrow')}
          </p>
          <h2
            id="laguna"
            className="font-script text-5xl font-normal whitespace-nowrap text-mangga sm:text-6xl"
          >
            {t('home.lagunaTitle')}
          </h2>
          <p className="max-w-md text-[17px] leading-relaxed">{t('home.lagunaBody')}</p>
          <Link
            to="/recipes?province=laguna"
            className={buttonClasses({ variant: 'accent' }, 'mt-2 self-start')}
          >
            {t('home.lagunaCta')}
          </Link>
        </div>
        {/* A window frame looking out over the lake, with the recipes hung as signboards. */}
        <div className="relative min-h-96 flex-[999_1_28rem] overflow-hidden rounded-2xl border-[14px] border-[#7a4a2c] shadow-[inset_0_0_0_3px_rgb(0_0_0/0.3)]">
          <LakeView className="absolute inset-0 size-full" />
          <ul className="relative flex h-full flex-wrap content-center items-center justify-center gap-5 p-5">
            {(data ?? []).map((r, i) => (
              <li key={r.slug} className={i % 2 ? 'rotate-2' : '-rotate-2'}>
                <Link
                  to={`/recipes/${r.slug}`}
                  className="flex w-64 items-center gap-3 rounded-2xl border-4 border-[#7a4a2c] bg-niyog-50 p-3 text-kape shadow-xl transition-transform hover:-translate-y-1 motion-reduce:hover:translate-y-0"
                >
                  <DessertIllustration
                    slug={r.slug}
                    category={r.category.slug}
                    className="size-20 flex-none"
                  />
                  <span className="min-w-0">
                    <span className="block font-script text-2xl">
                      {pick(i18n.language, r.nameEn, r.nameFil)}
                    </span>
                    <span className="block text-sm text-kape-muted">
                      {pick(i18n.language, r.shortDescriptionEn, r.shortDescriptionFil)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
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

const PAROL_COLORS = ['#F4B400', '#C0392B', '#4AA3DF', '#E46A9A', '#4E8D3A'];

function Pasko() {
  const { t, i18n } = useTranslation();
  const { data } = useRecipes({ occasion: 'pasko', limit: 50 });
  const picks = pickPasko(data?.data ?? []);
  if (!picks.length) return null;
  return (
    <section
      aria-labelledby="pasko"
      className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#24163a,#4f2d7a_60%,#3b2a20)] px-4 pt-10 pb-16 text-white sm:px-8"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-70"
        style={{
          backgroundImage:
            'radial-gradient(1.5px 1.5px at 10% 20%, #fff 50%, transparent 51%),' +
            'radial-gradient(1px 1px at 30% 8%, #fff 50%, transparent 51%),' +
            'radial-gradient(1.5px 1.5px at 55% 25%, #fff 50%, transparent 51%),' +
            'radial-gradient(1px 1px at 75% 12%, #fff 50%, transparent 51%),' +
            'radial-gradient(1.5px 1.5px at 90% 30%, #fff 50%, transparent 51%),' +
            'radial-gradient(1px 1px at 45% 40%, #fff 50%, transparent 51%)',
        }}
      />
      <div aria-hidden="true" className="mx-auto flex max-w-6xl justify-between px-2">
        {PAROL_COLORS.map((c, i) => (
          <Parol
            key={c}
            color={c}
            className={cx('w-12 sm:w-16', i % 2 ? 'mt-6' : '', i > 2 && 'hidden sm:block')}
          />
        ))}
      </div>
      <div className="mx-auto max-w-6xl text-center">
        <p className="text-[13px] font-bold tracking-[0.14em] text-mangga-200 uppercase">
          {t('home.paskoEyebrow')}
        </p>
        <h2 id="pasko" className="mt-1 font-script text-5xl font-normal text-mangga sm:text-6xl">
          {t('home.paskoTitle')}
        </h2>
      </div>
      <ul className="mx-auto mt-10 flex max-w-6xl flex-wrap justify-center gap-8">
        {picks.map((r) => (
          <li key={r.slug} className="w-72 text-center">
            <DessertIllustration
              slug={r.slug}
              category={r.category.slug}
              className="mx-auto w-56 drop-shadow-[0_0_30px_rgb(244_180_0/0.35)]"
            />
            <p className="mt-3 font-script text-4xl">{pick(i18n.language, r.nameEn, r.nameFil)}</p>
            <p className="mt-1 text-[15px] leading-relaxed text-niyog">
              {pick(i18n.language, r.shortDescriptionEn, r.shortDescriptionFil)}
            </p>
            <Link
              to={`/recipes/${r.slug}`}
              className={buttonClasses({ variant: 'accent' }, 'mt-4')}
            >
              {t('home.cookIt')}
              <span className="sr-only">: {pick(i18n.language, r.nameEn, r.nameFil)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
