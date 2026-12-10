import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RecipeCard } from '../components/RecipeCard';
import { Seo } from '../components/Seo';
import { RecipeCardSkeleton, Skeleton } from '../components/Skeleton';
import { ErrorState } from '../components/StatusViews';
import { PageBanner } from '../components/fiesta/PageBanner';
import { joinMap, type MapEntry } from '../features/map/mapData';
import { PH_MAP_VIEWBOX, PH_PROVINCES } from '../features/map/phMap.generated';
import { useProvinceRecipes, useRegions } from '../features/recipes/queries';
import { cx } from '../lib/content';

const FILL = {
  none: '#efe5d2',
  has: '#f4b400',
  hasHover: 'hover:fill-[#ffd257]',
  selected: '#6b3fa0',
};

export default function MapPage() {
  const { t } = useTranslation();
  const { data: regions, error, isPending, refetch } = useRegions();
  const [params] = useSearchParams();
  const selected = params.get('province');

  const entries = useMemo(() => (regions ? joinMap(regions, PH_PROVINCES).entries : []), [regions]);
  const bySlug = useMemo(() => new Map(entries.map((e) => [e.slug, e])), [entries]);
  const current = selected ? bySlug.get(selected) : undefined;

  return (
    <>
      <Seo title={t('map.title')} description={t('map.intro')} path="/map" />
      <PageBanner title={t('map.title')} intro={t('map.intro')} />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <figure className="relative self-start rounded-[2rem] bg-langit-50 p-4 shadow-[var(--shadow-card)] sm:p-6 lg:sticky lg:top-4">
          {/* Mouse/touch shortcut; the list beside it is the keyboard and screen-reader route. */}
          <svg
            viewBox={PH_MAP_VIEWBOX}
            className="mx-auto h-auto max-h-[78svh] w-full"
            aria-hidden="true"
          >
            <defs>
              <pattern id="map-waves" width="24" height="12" patternUnits="userSpaceOnUse">
                <path
                  d="M0 6q6-5 12 0t12 0"
                  fill="none"
                  stroke="#4aa3df"
                  strokeOpacity="0.18"
                  strokeWidth="1.2"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#map-waves)" />
            {PH_PROVINCES.map((p) => {
              const entry = bySlug.get(p.slug);
              if (!entry) {
                return (
                  <path key={p.slug} d={p.d} fill={FILL.none} stroke="#fff" strokeWidth="0.8" />
                );
              }
              const isSelected = p.slug === selected;
              return (
                <Link
                  key={p.slug}
                  to={{ search: `?province=${p.slug}` }}
                  replace
                  preventScrollReset
                  tabIndex={-1}
                  className="cursor-pointer"
                >
                  <title>
                    {t('map.provinceCount', { name: entry.name, count: entry.recipeCount })}
                  </title>
                  <path
                    d={p.d}
                    fill={isSelected ? FILL.selected : FILL.has}
                    className={cx('transition-colors', !isSelected && FILL.hasHover)}
                    stroke="#fff"
                    strokeWidth="0.8"
                  />
                </Link>
              );
            })}
            {/* Pins, so small islands like Camiguin are easy to spot and tap. */}
            {PH_PROVINCES.filter((p) => bySlug.has(p.slug)).map((p) => {
              const isSelected = p.slug === selected;
              return (
                <Link
                  key={`pin-${p.slug}`}
                  to={{ search: `?province=${p.slug}` }}
                  replace
                  preventScrollReset
                  tabIndex={-1}
                  className="cursor-pointer"
                >
                  <circle
                    cx={p.cx}
                    cy={p.cy}
                    r={isSelected ? 11 : 8}
                    fill={isSelected ? FILL.selected : '#c0392b'}
                    stroke="#fff"
                    strokeWidth="3"
                  />
                </Link>
              );
            })}
          </svg>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Legend color={FILL.has} label={t('map.legendHas')} />
            <Legend color={FILL.selected} label={t('map.legendSelected')} />
            <Legend color={FILL.none} label={t('map.legendNone')} />
          </ul>
          <figcaption className="mt-2 text-xs text-latik-700">{t('map.attribution')}</figcaption>
        </figure>

        <div className="space-y-8">
          <section aria-labelledby="map-provinces" className="space-y-4">
            <h2 id="map-provinces" className="font-script text-4xl font-normal text-ube">
              {t('map.pick')}
            </h2>
            {isPending && <Skeleton className="h-32" />}
            {error && <ErrorState message={error.message} onRetry={() => void refetch()} />}
            {regions?.map((region) => {
              const inRegion = entries.filter((e) => e.region.slug === region.slug);
              if (inRegion.length === 0) return null;
              return (
                <div key={region.slug} className="space-y-2">
                  <h3 className="text-lg font-bold">{region.name}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {inRegion.map((e) => (
                      <li key={e.slug}>
                        <Link
                          to={{ search: `?province=${e.slug}` }}
                          replace
                          preventScrollReset
                          aria-current={e.slug === selected ? 'true' : undefined}
                          className={cx(
                            'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-semibold transition-colors',
                            e.slug === selected
                              ? 'border-ube bg-ube text-white'
                              : 'border-niyog-300 bg-niyog-50 text-kape hover:border-ube',
                          )}
                        >
                          {e.name}
                          <span
                            className={cx(
                              'rounded-full px-2 text-sm',
                              e.slug === selected ? 'bg-white/20' : 'bg-mangga-100',
                            )}
                          >
                            {e.recipeCount}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            <p className="text-[15px] text-latik-700">
              {t('map.nationwide')}{' '}
              <Link to="/recipes" className="font-semibold text-ube underline underline-offset-4">
                {t('map.allRecipes')}
              </Link>
            </p>
          </section>

          {current && <ProvinceRecipes key={current.slug} entry={current} />}
          {selected && regions && !current && (
            <p role="status" className="rounded-2xl bg-mangga-100 p-4">
              {t('map.unknown')}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

function ProvinceRecipes({ entry }: { entry: MapEntry }) {
  const { t } = useTranslation();
  const { data, error, isPending, refetch } = useProvinceRecipes(entry.slug);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Bring the results into view (the map sits above them on phones) and announce them.
  useEffect(() => {
    const h = headingRef.current;
    if (!h) return;
    h.focus({ preventScroll: true });
    const top = h.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.8) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  return (
    <section aria-labelledby="map-selected" className="scroll-mt-4 space-y-4">
      <div>
        <h2
          id="map-selected"
          ref={headingRef}
          tabIndex={-1}
          className="font-script text-4xl font-normal text-ube focus:outline-none"
        >
          {t('map.from', { name: entry.name })}
        </h2>
        <p className="text-[15px] text-latik-700">
          {entry.region.name} · {t('recipes.results', { count: entry.recipeCount })}
        </p>
      </div>
      {isPending && (
        <ul className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: Math.min(entry.recipeCount, 4) }, (_, i) => (
            <li key={i}>
              <RecipeCardSkeleton />
            </li>
          ))}
        </ul>
      )}
      {error && <ErrorState message={error.message} onRetry={() => void refetch()} />}
      {data && (
        <ul className="grid gap-5 sm:grid-cols-2">
          {data.map((r) => (
            <li key={r.slug}>
              <RecipeCard recipe={r} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="size-4 rounded-full border border-white shadow-sm"
        style={{ background: color }}
      />
      {label}
    </li>
  );
}
