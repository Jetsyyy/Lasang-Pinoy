import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Ingredient } from '@lasang-pinoy/shared';
import { PageBanner } from '../components/layout/PageBanner';
import { Seo } from '../components/Seo';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StatusViews';
import { useIngredients } from '../features/recipes/queries';
import { pick } from '../lib/content';

/** Case- and accent-insensitive match on every name an ingredient goes by. */
function matches(i: Ingredient, q: string): boolean {
  const norm = (s: string) =>
    s
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  const needle = norm(q.trim());
  if (!needle) return true;
  return [i.nameEn, i.nameFil, i.localName ?? '', i.slug].some((n) => norm(n).includes(needle));
}

export default function GlossaryPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const inputId = useId();
  const [q, setQ] = useState('');
  const { data, isPending, error, refetch } = useIngredients();

  const groups = useMemo(() => {
    const list = (data ?? [])
      .filter((i) => matches(i, q))
      .map((i) => ({ i, name: pick(lang, i.nameEn, i.nameFil) }))
      .sort((a, b) => a.name.localeCompare(b.name, lang));
    const byLetter = new Map<string, typeof list>();
    for (const item of list) {
      const letter = item.name.charAt(0).toUpperCase();
      byLetter.set(letter, [...(byLetter.get(letter) ?? []), item]);
    }
    return { total: list.length, letters: [...byLetter.entries()] };
  }, [data, q, lang]);

  return (
    <>
      <Seo title={t('glossary.title')} description={t('glossary.intro')} path="/ingredients" />
      <PageBanner title={t('glossary.title')} intro={t('glossary.intro')} />
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-8">
        <div className="flex max-w-xl flex-col gap-1.5">
          <label htmlFor={inputId} className="text-sm font-semibold">
            {t('glossary.searchLabel')}
          </label>
          <input
            id={inputId}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('glossary.searchPlaceholder')}
            className="h-12 rounded-full border-2 border-niyog-300 bg-niyog-50 px-5 text-[17px] placeholder:text-kape-muted"
          />
        </div>

        {error ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : isPending ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        ) : (
          <>
            <h2 className="eyebrow mt-8 text-kape-muted" aria-live="polite">
              {t('glossary.count', { count: groups.total })}
            </h2>
            {groups.total === 0 && <EmptyState>{t('glossary.empty')}</EmptyState>}
            {groups.letters.map(([letter, items]) => (
              <section key={letter} aria-labelledby={`letter-${letter}`} className="mt-6">
                <h3
                  id={`letter-${letter}`}
                  className="mb-2 font-display text-6xl leading-none text-ube"
                >
                  {letter}
                </h3>
                <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map(({ i, name }) => {
                    const other = pick(lang, i.nameFil, i.nameEn);
                    return (
                      <li key={i.slug}>
                        <Link
                          to={`/ingredients/${i.slug}`}
                          className="group flex h-full flex-col gap-1 border-t border-kape/15 py-5 transition-colors hover:border-ube"
                        >
                          <span className="flex items-baseline justify-between gap-3 font-display text-2xl leading-tight">
                            {name}
                            <span
                              aria-hidden="true"
                              className="text-base text-ube opacity-0 transition-opacity group-hover:opacity-100"
                            >
                              →
                            </span>
                          </span>
                          {other.toLowerCase() !== name.toLowerCase() && (
                            <span className="text-sm text-kape-muted italic">{other}</span>
                          )}
                          {(i.descriptionEn || i.descriptionFil) && (
                            <span className="mt-1 line-clamp-2 text-[15px] leading-snug">
                              {pick(lang, i.descriptionEn, i.descriptionFil)}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
    </>
  );
}
