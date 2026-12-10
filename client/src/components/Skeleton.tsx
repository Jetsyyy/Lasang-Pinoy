import { cx } from '../lib/content';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cx('animate-pulse rounded-2xl bg-niyog-200 motion-reduce:animate-none', className)}
    />
  );
}

export function RecipeCardSkeleton() {
  return <Skeleton className="aspect-[4/5] rounded-[4px]" />;
}
