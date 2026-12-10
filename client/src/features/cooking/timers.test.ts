import { describe, expect, it } from 'vitest';
import { activeTimers, initTimers, timersReducer, type TimersState } from './timers';

const steps = [
  { stepNumber: 1, timerSeconds: 60 },
  { stepNumber: 2, timerSeconds: null },
  { stepNumber: 3, timerSeconds: 600 },
];

describe('cooking timers', () => {
  it('creates a timer only for steps that have one', () => {
    const s = initTimers(steps);
    expect(Object.keys(s)).toEqual(['1', '3']);
    expect(s[1]).toEqual({ total: 60, remaining: 60, endsAt: null, status: 'idle' });
  });

  it('counts down from the wall clock and finishes at zero', () => {
    let s: TimersState = initTimers(steps);
    s = timersReducer(s, { type: 'start', step: 1, now: 0 });
    expect(s[1]?.status).toBe('running');
    s = timersReducer(s, { type: 'tick', now: 20_500 });
    expect(s[1]?.remaining).toBe(40);
    s = timersReducer(s, { type: 'tick', now: 60_000 });
    expect(s[1]).toMatchObject({ remaining: 0, status: 'done', endsAt: null });
  });

  it('runs several timers at once', () => {
    let s: TimersState = initTimers(steps);
    s = timersReducer(s, { type: 'start', step: 1, now: 0 });
    s = timersReducer(s, { type: 'start', step: 3, now: 10_000 });
    s = timersReducer(s, { type: 'tick', now: 30_000 });
    expect(s[1]?.remaining).toBe(30);
    expect(s[3]?.remaining).toBe(580);
    expect(activeTimers(s).map(([n]) => n)).toEqual([1, 3]);
  });

  it('pauses, resumes and resets', () => {
    let s: TimersState = initTimers(steps);
    s = timersReducer(s, { type: 'start', step: 3, now: 0 });
    s = timersReducer(s, { type: 'pause', step: 3, now: 100_000 });
    expect(s[3]).toMatchObject({ status: 'paused', remaining: 500, endsAt: null });
    // Time passing while paused changes nothing.
    expect(timersReducer(s, { type: 'tick', now: 900_000 })).toBe(s);
    s = timersReducer(s, { type: 'start', step: 3, now: 900_000 });
    expect(s[3]?.endsAt).toBe(900_000 + 500_000);
    s = timersReducer(s, { type: 'reset', step: 3 });
    expect(s[3]).toMatchObject({ status: 'idle', remaining: 600 });
  });

  it('restarts a finished timer from the full time', () => {
    let s: TimersState = initTimers(steps);
    s = timersReducer(s, { type: 'start', step: 1, now: 0 });
    s = timersReducer(s, { type: 'tick', now: 61_000 });
    s = timersReducer(s, { type: 'start', step: 1, now: 100_000 });
    expect(s[1]).toMatchObject({ status: 'running', remaining: 60, endsAt: 160_000 });
  });

  it('ignores actions for steps without a timer and keeps state identity on no-op ticks', () => {
    const s = initTimers(steps);
    expect(timersReducer(s, { type: 'start', step: 2, now: 0 })).toBe(s);
    expect(timersReducer(s, { type: 'tick', now: 5 })).toBe(s);
  });
});
