import { useId, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DIFFICULTIES, OCCASIONS } from '@lasang-pinoy/shared/constants';
import type { RecipeListQuery } from '@lasang-pinoy/shared';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { RecipeCard } from '../components/RecipeCard';
import { useDuration } from '../components/RecipeMeta';
import { Seo } from '../components/Seo';
import { PageBanner } from '../components/layout/PageBanner';
import { RecipeCardSkeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StatusViews';
import { useCategories, useRecipes, useRegions } from '../features/recipes/queries';
import { pick } from '../lib/content';
import { useSharedSchemas, type SharedSchemas } from '../lib/sharedSchemas';

const PAGE_SIZE = 12;
const TIME_OPTIONS = [30, 60, 120, 240];
const FILTER_KEYS = [
  'q',
  'category',
  'region',
  'province',
  'difficulty',
  'maxTime',
  'occasion',
] as const;

/** Reads filters from the URL, dropping anything invalid instead of failing. */
function readFilters(
  params: URLSearchParams,
  recipeListQuerySchema: SharedSchemas['recipeListQuerySchema'],
): RecipeListQuery {
  const raw = Object.fromEntries(params.entries());
  const parsed = recipeListQuerySchema.safeParse({ ...raw, limit: PAGE_SIZE });
  if (parsed.success) return parsed.data;
  const bad = new Set(parsed.error.issues.map((i) => String(i.path[0])));
  const cleaned = Object.fromEntries(Object.entries(raw).filter(([k]) => !bad.has(k)));
  return recipeListQuerySchema.parse({ ...cleaned, limit: PAGE_SIZE });
}

/**
 * The banner draws at once; the filters and results follow when the shared schemas (zod) have
 * loaded, which happens alongside the first API request.
 */
export default function RecipesPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const shared = useSharedSchemas();
  const { data: regions } = useRegions();
  const provinceName = regions
    ?.flatMap((r) => r.provinces)
    .find((p) => p.slug === params.get('province'))?.name;

  return (
    <>
      <PageBanner
        title={
          <>
            {t('recipes.title')}
            {provinceName && <span className="text-mangga"> · {provinceName}</span>}
          </>
        }
        intro={t('recipes.intro')}
        eyebrow={t('recipes.eyebrow')}
        photos={['ube-halaya', 'bibingka', 'halo-halo']}
      />
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-8">
        <Seo title={t('recipes.title')} description={t('recipes.intro')} path="/recipes" />
        {shared ? (
          <RecipeBrowser querySchema={shared.recipeListQuerySchema} />
        ) : (
          <CardGridSkeleton />
        )}
      </div>
    </>
  );
}

function CardGridSkeleton() {
  return (
    <ul
      className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-6"
      aria-busy="true"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i}>
          <RecipeCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

function RecipeBrowser({ querySchema }: { querySchema: SharedSchemas['recipeListQuerySchema'] }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const duration = useDuration();
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params, querySchema);
  const { data, isPending, isFetching, error, refetch } = useRecipes(filters);
  const { data: categories } = useCategories();
  const { data: regions } = useRegions();
  const [q, setQ] = useState(filters.q ?? '');
  const ids = { q: useId(), region: useId(), difficulty: useId(), time: useId() };

  // Keep the search box in step when the URL changes (back button, "clear filters").
  const [syncedQ, setSyncedQ] = useState(filters.q);
  if (syncedQ !== filters.q) {
    setSyncedQ(filters.q);
    setQ(filters.q ?? '');
  }

  function update(
    changes: Partial<Record<(typeof FILTER_KEYS)[number] | 'page', string | undefined>>,
  ) {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      if (!('page' in changes)) next.delete('page');
      return next;
    });
  }

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    update({ q: q.trim() || undefined });
  };

  const hasFilters = FILTER_KEYS.some((k) => params.get(k));
  const total = data?.meta.total ?? 0;

  return (
    <>
      <form role="search" onSubmit={submitSearch} className="mt-6 flex max-w-2xl gap-2.5">
        <label htmlFor={ids.q} className="sr-only">
          {t('recipes.searchLabel')}
        </label>
        <input
          id={ids.q}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('recipes.searchPlaceholder')}
          className="h-12 min-w-0 flex-1 rounded-full border-2 border-niyog-300 bg-niyog-50 px-5 placeholder:text-kape-muted"
        />
        <Button type="submit">{t('home.searchButton')}</Button>
      </form>

      <section aria-label={t('recipes.filters')} className="mt-6 space-y-4">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="mb-2 text-sm font-semibold">{t('recipes.category')}</legend>
          {(categories ?? []).map((c) => (
            <Chip
              key={c.slug}
              selected={filters.category === c.slug}
              onClick={() => update({ category: filters.category === c.slug ? undefined : c.slug })}
            >
              {pick(lang, c.nameEn, c.nameFil)}
            </Chip>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="mb-2 text-sm font-semibold">{t('recipes.occasion')}</legend>
          {OCCASIONS.map((o) => (
            <Chip
              key={o}
              selected={filters.occasion === o}
              onClick={() => update({ occasion: filters.occasion === o ? undefined : o })}
            >
              {t(`occasion.${o}`)}
            </Chip>
          ))}
        </fieldset>
        <div className="flex flex-wrap items-end gap-4">
          <Select
            id={ids.region}
            label={t('recipes.region')}
            value={filters.region ?? ''}
            onChange={(v) => update({ region: v || undefined, province: undefined })}
            options={(regions ?? []).map((r) => ({ value: r.slug, label: r.name }))}
          />
          <Select
            id={ids.difficulty}
            label={t('recipes.difficulty')}
            value={filters.difficulty ?? ''}
            onChange={(v) => update({ difficulty: v || undefined })}
            options={DIFFICULTIES.map((d) => ({ value: d, label: t(`difficulty.${d}`) }))}
          />
          <Select
            id={ids.time}
            label={t('recipes.maxTime')}
            value={filters.maxTime ? String(filters.maxTime) : ''}
            onChange={(v) => update({ maxTime: v || undefined })}
            options={TIME_OPTIONS.map((m) => ({
              value: String(m),
              label: t('recipes.upTo', { time: duration(m) }),
            }))}
          />
          {hasFilters && (
            <Button variant="ghost" onClick={() => setParams(new URLSearchParams())}>
              {t('recipes.clearFilters')}
            </Button>
          )}
        </div>
      </section>

      <h2
        className="mt-8 mb-4 font-sans text-base font-semibold"
        aria-live="polite"
        aria-busy={isFetching}
      >
        {isPending ? t('status.loading') : t('recipes.results', { count: total })}
      </h2>

      {error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : isPending ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-6" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i}>
              <RecipeCardSkeleton />
            </li>
          ))}
        </ul>
      ) : total === 0 ? (
        <EmptyState>{t('recipes.empty')}</EmptyState>
      ) : (
        <ul
          className={`grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-6 transition-opacity ${isFetching ? 'opacity-60' : ''}`}
        >
          {data?.data.map((r) => (
            <li key={r.slug}>
              <RecipeCard recipe={r} />
            </li>
          ))}
        </ul>
      )}

      {data && data.meta.totalPages > 1 && (
        <nav
          aria-label={t('recipes.pagination')}
          className="mt-10 flex items-center justify-center gap-4"
        >
          <Button
            variant="secondary"
            disabled={data.meta.page <= 1}
            onClick={() => update({ page: String(data.meta.page - 1) })}
          >
            {t('recipes.previous')}
          </Button>
          <span className="text-sm">
            {t('recipes.page', { page: data.meta.page, total: data.meta.totalPages })}
          </span>
          <Button
            variant="secondary"
            disabled={data.meta.page >= data.meta.totalPages}
            onClick={() => update({ page: String(data.meta.page + 1) })}
          >
            {t('recipes.next')}
          </Button>
        </nav>
      )}
    </>
  );
}

function Select({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 min-w-40 rounded-2xl border-[1.5px] border-niyog-300 bg-niyog-50 px-3"
      >
        <option value="">{t('recipes.any')}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
