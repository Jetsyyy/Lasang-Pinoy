import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageBanner } from '../components/fiesta/PageBanner';
import { RecipeCard } from '../components/RecipeCard';
import { Seo } from '../components/Seo';
import { LoadingState, ErrorState } from '../components/StatusViews';
import { measureGuide } from '../features/glossary/measureGuide';
import { useIngredient } from '../features/recipes/queries';
import { ApiRequestError } from '../lib/api';
import { pick } from '../lib/content';
import { formatDecimal } from '../lib/units';
import NotFoundPage from './NotFoundPage';

export default function IngredientPage() {
  const { slug = '' } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { data: item, isPending, error, refetch } = useIngredient(slug);

  if (isPending) return <LoadingState />;
  if (error instanceof ApiRequestError && error.status === 404) return <NotFoundPage />;
  if (error || !item) return <ErrorState message={error?.message} onRetry={() => void refetch()} />;

  const name = pick(lang, item.nameEn, item.nameFil);
  const otherNames = [pick(lang, item.nameFil, item.nameEn), item.localName]
    .filter((n): n is string => Boolean(n))
    .filter((n, i, all) => n.toLowerCase() !== name.toLowerCase() && all.indexOf(n) === i);
  const description = pick(lang, item.descriptionEn, item.descriptionFil);
  const guide = measureGuide(item.densityGPerMl);

  return (
    <>
      <Seo
        title={name}
        description={description ?? t('glossary.intro')}
        path={`/ingredients/${item.slug}`}
      />
      <PageBanner title={name} intro={description ?? undefined} />
      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-6 pb-16 sm:px-8">
        <Link
          to="/ingredients"
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 font-semibold text-ube"
        >
          <span aria-hidden="true">←</span> {t('ingredient.back')}
        </Link>

        {otherNames.length > 0 && (
          <p className="text-lg">
            <span className="font-semibold">{t('ingredient.alsoCalled')}:</span>{' '}
            {otherNames.join(', ')}
          </p>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <section
            aria-labelledby="where"
            className="space-y-3 rounded-[var(--radius-card)] bg-niyog-50 p-6 shadow-[var(--shadow-card)]"
          >
            <h2 id="where" className="font-script text-3xl font-normal text-ube">
              {t('ingredient.whereToBuy')}
            </h2>
            <dl className="space-y-2 text-[16px] leading-relaxed">
              <div>
                <dt className="font-semibold">{t('ingredient.inPh')}</dt>
                <dd>
                  {item.whereToBuyPh ? pick(lang, item.whereToBuyPh, item.whereToBuyPhFil) : '—'}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">{t('ingredient.abroad')}</dt>
                <dd>
                  {item.whereToBuyAbroad
                    ? pick(lang, item.whereToBuyAbroad, item.whereToBuyAbroadFil)
                    : '—'}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="measuring"
            className="space-y-3 rounded-[var(--radius-card)] bg-mangga-100 p-6"
          >
            <h2 id="measuring" className="font-script text-3xl font-normal text-kape">
              {t('ingredient.measuring')}
            </h2>
            {guide.length ? (
              <>
                <p className="text-[15px]">{t('ingredient.measuringIntro')}</p>
                <ul className="grid grid-cols-2 gap-2">
                  {guide.map((row) => (
                    <li key={row.unit} className="rounded-2xl bg-niyog-50 px-3 py-2">
                      <span className="font-bold">
                        1 {row.unit === 'cup' ? t('units.cup_one') : t(`units.${row.unit}`)}
                      </span>{' '}
                      ≈ {formatDecimal(row.grams)} g
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-[15px] leading-relaxed">{t('ingredient.noDensity')}</p>
            )}
          </section>
        </div>

        {item.substitutes.length > 0 && (
          <section
            aria-labelledby="subs"
            className="space-y-3 rounded-[var(--radius-card)] bg-pandan-50 p-6"
          >
            <h2 id="subs" className="font-script text-3xl font-normal text-pandan-800">
              {t('ingredient.substitutes')}
            </h2>
            <ul className="space-y-2 text-[16px] leading-relaxed">
              {item.substitutes.map((s) => (
                <li key={s.id}>
                  <strong>
                    {s.substitute ? (
                      <Link to={`/ingredients/${s.substitute.slug}`} className="underline">
                        {pick(lang, s.substitute.nameEn, s.substitute.nameFil)}
                      </Link>
                    ) : (
                      s.substituteText && pick(lang, s.substituteText, s.substituteTextFil)
                    )}
                  </strong>
                  {s.ratio && ` (${t('recipe.ratio')} ${s.ratio})`}
                  {s.tasteImpactNote && `. ${pick(lang, s.tasteImpactNote, s.tasteImpactNoteFil)}`}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="used-in" className="space-y-4">
          <h2 id="used-in" className="font-script text-4xl font-normal text-ube">
            {t('ingredient.usedIn')}
          </h2>
          {item.recipes.length ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-6">
              {item.recipes.map((r) => (
                <li key={r.slug}>
                  <RecipeCard recipe={r} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-kape-muted">{t('ingredient.notUsed')}</p>
          )}
        </section>
      </div>
    </>
  );
}
