import { useEffect, useState } from 'react';

export type WakeLockStatus = 'unsupported' | 'on' | 'off';

/**
 * Keeps the screen on while `active`, using the Screen Wake Lock API.
 * Browsers drop the lock when the tab is hidden, so it is taken again on return.
 */
export function useWakeLock(active: boolean): WakeLockStatus {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const [status, setStatus] = useState<WakeLockStatus>(supported ? 'off' : 'unsupported');

  useEffect(() => {
    if (!supported || !active) return;
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const acquire = async () => {
      try {
        sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          void sentinel.release();
          return;
        }
        setStatus('on');
        sentinel.addEventListener('release', () => {
          if (!cancelled) setStatus('off');
        });
      } catch {
        setStatus('off');
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') void acquire();
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void sentinel?.release();
    };
  }, [active, supported]);

  return status;
}
