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
import {
  useCategories,
  useDessertOfTheDay,
  useProvinceRecipes,
  useRecipes,
} from '../features/recipes/queries';
import { pick, placeLabel } from '../lib/content';

const CATEGORY_SWATCH: Record<string, string> = {
  kakanin: '#E9D6B4',
  frozen: '#BFE0F0',
  baked: '#C98C55',
  minatamis: '#F4B400',
  steamed: '#B99AE0',
  fried: '#E3A35B',
};

const TRY_INGREDIENTS = ['malagkit', 'gata', 'ube', 'buko'];

/** Slanted bands cycle through these, poster-style. */
const BANDS = [
  'bg-latik-700 text-white',
  'bg-ube-700 text-white',
  'bg-mangga text-kape',
  'bg-pandan-800 text-white',
];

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
      <span className="sr-only">{t('app.tagline')}</span>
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
    <section className="mx-auto flex max-w-7xl flex-wrap items-center gap-12 px-4 pt-12 pb-16 sm:px-8 lg:pt-16">
      <div className="min-w-0 flex-[999_1_32rem] space-y-6">
        <p className="text-[13px] font-bold tracking-[0.12em] text-ube uppercase">
          {t('home.eyebrow')}
        </p>
        <h1 className="text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] font-black tracking-tight">
          {t('app.tagline')}
        </h1>
        <p className="max-w-xl text-[19px] leading-relaxed">{t('home.intro')}</p>
        <form role="search" onSubmit={submit} className="flex max-w-xl flex-wrap gap-2.5">
          <label htmlFor="home-search" className="sr-only">
            {t('home.searchLabel')}
          </label>
          <input
            id="home-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('home.searchPlaceholder')}
            className="h-14 min-w-0 flex-[1_1_16rem] rounded-full border-2 border-niyog-300 bg-niyog-50 px-5 text-[17px] placeholder:text-kape-muted"
          />
          <button type="submit" className={buttonClasses({ size: 'lg' })}>
            {t('home.searchButton')}
          </button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-latik-700">{t('home.ingredientPrompt')}</span>
          {TRY_INGREDIENTS.map((name) => (
            <ChipLink key={name} to={`/search/ingredients?i=${name}`}>
              {name}
            </ChipLink>
          ))}
        </div>
      </div>
      <div className="flex flex-[1_1_20rem] justify-center">
        <HeroBilao />
      </div>
    </section>
  );
}

function HeroBilao() {
  return (
    <svg
      viewBox="0 0 440 440"
      className="w-full max-w-md"
      role="img"
      aria-label="A bilao tray with ube halaya, leche flan and suman"
    >
      <circle cx="220" cy="220" r="205" fill="#E9D6B4" />
      <circle cx="220" cy="220" r="205" fill="none" stroke="#A47148" strokeWidth="10" />
      <circle
        cx="220"
        cy="220"
        r="180"
        fill="none"
        stroke="#C9A97A"
        strokeWidth="2"
        strokeDasharray="6 8"
      />
      <path d="M70 230Q220 120 370 230Q220 340 70 230Z" fill="#4E8D3A" opacity="0.9" />
      <path d="M70 230Q220 230 370 230" stroke="#3C6E2C" strokeWidth="3" fill="none" />
      <ellipse cx="160" cy="210" rx="62" ry="38" fill="#6B3FA0" />
      <ellipse cx="160" cy="202" rx="62" ry="30" fill="#8457BD" />
      <path d="M130 196q30-14 60 0" stroke="#B99AE0" strokeWidth="3" fill="none" />
      <path d="M240 250h96l-12-44h-72z" fill="#F4B400" />
      <path d="M252 206h72l-4-12h-64z" fill="#9A5A12" />
      <g transform="rotate(-18 245 275)">
        <rect x="190" y="262" width="110" height="26" rx="13" fill="#FFF3D6" />
        <rect x="200" y="268" width="90" height="14" rx="7" fill="#EADCB6" />
      </g>
    </svg>
  );
}

function DessertOfTheDay() {
  const { t, i18n } = useTranslation();
  const duration = useDuration();
  const { data: recipe, isPending } = useDessertOfTheDay();
  return (
    <section
      aria-labelledby="dotd"
      className="band-slant relative overflow-hidden bg-ube px-4 py-24 text-white sm:px-8"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-10">
        <div className="min-w-0 flex-[999_1_32rem] space-y-5">
          <h2
            id="dotd"
            className="font-sans text-[13px] font-bold tracking-[0.12em] text-mangga-200 uppercase"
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
              <p className="font-serif text-[clamp(3.5rem,9vw,8rem)] leading-[0.9] font-black tracking-tight uppercase">
                {pick(i18n.language, recipe.nameEn, recipe.nameFil)}
              </p>
              <p className="max-w-xl text-lg leading-relaxed">
                {pick(i18n.language, recipe.shortDescriptionEn, recipe.shortDescriptionFil)}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge tone="onDark">{placeLabel(recipe) ?? t('recipe.nationwide')}</Badge>
                <Badge tone="onDark">{duration(recipe.totalMinutes)}</Badge>
                <Badge tone="onDark">{t(`difficulty.${recipe.difficulty}`)}</Badge>
              </div>
              <Link
                to={`/recipes/${recipe.slug}`}
                className={buttonClasses({ variant: 'accent', size: 'lg' }, 'mt-2')}
              >
                {t('home.viewRecipe')}
              </Link>
            </>
          )}
        </div>
        <svg viewBox="0 0 320 320" className="w-full max-w-xs flex-[1_1_16rem]" aria-hidden="true">
          <circle cx="160" cy="160" r="150" fill="#5A3388" />
          <rect x="60" y="110" width="200" height="110" rx="28" fill="#3E2266" />
          <rect x="72" y="104" width="176" height="96" rx="24" fill="#8F63C9" />
          <path
            d="M92 130q34-18 68 0t68 0M92 160q34-18 68 0t68 0"
            stroke="#C4A6EC"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </section>
  );
}

function Categories() {
  const { t, i18n } = useTranslation();
  const { data } = useCategories();
  return (
    <section aria-labelledby="cats" className="mx-auto max-w-7xl space-y-5 px-4 pt-16 sm:px-8">
      <h2 id="cats" className="text-3xl font-bold sm:text-4xl">
        {t('home.categories')}
      </h2>
      <ul className="flex flex-wrap gap-3">
        {(data ?? []).map((c) => (
          <li key={c.slug}>
            <ChipLink
              to={`/recipes?category=${c.slug}`}
              swatch={CATEGORY_SWATCH[c.slug]}
              className="min-h-13 pl-2"
            >
              {pick(i18n.language, c.nameEn, c.nameFil)}
              <span className="text-kape-muted">{c.recipeCount}</span>
            </ChipLink>
          </li>
        ))}
      </ul>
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
    <section
      aria-labelledby="featured"
      className="mx-auto max-w-7xl space-y-6 px-4 pt-14 pb-16 sm:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="featured" className="text-3xl font-bold sm:text-4xl">
          {t('home.featured')}
        </h2>
        <Link to="/recipes" className="font-semibold text-ube underline-offset-4 hover:underline">
          {t('home.seeAll')} →
        </Link>
      </div>
      <CardGrid recipes={data?.data} loading={isPending} />
    </section>
  );
}

function Laguna() {
  const { t, i18n } = useTranslation();
  const { data } = useProvinceRecipes('laguna');
  return (
    <section aria-labelledby="laguna" className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
      <div className="flex flex-wrap items-center gap-8 rounded-[2rem] bg-pandan-800 p-8 text-white sm:p-10">
        <div className="flex-[1_1_18rem] space-y-3">
          <p className="text-[13px] font-bold tracking-[0.12em] text-mangga-200 uppercase">
            {t('home.lagunaEyebrow')}
          </p>
          <h2 id="laguna" className="text-4xl font-black sm:text-5xl">
            {t('home.lagunaTitle')}
          </h2>
          <p className="max-w-md text-[17px] leading-relaxed">{t('home.lagunaBody')}</p>
          <Link
            to="/recipes?province=laguna"
            className={buttonClasses({ variant: 'accent' }, 'mt-2')}
          >
            {t('home.lagunaCta')}
          </Link>
        </div>
        <ul className="grid flex-[999_1_28rem] grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4">
          {(data ?? []).map((r) => (
            <li key={r.slug}>
              <Link
                to={`/recipes/${r.slug}`}
                className="flex items-center gap-4 rounded-3xl bg-niyog p-4 text-kape hover:bg-niyog-50"
              >
                <svg viewBox="0 0 100 100" className="size-20 flex-none" aria-hidden="true">
                  <circle cx="50" cy="50" r="46" fill="#E9D6B4" stroke="#A47148" strokeWidth="4" />
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#C9A97A"
                    strokeWidth="1.5"
                    strokeDasharray="3 4"
                  />
                  <circle cx="50" cy="50" r="26" fill="#F3E7C4" />
                </svg>
                <span className="min-w-0">
                  <span className="block font-serif text-xl font-bold">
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
    </section>
  );
}

function Pasko() {
  const { t, i18n } = useTranslation();
  const { data } = useRecipes({ occasion: 'pasko', limit: 3 });
  if (!data?.data.length) return null;
  return (
    <section aria-labelledby="pasko">
      <h2 id="pasko" className="mx-auto mb-2 max-w-7xl px-4 text-3xl font-bold sm:px-8 sm:text-4xl">
        {t('home.paskoTitle')}
      </h2>
      <ul>
        {data.data.map((r, i) => (
          <li
            key={r.slug}
            className={`band-slant -mt-2 px-4 py-14 sm:px-8 ${BANDS[i % BANDS.length]}`}
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-4">
              <p className="font-serif text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] font-black tracking-tight uppercase">
                {pick(i18n.language, r.nameEn, r.nameFil)}
              </p>
              <div className="max-w-md space-y-2">
                <p className="text-base leading-relaxed">
                  {pick(i18n.language, r.shortDescriptionEn, r.shortDescriptionFil)}
                </p>
                <Link to={`/recipes/${r.slug}`} className="font-bold underline underline-offset-4">
                  {t('home.cookIt')} <span aria-hidden="true">→</span>
                  <span className="sr-only">: {pick(i18n.language, r.nameEn, r.nameFil)}</span>
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
