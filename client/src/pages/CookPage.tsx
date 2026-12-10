import { useEffect, useMemo, useReducer, useRef, useState, type PointerEvent } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { UNIT_SYSTEMS, type RecipeDetail, type UnitSystem } from '@lasang-pinoy/shared';
import { Button, ButtonLink } from '../components/Button';
import { Seo } from '../components/Seo';
import { ErrorState, LoadingState } from '../components/StatusViews';
import { Banderitas } from '../components/fiesta/Banderitas';
import { parseServings, parseStep, swipeDirection } from '../features/cooking/stepNav';
import {
  activeTimers,
  initTimers,
  timersReducer,
  type StepTimer,
  type TimersState,
} from '../features/cooking/timers';
import { useWakeLock } from '../features/cooking/useWakeLock';
import { displayIngredients } from '../features/recipes/ingredientDisplay';
import { useRecipe } from '../features/recipes/queries';
import { ApiRequestError } from '../lib/api';
import { cx, formatClock, pick } from '../lib/content';
import { playAlarm, primeAudio } from '../lib/sound';
import { useLocalStorage } from '../lib/useLocalStorage';
import NotFoundPage from './NotFoundPage';

const isUnitSystem = (v: unknown): v is UnitSystem =>
  typeof v === 'string' && (UNIT_SYSTEMS as readonly string[]).includes(v);

/** Full-screen cooking mode: one big step at a time. */
export default function CookPage() {
  const { slug = '' } = useParams();
  const { data: recipe, error, isPending, refetch } = useRecipe(slug);

  if (isPending) return <LoadingState />;
  if (error instanceof ApiRequestError && error.status === 404) return <NotFoundPage />;
  if (error || !recipe)
    return <ErrorState message={error?.message} onRetry={() => void refetch()} />;
  return (
    <MotionConfig reducedMotion="user">
      <CookView key={recipe.slug} recipe={recipe} />
    </MotionConfig>
  );
}

function CookView({ recipe }: { recipe: RecipeDetail }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [params, setParams] = useSearchParams();
  const total = recipe.steps.length;
  const current = parseStep(params.get('step'), total);
  const finished = params.get('done') === '1';
  const servings = parseServings(params.get('servings'), recipe.baseServings);
  const [system] = useLocalStorage<UnitSystem>('lasang-pinoy.units', 'metric', isUnitSystem);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [timers, dispatch] = useReducer(timersReducer, recipe.steps, initTimers);
  const [announcement, setAnnouncement] = useState('');
  const drawerRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const wakeLock = useWakeLock(true);

  const name = pick(lang, recipe.nameEn, recipe.nameFil);
  const step = recipe.steps[current - 1];
  const stepTimer = step ? timers[step.stepNumber] : undefined;
  const recipePath = `/recipes/${recipe.slug}`;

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

  function go(to: number, opts: { done?: boolean } = {}) {
    const next = new URLSearchParams(params);
    next.set('step', String(Math.min(Math.max(to, 1), total)));
    if (opts.done) next.set('done', '1');
    else next.delete('done');
    setDirection(to >= current ? 1 : -1);
    setParams(next, { replace: true });
  }
  const goNext = () => (current < total ? go(current + 1) : go(current, { done: true }));
  const goPrev = () => (finished ? go(total) : current > 1 && go(current - 1));

  // Move focus to the new step so screen readers read it out.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [current, finished]);

  // Arrow keys move between steps (not while the ingredients drawer is open).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (drawerRef.current?.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Tick while any timer runs. Wall-clock based, so a background tab stays accurate.
  const anyRunning = Object.values(timers).some((x) => x.status === 'running');
  useEffect(() => {
    if (!anyRunning) return;
    const id = window.setInterval(() => dispatch({ type: 'tick', now: Date.now() }), 250);
    return () => window.clearInterval(id);
  }, [anyRunning]);

  // Ring when a timer finishes, whichever step it belongs to.
  const previous = useRef<TimersState>(timers);
  useEffect(() => {
    const finishedNow = Object.entries(timers).filter(
      ([k, x]) => x.status === 'done' && previous.current[Number(k)]?.status === 'running',
    );
    previous.current = timers;
    if (finishedNow.length === 0) return;
    playAlarm();
    setAnnouncement(finishedNow.map(([k]) => t('cooking.timerDone', { n: Number(k) })).join(' '));
  }, [timers, t]);

  function onPointerDown(e: PointerEvent) {
    if (e.pointerType === 'mouse') return;
    swipeStart.current = { x: e.clientX, y: e.clientY };
  }
  function onPointerUp(e: PointerEvent) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dir = swipeDirection(e.clientX - start.x, e.clientY - start.y);
    if (dir === 1) goNext();
    else if (dir === -1) goPrev();
  }

  const others = activeTimers(timers).filter(([n]) => n !== current || finished);
  const progress = finished ? 100 : Math.round(((current - 1) / total) * 100);

  return (
    <div className="flex min-h-[100svh] flex-col bg-kahoy text-white">
      <Seo
        title={t('cooking.title', { name })}
        description={pick(lang, recipe.shortDescriptionEn, recipe.shortDescriptionFil)}
        path={`${recipePath}/cook`}
      />
      <Banderitas count={14} className="pointer-events-none -mb-1 opacity-90 sm:-mb-6" />

      {/* Top bar */}
      <header className="on-dark mx-auto flex w-full max-w-4xl items-center gap-3 px-4 pt-2 sm:px-6">
        <ButtonLink
          to={recipePath}
          variant="onDark"
          size="icon"
          aria-label={t('cooking.exit')}
          title={t('cooking.exit')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </ButtonLink>
        <p className="min-w-0 flex-1 truncate font-script text-2xl sm:text-3xl">{name}</p>
        <Button
          variant="onDark"
          onClick={() => drawerRef.current?.showModal()}
          aria-haspopup="dialog"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
          {t('cooking.ingredients')}
        </Button>
      </header>

      {/* Progress */}
      <div className="mx-auto mt-4 w-full max-w-4xl px-4 sm:px-6">
        <div className="flex items-center justify-between text-[15px] font-semibold text-niyog-200">
          <span>
            {finished ? t('cooking.allDone') : t('cooking.progress', { n: current, total })}
          </span>
          {wakeLock === 'on' && <span>{t('cooking.screenOn')}</span>}
        </div>
        <div
          role="progressbar"
          aria-label={t('cooking.progressLabel')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15"
        >
          <div
            className="h-full rounded-full bg-mangga transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* The step */}
      <main
        className="mx-auto flex w-full max-w-4xl flex-1 touch-pan-y flex-col px-4 py-6 sm:px-6"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.section
            key={finished ? 'done' : current}
            custom={direction}
            initial={{ opacity: 0, x: direction * 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -48 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            aria-labelledby="cook-step-heading"
            className="flex-1 rounded-[2rem] bg-niyog-50 p-6 text-kape shadow-[var(--shadow-lift)] sm:p-10"
          >
            {finished ? (
              <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
                <h1
                  id="cook-step-heading"
                  ref={headingRef}
                  tabIndex={-1}
                  className="font-script text-5xl text-ube focus:outline-none sm:text-6xl"
                >
                  {t('cooking.doneTitle')}
                </h1>
                <p className="max-w-prose text-[22px] leading-relaxed">
                  {t('cooking.doneBody', { name })}
                </p>
                <ButtonLink to={recipePath} size="lg">
                  {t('cooking.backToRecipe')}
                </ButtonLink>
              </div>
            ) : (
              step && (
                <div className="space-y-6">
                  <h1
                    id="cook-step-heading"
                    ref={headingRef}
                    tabIndex={-1}
                    className="flex items-center gap-4 focus:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-14 flex-none items-center justify-center rounded-full bg-mangga font-serif text-2xl font-black shadow-[0_0_0_4px_#fdf1d3,0_0_0_6px_#f4b400]"
                    >
                      {step.stepNumber}
                    </span>
                    <span className="font-script text-4xl font-normal text-ube">
                      {t('recipe.step', { n: step.stepNumber })}
                    </span>
                  </h1>
                  <p className="text-[24px] leading-relaxed sm:text-[28px]">
                    {pick(lang, step.instructionEn, step.instructionFil)}
                  </p>
                  {(step.tipEn || step.tipFil) && (
                    <p className="rounded-2xl bg-mangga-100 px-5 py-4 text-[19px] leading-relaxed">
                      <strong>{t('recipe.tip')}:</strong> {pick(lang, step.tipEn, step.tipFil)}
                    </p>
                  )}
                  {stepTimer && (
                    <StepTimerControls
                      step={step.stepNumber}
                      timer={stepTimer}
                      onAction={(type) => {
                        if (type === 'start') primeAudio();
                        dispatch(
                          type === 'reset'
                            ? { type, step: step.stepNumber }
                            : { type, step: step.stepNumber, now: Date.now() },
                        );
                      }}
                    />
                  )}
                </div>
              )
            )}
          </motion.section>
        </AnimatePresence>

        {/* Timers still going on other steps */}
        {others.length > 0 && (
          <ul aria-label={t('cooking.otherTimers')} className="mt-4 flex flex-wrap gap-2">
            {others.map(([n, timer]) => (
              <li key={n}>
                <button
                  type="button"
                  onClick={() => go(n)}
                  className={cx(
                    'inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-bold tabular-nums',
                    timer.status === 'done' ? 'bg-mangga text-kape' : 'bg-white/15 text-white',
                  )}
                >
                  {t('recipe.step', { n })} ·{' '}
                  {timer.status === 'done' ? t('timer.done') : formatClock(timer.remaining)}
                  {timer.status === 'paused' && ` (${t('cooking.paused')})`}
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      {/* Prev / next */}
      <nav
        aria-label={t('cooking.stepNav')}
        className="on-dark sticky bottom-0 z-10 mx-auto flex w-full max-w-4xl gap-3 bg-kahoy px-4 pt-3 pb-5 shadow-[0_-12px_20px_-12px_rgb(0_0_0/0.5)] sm:px-6"
      >
        <Button
          variant="onDark"
          size="lg"
          onClick={goPrev}
          disabled={!finished && current === 1}
          className="flex-1 disabled:opacity-40"
        >
          ← {t('cooking.previous')}
        </Button>
        {!finished && (
          <Button variant="accent" size="lg" onClick={goNext} className="flex-[2]">
            {current === total ? t('cooking.finish') : t('cooking.next')} →
          </Button>
        )}
      </nav>
      <p className="pb-4 text-center text-sm text-niyog-200">{t('cooking.hint')}</p>

      <span className="sr-only" aria-live="assertive">
        {announcement}
      </span>

      {/* Ingredients drawer */}
      {/* Escape closes the dialog natively; the backdrop click is a mouse-only extra. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={drawerRef}
        aria-labelledby="cook-ingredients-title"
        className="m-0 ml-auto h-full max-h-none w-full max-w-md bg-niyog-50 p-0 text-kape backdrop:bg-kape/60"
        onClick={(e) => {
          // A click on the backdrop closes it.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-niyog-300 p-5">
            <h2 id="cook-ingredients-title" className="font-script text-3xl text-ube">
              {t('cooking.ingredients')}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => drawerRef.current?.close()}
              aria-label={t('cooking.close')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </Button>
          </div>
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            <p className="text-[15px] text-latik-700">
              {t('recipe.servings', { count: servings })}
            </p>
            {groups.map((group, i) => (
              <section key={group.label ?? i} className="space-y-2">
                {group.label && <h3 className="font-bold">{group.label}</h3>}
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <li key={item.id} className="text-[19px] leading-snug">
                      <strong className="font-bold">{item.amount}</strong> {item.name}
                      {item.note && <span className="text-latik-700"> — {item.note}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}

function StepTimerControls({
  step,
  timer,
  onAction,
}: {
  step: number;
  timer: StepTimer;
  onAction: (type: 'start' | 'pause' | 'reset') => void;
}) {
  const { t } = useTranslation();
  const clock = formatClock(timer.remaining);
  return (
    <div className="flex flex-wrap items-center gap-3" data-testid={`cook-timer-${step}`}>
      <span
        role="timer"
        aria-label={
          timer.status === 'done' ? t('timer.done') : t('timer.remaining', { time: clock })
        }
        className={cx(
          'inline-flex min-h-16 items-center rounded-full px-7 text-4xl font-black tabular-nums',
          timer.status === 'done' ? 'bg-mangga text-kape' : 'bg-kape text-white',
        )}
      >
        {timer.status === 'done' ? t('timer.done') : clock}
      </span>
      {timer.status !== 'running' && (
        <Button size="lg" onClick={() => onAction('start')}>
          {timer.status === 'paused'
            ? t('timer.resume')
            : timer.status === 'done'
              ? t('cooking.restartTimer')
              : t('timer.start', { time: formatClock(timer.total) })}
        </Button>
      )}
      {timer.status === 'running' && (
        <Button size="lg" variant="secondary" onClick={() => onAction('pause')}>
          {t('timer.pause')}
        </Button>
      )}
      {timer.status !== 'idle' && (
        <Button size="lg" variant="ghost" onClick={() => onAction('reset')}>
          {t('timer.reset')}
        </Button>
      )}
    </div>
  );
}
