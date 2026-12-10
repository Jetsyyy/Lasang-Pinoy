import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UNIT_SYSTEMS, type RecipeDetail, type UnitSystem } from '@lasang-pinoy/shared';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { IngredientTile } from '../components/IngredientTile';
import { useDuration } from '../components/RecipeMeta';
import { Seo } from '../components/Seo';
import { ServingScaler } from '../components/ServingScaler';
import { Skeleton } from '../components/Skeleton';
import { ErrorState } from '../components/StatusViews';
import { Timer } from '../components/Timer';
import { DessertIllustration } from '../components/fiesta/DessertIllustration';
import { FallingLeaves } from '../components/fiesta/FallingLeaves';
import { FiestaStage } from '../components/fiesta/FiestaStage';
import { UnitToggle } from '../components/UnitToggle';
import { displayIngredients } from '../features/recipes/ingredientDisplay';
import { useRecipe } from '../features/recipes/queries';
import { ApiRequestError } from '../lib/api';
import { pick, placeLabel } from '../lib/content';
import { recipeJsonLd, serializeJsonLd } from '../lib/jsonLd';
import { useLocalStorage } from '../lib/useLocalStorage';
import NotFoundPage from './NotFoundPage';

const isUnitSystem = (v: unknown): v is UnitSystem =>
  typeof v === 'string' && (UNIT_SYSTEMS as readonly string[]).includes(v);

export default function RecipePage() {
  const { slug = '' } = useParams();
  const { data: recipe, error, isPending, refetch } = useRecipe(slug);

  if (isPending) return <RecipeSkeleton />;
  if (error instanceof ApiRequestError && error.status === 404) return <NotFoundPage />;
  if (error || !recipe)
    return <ErrorState message={error?.message} onRetry={() => void refetch()} />;
  // key: reset servings and ticks when moving to another recipe.
  return <RecipeView key={recipe.slug} recipe={recipe} />;
}

function RecipeView({ recipe }: { recipe: RecipeDetail }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const duration = useDuration();
  const [system, setSystem] = useLocalStorage<UnitSystem>(
    'lasang-pinoy.units',
    'metric',
    isUnitSystem,
  );
  const [servings, setServings] = useState(recipe.baseServings);
  const [checked, setChecked] = useState<ReadonlySet<number>>(new Set());
  const [shareNote, setShareNote] = useState('');
  const navigate = useNavigate();

  const groups = useMemo(
    () =>
      displayIngredients(recipe.ingredients, {
        system,
        baseServings: recipe.baseServings,
        servings,
        lang,
        t,
      }),
    [recipe, system, servings, lang, t],
  );

  const name = pick(lang, recipe.nameEn, recipe.nameFil);
  const description = pick(lang, recipe.shortDescriptionEn, recipe.shortDescriptionFil);
  const place = placeLabel(recipe) ?? t('recipe.nationwide');
  const path = `/recipes/${recipe.slug}`;
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const jsonLd = serializeJsonLd(
    recipeJsonLd(recipe, { url: `${origin}${path}`, image: `${origin}/og-image.png` }),
  );

  const toggle = (id: number, on: boolean) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareNote(t('recipe.copied'));
    } catch {
      // The user closed the share sheet; nothing to do.
    }
  }

  function startCooking() {
    void navigate(`${path}/cook?servings=${servings}`);
  }

  return (
    <article className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-8 lg:pb-0">
      <Seo title={name} description={description} path={path} type="article" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <Link
        to="/recipes"
        className="no-print mb-4 inline-flex min-h-11 items-center gap-2 rounded-full px-2 font-semibold text-ube"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          aria-hidden="true"
        >
          <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t('recipe.back')}
      </Link>

      {/* Hero: the dessert on a bilao, on a fiesta table by the capiz window */}
      <FiestaStage className="rounded-[2rem] shadow-[var(--shadow-lift)]">
        <FallingLeaves className="opacity-70" />
        <div className="no-print absolute top-4 right-4 z-10 flex gap-2">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => window.print()}
            aria-label={t('recipe.print')}
            title={t('recipe.print')}
            className="border-0 shadow-lg"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={() => void share()}
            aria-label={t('recipe.share')}
            className="border-0 shadow-lg"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
        </div>
        <span className="sr-only" aria-live="polite">
          {shareNote}
        </span>
        <div className="relative grid items-end gap-2 pt-20 md:grid-cols-[1fr_1.1fr] md:pt-24 print:block print:pt-0">
          <div className="relative order-2 md:order-1 print:hidden">
            <DessertIllustration
              slug={recipe.slug}
              category={recipe.category.slug}
              label={t('recipe.illustration', { name })}
              className="relative z-10 mx-auto -mb-16 w-[78%] max-w-sm drop-shadow-[0_22px_22px_rgb(0_0_0/0.5)] md:-mb-20"
            />
            <div
              aria-hidden="true"
              className="bg-kahoy h-24 border-t-8 border-[#7a4a2c] shadow-[inset_0_10px_20px_rgb(0_0_0/0.35)] md:h-28"
            />
          </div>

          <div className="order-1 flex flex-col gap-4 px-5 pb-4 sm:px-8 md:order-2 md:pb-10 print:px-0">
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="mangga">{place}</Badge>
              <Badge tone="onDark">
                {pick(lang, recipe.category.nameEn, recipe.category.nameFil)}
              </Badge>
              <Badge tone="onDark">{t(`difficulty.${recipe.difficulty}`)}</Badge>
            </div>
            <div>
              <h1 className="font-script text-[clamp(3rem,7vw,4.75rem)] leading-[1] font-normal text-shadow-poster">
                {name}
              </h1>
              {recipe.localName && recipe.localName.toLowerCase() !== name.toLowerCase() && (
                <p className="mt-1 font-serif text-lg text-mangga-200 italic">{recipe.localName}</p>
              )}
            </div>
            <p className="text-[17px] leading-relaxed text-niyog">{description}</p>
            <dl className="flex flex-wrap gap-2 text-[15px]">
              {(
                [
                  ['prep', recipe.prepMinutes],
                  ['cook', recipe.cookMinutes],
                  ['rest', recipe.restMinutes],
                ] as const
              )
                .filter(([, m]) => m > 0)
                .map(([key, m]) => (
                  <div key={key} className="flex gap-1 rounded-2xl bg-black/30 px-3 py-1.5">
                    <dt className="order-2 text-niyog">{t(`recipe.${key}`)}</dt>
                    <dd className="order-1 font-bold text-white">{duration(m)}</dd>
                  </div>
                ))}
              <div className="flex gap-1 rounded-2xl bg-mangga px-3 py-1.5 text-kape">
                <dt>{t('recipe.totalTime')}:</dt>
                <dd className="font-bold">{duration(recipe.totalMinutes)}</dd>
              </div>
            </dl>
            {/* Wrapper, because Button's own inline-flex would override `hidden`. */}
            <div className="no-print hidden lg:block">
              <Button variant="accent" size="lg" onClick={startCooking} className="shadow-lg">
                {t('recipe.startCooking')}
                <PlayIcon />
              </Button>
            </div>
            {recipe.isTested ? (
              <Badge tone="pandan" className="self-start" icon={<CheckIcon />}>
                {t('recipe.tested')}
              </Badge>
            ) : (
              <p className="flex items-center gap-2 text-sm text-niyog">
                <InfoIcon />
                {t('recipe.untested')}
              </p>
            )}
          </div>
        </div>
      </FiestaStage>

      {/* Origin story */}
      <section
        aria-labelledby="origin"
        className="print-plain bg-dahon relative mt-6 overflow-hidden rounded-[var(--radius-card)] p-6 text-white shadow-[var(--shadow-card)] sm:p-8 print:px-0"
      >
        <h2 id="origin" className="font-script text-4xl font-normal text-mangga sm:text-5xl">
          {t('recipe.whyProud')}
        </h2>
        <p className="mt-3 max-w-3xl text-[17px] leading-relaxed">
          {pick(lang, recipe.originStoryEn, recipe.originStoryFil)}
        </p>
        {!recipe.originVerified && (
          <p className="mt-3 text-sm text-mangga-200">{t('recipe.originUnverified')}</p>
        )}
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
        {/* Ingredients */}
        <div className="space-y-6 lg:sticky lg:top-4">
          <section
            aria-labelledby="ingredients"
            className="space-y-4 rounded-[var(--radius-card)] border-[6px] border-[#d7ae6e] bg-niyog-50 p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="ingredients" className="font-script text-4xl font-normal text-ube">
                {t('recipe.ingredients')}
              </h2>
              <span className="text-sm text-kape-muted print:hidden" aria-live="polite">
                {t('recipe.checkedCount', {
                  checked: checked.size,
                  total: recipe.ingredients.length,
                })}
              </span>
            </div>
            <div className="no-print space-y-3">
              <UnitToggle value={system} onChange={setSystem} />
              <ServingScaler
                baseServings={recipe.baseServings}
                servings={servings}
                onChange={setServings}
              />
              <p className="text-sm font-semibold" aria-live="polite">
                {t('recipe.servings', { count: servings })}
              </p>
            </div>
            {groups.map((group, gi) => (
              <div key={`${group.label ?? 'main'}-${gi}`} className="space-y-2">
                {group.label && (
                  <h3 className="font-sans text-[13px] font-bold tracking-wider text-latik-700 uppercase">
                    {group.label}
                  </h3>
                )}
                <ul className="grid grid-cols-2 gap-2">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <IngredientTile
                        amount={item.amount}
                        name={item.name}
                        note={item.note}
                        conversionNote={item.conversionNote}
                        checked={checked.has(item.id)}
                        onChange={(on) => toggle(item.id, on)}
                        about={{
                          href: `/ingredients/${item.slug}`,
                          label: t('ingredient.about', { name: item.name }),
                        }}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          {recipe.substitutes.length > 0 && (
            <section
              aria-labelledby="substitutes"
              className="space-y-3 rounded-[var(--radius-card)] bg-pandan-50 p-5"
            >
              <h2 id="substitutes" className="text-xl font-bold text-pandan-800">
                {t('recipe.substitutes')}
              </h2>
              <ul className="space-y-3">
                {recipe.substitutes.map((s) => (
                  <li key={s.id} className="text-[15px] leading-relaxed">
                    <p className="font-semibold text-pandan-800">
                      {t('recipe.substituteFor', {
                        name: pick(
                          lang,
                          s.forIngredient.nameEn,
                          s.forIngredient.nameFil,
                        ).toLowerCase(),
                      })}
                    </p>
                    <p>
                      <strong>
                        {s.substitute
                          ? pick(lang, s.substitute.nameEn, s.substitute.nameFil)
                          : s.substituteText && pick(lang, s.substituteText, s.substituteTextFil)}
                      </strong>
                      {s.ratio && ` (${t('recipe.ratio')} ${s.ratio})`}
                      {s.tasteImpactNote &&
                        `. ${pick(lang, s.tasteImpactNote, s.tasteImpactNoteFil)}`}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Steps */}
        <div className="space-y-6">
          <section aria-labelledby="steps" className="space-y-3">
            <h2 id="steps" className="px-1 font-script text-4xl font-normal text-ube">
              {t('recipe.steps')}
            </h2>
            <ol className="space-y-3">
              {recipe.steps.map((step) => (
                <li
                  key={step.stepNumber}
                  tabIndex={-1}
                  className="flex scroll-mt-4 gap-4 rounded-3xl border-l-8 border-pandan bg-niyog-50 p-5 shadow-[var(--shadow-card)] print:break-inside-avoid print:p-3"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-11 flex-none items-center justify-center rounded-full bg-mangga font-serif text-lg font-black shadow-[0_0_0_4px_#fdf1d3,0_0_0_6px_#f4b400]"
                  >
                    {step.stepNumber}
                  </span>
                  <div className="min-w-0 space-y-3">
                    <p className="text-[17px] leading-relaxed">
                      <span className="sr-only">{t('recipe.step', { n: step.stepNumber })}: </span>
                      {pick(lang, step.instructionEn, step.instructionFil)}
                    </p>
                    {(step.tipEn || step.tipFil) && (
                      <p className="rounded-2xl bg-mangga-100 px-4 py-2.5 text-[15px]">
                        <strong>{t('recipe.tip')}:</strong> {pick(lang, step.tipEn, step.tipFil)}
                      </p>
                    )}
                    {step.timerSeconds && (
                      <Timer seconds={step.timerSeconds} className="no-print" />
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {recipe.troubleshooting.length > 0 && (
            <section
              aria-labelledby="troubleshooting"
              className="space-y-4 rounded-[var(--radius-card)] bg-mangga-100 p-6"
            >
              <h2 id="troubleshooting" className="text-2xl font-bold">
                {t('recipe.troubleshooting')}
              </h2>
              {recipe.troubleshooting.map((item) => (
                <div key={item.id} className="space-y-1 print:break-inside-avoid">
                  <h3 className="text-lg font-bold">
                    {pick(lang, item.problemEn, item.problemFil)}
                  </h3>
                  <p className="text-[15px] leading-relaxed">
                    <strong>{t('recipe.cause')}:</strong> {pick(lang, item.causeEn, item.causeFil)}
                  </p>
                  <p className="text-[15px] leading-relaxed">
                    <strong>{t('recipe.fix')}:</strong> {pick(lang, item.fixEn, item.fixFil)}
                  </p>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>

      <p className="mt-8 hidden text-sm print:block">
        {t('recipe.printedFrom', { url: `${origin}${path}` })}
      </p>

      {/* Start cooking — sticky at the bottom on phones and tablets */}
      <div className="no-print fixed inset-x-4 bottom-4 z-20 lg:hidden">
        <Button size="lg" onClick={startCooking} className="w-full justify-between pr-2 pl-7">
          {t('recipe.startCooking')}
          <span className="flex size-11 items-center justify-center rounded-full bg-white text-ube">
            <PlayIcon />
          </span>
        </Button>
      </div>
    </article>
  );
}

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
    >
      <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" strokeLinecap="round" />
    </svg>
  );
}

function RecipeSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pt-16 sm:px-8" aria-busy="true">
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-72" />
        <div className="space-y-4 py-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-20" />
        </div>
      </div>
      <Skeleton className="h-36" />
    </div>
  );
}
