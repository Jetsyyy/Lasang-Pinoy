import { cx } from '../lib/content';

export type Variant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'onDark';
export type Size = 'md' | 'lg' | 'icon';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ube text-white hover:bg-ube-700 shadow-[0_8px_20px_rgb(107_63_160/0.25)]',
  secondary: 'bg-niyog-50 text-kape border border-niyog-300 hover:border-latik-700',
  accent: 'bg-mangga text-kape hover:bg-mangga-200',
  ghost: 'text-kape hover:bg-niyog-200',
  onDark: 'bg-white/15 text-white hover:bg-white/25',
};

const SIZES: Record<Size, string> = {
  md: 'min-h-11 px-5 text-[15px]',
  lg: 'min-h-14 px-7 text-[17px]',
  icon: 'size-11 p-0',
};

export interface ButtonStyleProps {
  variant?: Variant;
  size?: Size;
}

export function buttonClasses(
  { variant = 'primary', size = 'md' }: ButtonStyleProps,
  extra?: string,
) {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    extra,
  );
}
