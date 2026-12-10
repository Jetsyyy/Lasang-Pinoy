import { useEffect, useState } from 'react';

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * True once the page has settled on a large screen with a mouse, WebGL and motion allowed.
 * Phones, touch screens and prefers-reduced-motion keep the lighter hero.
 */
export function useCan3D(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(
      '(pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)',
    );
    if (!mq.matches || !webglAvailable()) return;
    // Wait for the first paint to finish so 3D never delays the main content.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 400));
    const id = idle(() => setOk(true));
    return () => {
      if (window.cancelIdleCallback && typeof id === 'number') window.cancelIdleCallback(id);
    };
  }, []);
  return ok;
}
