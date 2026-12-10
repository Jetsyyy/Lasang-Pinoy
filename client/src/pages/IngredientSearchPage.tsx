import { useId, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../components/Button';
import { RecipeCard } from '../components/RecipeCard';
import { Seo } from '../components/Seo';
import { PageBanner } from '../components/layout/PageBanner';
import { RecipeCardSkeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StatusViews';
import { useRecipesByIngredient } from '../features/recipes/queries';
import { pick } from '../lib/content';

const MAX_INGREDIENTS = 10;

function readList(params: URLSearchParams): string[] {
  return [
    ...new Set(
      (params.get('i') ?? '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    ),
  ].slice(0, MAX_INGREDIENTS);
}

export default function IngredientSearchPage() {
  const { t, i18n } = useTranslation();
  const [params, setParams] = useSearchParams();
  const list = readList(params);
  const [draft, setDraft] = useState('');
  const inputId = useId();
  const { data, isPending, isFetching, error, refetch } = useRecipesByIngredient(list);

  const setList = (next: string[]) =>
    setParams(next.length ? { i: next.join(',') } : {}, { replace: false });

  const add = (e: FormEvent) => {
    e.preventDefault();
    const items = draft
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (items.length) setList([...new Set([...list, ...items])].slice(0, MAX_INGREDIENTS));
    setDraft('');
  };

  return (
    <>
      <PageBanner title={t('byIngredient.title')} intro={t('byIngredient.intro')} />
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-8">
        <Seo
          title={t('byIngredient.title')}
          description={t('byIngredient.intro')}
          path="/search/ingredients"
        />

        <form onSubmit={add} className="mt-6 flex max-w-2xl flex-wrap gap-2.5">
          <label htmlFor={inputId} className="sr-only">
            {t('byIngredient.inputLabel')}
          </label>
          <input
            id={inputId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('byIngredient.inputPlaceholder')}
            autoComplete="off"
            className="h-12 min-w-0 flex-[1_1_14rem] rounded-full border-2 border-niyog-300 bg-niyog-50 px-5 placeholder:text-kape-muted"
          />
          <Button type="submit">{t('byIngredient.add')}</Button>
        </form>

        {list.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={t('byIngredient.uses')}>
            {list.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => setList(list.filter((n) => n !== name))}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-kape px-4 font-semibold text-white hover:bg-latik-700"
                  aria-label={t('byIngredient.remove', { name })}
                >
                  {name}
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="3"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}

        <h2 className="sr-only">{t('byIngredient.results')}</h2>
        <div className="mt-8" aria-live="polite" aria-busy={isFetching}>
          {list.length === 0 ? (
            <EmptyState>{t('byIngredient.prompt')}</EmptyState>
          ) : error ? (
            <ErrorState message={error.message} onRetry={() => void refetch()} />
          ) : isPending ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-6">
              {Array.from({ length: 3 }, (_, i) => (
                <li key={i}>
                  <RecipeCardSkeleton />
                </li>
              ))}
            </ul>
          ) : data?.data.length === 0 ? (
            <EmptyState>{t('byIngredient.empty')}</EmptyState>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-6">
              {data?.data.map((r) => (
                <li key={r.slug}>
                  <RecipeCard
                    recipe={r}
                    footer={
                      <p className="mt-auto pt-2 text-sm">
                        <span className="font-semibold">{t('byIngredient.uses')}: </span>
                        {r.matchedIngredients
                          .map((m) => pick(i18n.language, m.nameEn, m.nameFil))
                          .join(', ')}
                      </p>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
