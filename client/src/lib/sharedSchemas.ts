import { useEffect, useState } from 'react';
import type * as SharedModule from '@lasang-pinoy/shared';

export type SharedSchemas = typeof SharedModule;

let loading: Promise<SharedSchemas> | null = null;
let loaded: SharedSchemas | null = null;

/**
 * The shared zod schemas, loaded on first use instead of in the first bundle: zod is the largest
 * library the client has, and no page needs it to draw its first screen.
 */
export function loadSharedSchemas(): Promise<SharedSchemas> {
  loading ??= import('@lasang-pinoy/shared').then((m) => (loaded = m));
  return loading;
}

/** The shared schemas once they have loaded (null until then); starts the load if needed. */
export function useSharedSchemas(): SharedSchemas | null {
  const [schemas, setSchemas] = useState(loaded);
  useEffect(() => {
    if (schemas) return;
    let live = true;
    void loadSharedSchemas().then((m) => {
      if (live) setSchemas(m);
    });
    return () => {
      live = false;
    };
  }, [schemas]);
  return schemas;
}
