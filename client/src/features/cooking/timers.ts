/**
 * Pure state for cooking-mode timers: one per step, all able to run at once.
 * Times come from the wall clock (`now`), so they stay right in a background tab.
 */
export type TimerStatus = 'idle' | 'running' | 'paused' | 'done';

export interface StepTimer {
  total: number;
  remaining: number;
  /** When it will hit zero (ms since epoch), while running. */
  endsAt: number | null;
  status: TimerStatus;
}

export type TimersState = Readonly<Record<number, StepTimer>>;

export type TimerAction =
  | { type: 'start'; step: number; now: number }
  | { type: 'pause'; step: number; now: number }
  | { type: 'reset'; step: number }
  | { type: 'tick'; now: number };

export function initTimers(
  steps: readonly { stepNumber: number; timerSeconds: number | null }[],
): TimersState {
  const state: Record<number, StepTimer> = {};
  for (const s of steps) {
    if (s.timerSeconds) {
      state[s.stepNumber] = {
        total: s.timerSeconds,
        remaining: s.timerSeconds,
        endsAt: null,
        status: 'idle',
      };
    }
  }
  return state;
}

const secondsLeft = (endsAt: number, now: number) => Math.max(0, Math.ceil((endsAt - now) / 1000));

export function timersReducer(state: TimersState, action: TimerAction): TimersState {
  if (action.type === 'tick') {
    let changed = false;
    const next: Record<number, StepTimer> = { ...state };
    for (const [key, t] of Object.entries(state)) {
      if (t.status !== 'running' || t.endsAt === null) continue;
      const remaining = secondsLeft(t.endsAt, action.now);
      if (remaining === t.remaining && remaining > 0) continue;
      changed = true;
      next[Number(key)] =
        remaining === 0
          ? { ...t, remaining: 0, endsAt: null, status: 'done' }
          : { ...t, remaining };
    }
    return changed ? next : state;
  }

  const t = state[action.step];
  if (!t) return state;
  switch (action.type) {
    case 'start':
      if (t.status === 'running') return state;
      return {
        ...state,
        [action.step]: {
          ...t,
          // Starting a finished timer starts it over.
          remaining: t.status === 'done' ? t.total : t.remaining,
          endsAt: action.now + (t.status === 'done' ? t.total : t.remaining) * 1000,
          status: 'running',
        },
      };
    case 'pause':
      if (t.status !== 'running' || t.endsAt === null) return state;
      return {
        ...state,
        [action.step]: {
          ...t,
          remaining: secondsLeft(t.endsAt, action.now),
          endsAt: null,
          status: 'paused',
        },
      };
    case 'reset':
      return {
        ...state,
        [action.step]: { ...t, remaining: t.total, endsAt: null, status: 'idle' },
      };
  }
}

/** Steps whose timer is running or has gone off, for the "other timers" strip. */
export function activeTimers(state: TimersState): [number, StepTimer][] {
  return Object.entries(state)
    .map(([k, t]) => [Number(k), t] as [number, StepTimer])
    .filter(([, t]) => t.status === 'running' || t.status === 'paused' || t.status === 'done')
    .sort(([a], [b]) => a - b);
}
