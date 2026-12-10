import { useId } from 'react';

/** useId() output made safe for url(#…) references inside SVG attributes. */
export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}
