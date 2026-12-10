import type { ReactNode } from 'react';
import { cx } from '../lib/content';

type Tone = 'ube' | 'neutral' | 'pandan' | 'mangga' | 'onDark';

const TONES: Record<Tone, string> = {
  ube: 'bg-ube-50 text-ube-700',
  neutral: 'bg-niyog-200 text-kape',
  pandan: 'bg-pandan-50 text-pandan-800',
  mangga: 'bg-mangga-100 text-kape',
  onDark: 'bg-white/15 text-white',
};

export function Badge({
  tone = 'neutral',
  icon,
  children,
  className,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold',
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
