import { RECIPE_HERO_SIZES } from '../lib/photoSizes';
import { useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UNIT_SYSTEMS } from '@lasang-pinoy/shared/constants';
import type { RecipeDetail, UnitSystem } from '@lasang-pinoy/shared';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { IngredientTile } from '../components/IngredientTile';
import { useDuration } from '../components/RecipeMeta';
import { Seo } from '../components/Seo';
import { ServingScaler } from '../components/ServingScaler';
import { Skeleton } from '../components/Skeleton';
import { ErrorState } from '../components/StatusViews';
import { Timer } from '../components/Timer';
import { Embers } from '../components/fx/Embers';
import { Banderitas } from '../components/fx/Banderitas';
import { DessertPhoto } from '../components/immersive/DessertPhoto';
import { Reveal } from '../components/immersive/Reveal';
import { Tilt } from '../components/immersive/Tilt';
import { UnitToggle } from '../components/UnitToggle';
import { photoFor } from '../features/photos/photos';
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

  const photo = photoFor(recipe.slug);
  const times = (
    [
      ['prep', recipe.prepMinutes],
      ['cook', recipe.cookMinutes],
      ['rest', recipe.restMinutes],
    ] as const
  ).filter(([, m]) => m > 0);

  return (
    <article className="pb-28 lg:pb-0">
      <Seo title={name} description={description} path={path} type="article" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      {/* Hero: the photograph, tilting in 3D, beside an editorial title block. */}
      <header className="print-plain on-dark grain bg-gabi-glow relative isolate overflow-hidden text-capiz">
        <Embers density={0.5} fiesta />
        <Banderitas className="absolute inset-x-0 top-[116px] md:top-[76px]" count={22} sag={18} />
        <div className="mx-auto max-w-7xl px-4 pt-40 pb-16 sm:px-8 md:pt-32 lg:pb-24">
          <div className="no-print flex items-center justify-between gap-3">
            <Link
              to="/recipes"
              className="inline-flex min-h-11 items-center gap-2 text-[14px] text-capiz/80 hover:text-white"
            >
              <span aria-hidden="true">←</span>
              {t('recipe.back')}
            </Link>
            <div className="flex gap-2">
              <IconButton label={t('recipe.print')} onClick={() => window.print()}>
                <path
                  d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </IconButton>
              <IconButton label={t('recipe.share')} onClick={() => void share()}>
                <path
                  d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </IconButton>
            </div>
          </div>
          <span className="sr-only" aria-live="polite">
            {shareNote}
          </span>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
            <figure className="print:hidden">
              <Tilt max={6}>
                <div className="photo-frame aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]">
                  <DessertPhoto slug={recipe.slug} name={name} priority sizes={RECIPE_HERO_SIZES} />
                </div>
              </Tilt>
              {photo && (
                <figcaption className="mt-3 text-[12px] text-capiz/70">
                  <a
                    href={photo.source}
                    className="underline-offset-4 hover:underline"
                    rel="noopener"
                  >
                    {t('photo.credit', { author: photo.author, license: photo.license })}
                  </a>
                </figcaption>
              )}
            </figure>

            <div className="space-y-6">
              <p className="eyebrow flex flex-wrap gap-x-3 gap-y-1 text-mangga-200">
                <span>{place}</span>
                <span aria-hidden="true">/</span>
                <span>{pick(lang, recipe.category.nameEn, recipe.category.nameFil)}</span>
                <span aria-hidden="true">/</span>
                <span>{t(`difficulty.${recipe.difficulty}`)}</span>
              </p>
              <div>
                <h1 className="font-display text-[clamp(3.25rem,8vw,7rem)]">{name}</h1>
                {recipe.localName && recipe.localName.toLowerCase() !== name.toLowerCase() && (
                  <p className="font-script mt-3 text-2xl text-mangga-200">{recipe.localName}</p>
                )}
              </div>
              <p className="max-w-xl text-lg leading-relaxed text-capiz/85">{description}</p>
              <dl className="flex flex-wrap border-y border-white/15">
                {times.map(([key, m]) => (
                  <div
                    key={key}
                    className="flex flex-col-reverse border-r border-white/15 py-4 pr-6 pl-0 [&:not(:first-child)]:pl-6"
                  >
                    <dt className="eyebrow mt-1 text-[10px] text-capiz/70">{t(`recipe.${key}`)}</dt>
                    <dd className="font-display text-3xl">{duration(m)}</dd>
                  </div>
                ))}
                <div className="flex flex-col-reverse py-4 pl-6">
                  <dt className="eyebrow mt-1 text-[10px] text-mangga-200">
                    {t('recipe.totalTime')}
                  </dt>
                  <dd className="font-display text-3xl text-mangga">
                    {duration(recipe.totalMinutes)}
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {/* Wrapper, because Button's own inline-flex would override `hidden`. */}
                <div className="no-print hidden lg:block">
                  <Button
                    variant="accent"
                    size="lg"
                    onClick={startCooking}
                    className="text-gabi shadow-[0_18px_40px_-12px_rgb(244_180_0/0.6)]"
                  >
                    {t('recipe.startCooking')}
                    <PlayIcon />
                  </Button>
                </div>
                {recipe.isTested ? (
                  <Badge tone="pandan" icon={<CheckIcon />}>
                    {t('recipe.tested')}
                  </Badge>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-capiz/75">
                    <InfoIcon />
                    {t('recipe.untested')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Origin story: an editorial pull-quote. */}
      <section aria-labelledby="origin" className="bg-niyog px-4 py-20 sm:px-8 print:py-6">
        <Reveal className="mx-auto max-w-4xl">
          <h2 id="origin" className="eyebrow text-latik-700">
            {t('recipe.whyProud')}
          </h2>
          <p className="mt-6 font-serif text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.35] text-kape [font-variation-settings:'opsz'_72] first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[4.5em] first-letter:leading-[0.8] first-letter:text-ube">
            {pick(lang, recipe.originStoryEn, recipe.originStoryFil)}
          </p>
          {!recipe.originVerified && (
            <p className="mt-6 text-sm text-kape-muted">{t('recipe.originUnverified')}</p>
          )}
        </Reveal>
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-14">
          {/* Ingredients */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <section
              aria-labelledby="ingredients"
              className="space-y-5 border-t-2 border-kape pt-6"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="ingredients" className="font-display text-4xl">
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
                  <ul className="grid grid-cols-2 gap-x-4">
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
                className="space-y-3 border-t border-niyog-300 pt-6"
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
            <section aria-labelledby="steps" className="space-y-2 border-t-2 border-kape pt-6">
              <h2 id="steps" className="font-display text-4xl">
                {t('recipe.steps')}
              </h2>
              <ol className="divide-y divide-niyog-300">
                {recipe.steps.map((step) => (
                  <li
                    key={step.stepNumber}
                    tabIndex={-1}
                    className="flex scroll-mt-20 gap-6 py-7 print:break-inside-avoid print:py-3"
                  >
                    <span
                      aria-hidden="true"
                      className="font-script w-12 flex-none text-right text-5xl leading-none text-ube"
                    >
                      {String(step.stepNumber).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 space-y-3">
                      <p className="text-[18px] leading-relaxed">
                        <span className="sr-only">
                          {t('recipe.step', { n: step.stepNumber })}:{' '}
                        </span>
                        {pick(lang, step.instructionEn, step.instructionFil)}
                      </p>
                      {(step.tipEn || step.tipFil) && (
                        <p className="border-l-2 border-mangga pl-4 text-[15px] text-kape-muted">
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
                className="space-y-5 bg-gabi p-8 text-capiz on-dark print:bg-transparent print:p-0 print:text-black"
              >
                <h2 id="troubleshooting" className="font-display text-3xl">
                  {t('recipe.troubleshooting')}
                </h2>
                {recipe.troubleshooting.map((item) => (
                  <div key={item.id} className="space-y-1 print:break-inside-avoid">
                    <h3 className="font-script text-xl text-mangga-200">
                      {pick(lang, item.problemEn, item.problemFil)}
                    </h3>
                    <p className="text-[15px] leading-relaxed">
                      <strong>{t('recipe.cause')}:</strong>{' '}
                      {pick(lang, item.causeEn, item.causeFil)}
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
      </div>

      {/* Start cooking — sticky at the bottom on phones and tablets */}
      <div className="no-print fixed inset-x-4 bottom-4 z-20 lg:hidden">
        <Button
          size="lg"
          variant="accent"
          onClick={startCooking}
          className="w-full justify-between pr-2 pl-7 shadow-[0_12px_30px_rgb(21_16_12/0.45)]"
        >
          {t('recipe.startCooking')}
          <span className="flex size-11 items-center justify-center rounded-full bg-gabi text-mangga">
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
    <div className="bg-gabi px-4 pt-40 pb-24 sm:px-8 md:pt-32" aria-busy="true">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
        <Skeleton className="aspect-[4/5] rounded-[4px] bg-white/10" />
        <div className="space-y-5 py-10">
          <Skeleton className="h-4 w-48 bg-white/10" />
          <Skeleton className="h-24 w-3/4 bg-white/10" />
          <Skeleton className="h-20 bg-white/10" />
        </div>
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex size-11 items-center justify-center rounded-full border border-white/20 text-capiz transition-colors hover:border-mangga hover:text-white"
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  );
}
