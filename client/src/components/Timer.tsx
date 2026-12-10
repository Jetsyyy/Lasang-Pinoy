import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cx, formatClock } from '../lib/content';

type TimerState = 'idle' | 'running' | 'paused' | 'done';

/** Three short beeps with the Web Audio API. Silent if audio is unavailable. */
function beep(): void {
  try {
    const Ctx = window.AudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((start) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + 0.3);
    });
    window.setTimeout(() => void ctx.close(), 1500);
  } catch {
    // Audio is a nice-to-have.
  }
  navigator.vibrate?.([200, 100, 200]);
}

/**
 * A countdown for one step. Counts from wall-clock time, so it stays correct
 * even if the tab is in the background.
 */
export function Timer({
  seconds,
  className,
  size = 'md',
}: {
  seconds: number;
  className?: string;
  size?: 'md' | 'lg';
}) {
  const { t } = useTranslation();
  const [state, setState] = useState<TimerState>('idle');
  const [remaining, setRemaining] = useState(seconds);
  const endsAt = useRef<number | null>(null);

  const tick = useCallback(() => {
    if (endsAt.current === null) return;
    const left = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000));
    setRemaining(left);
    if (left === 0) {
      endsAt.current = null;
      setState('done');
      beep();
    }
  }, []);

  useEffect(() => {
    if (state !== 'running') return;
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [state, tick]);

  const start = () => {
    endsAt.current = Date.now() + remaining * 1000;
    setState('running');
  };
  const pause = () => {
    tick();
    endsAt.current = null;
    setState('paused');
  };
  const reset = () => {
    endsAt.current = null;
    setRemaining(seconds);
    setState('idle');
  };

  const clock = formatClock(remaining);
  const big = size === 'lg';

  return (
    <div className={cx('flex flex-wrap items-center gap-2', className)}>
      {state === 'idle' && (
        <button
          type="button"
          onClick={start}
          className={cx(
            'inline-flex items-center gap-2 rounded-full bg-ube-50 font-bold text-ube-700 hover:bg-ube-100',
            big ? 'min-h-14 px-6 text-lg' : 'min-h-11 px-4 text-sm',
          )}
          aria-label={t('timer.start', { time: formatClock(seconds) })}
        >
          <ClockIcon />
          {formatClock(seconds)}
        </button>
      )}

      {state !== 'idle' && (
        <>
          <span
            className={cx(
              'inline-flex items-center gap-2 rounded-full font-bold tabular-nums',
              state === 'done' ? 'bg-mangga text-kape' : 'bg-kape text-white',
              big ? 'min-h-14 px-6 text-2xl' : 'min-h-11 px-4 text-sm',
            )}
            aria-label={state === 'done' ? t('timer.done') : t('timer.remaining', { time: clock })}
            role="timer"
          >
            <ClockIcon />
            {state === 'done' ? t('timer.done') : clock}
          </span>
          {state === 'running' && (
            <IconButton label={t('timer.pause')} onClick={pause}>
              <path d="M8 5h3v14H8zM13 5h3v14h-3z" />
            </IconButton>
          )}
          {state === 'paused' && (
            <IconButton label={t('timer.resume')} onClick={start}>
              <path d="M8 5v14l11-7z" />
            </IconButton>
          )}
          <IconButton label={t('timer.reset')} onClick={reset}>
            <path d="M12 5a7 7 0 1 1-6.3 4H3.5L7 5.5 10.5 9H8a5 5 0 1 0 4-2z" />
          </IconButton>
        </>
      )}
      {/* Announce completion to screen readers without reading every second. */}
      <span className="sr-only" aria-live="assertive">
        {state === 'done' ? t('timer.done') : ''}
      </span>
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
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex size-11 items-center justify-center rounded-full bg-niyog-200 text-kape hover:bg-niyog-300"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}

function ClockIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2M9 2h6" />
    </svg>
  );
}
