import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';

/** "Hinahalo pa…" — a gentle stirring bilao while data loads. */
export function LoadingState({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div role="status" className={`flex flex-col items-center gap-3 py-16 ${className ?? ''}`}>
      <svg
        viewBox="0 0 48 48"
        className="size-12 animate-spin text-latik [animation-duration:2.5s] motion-reduce:animate-none"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="20" fill="#E9D6B4" stroke="currentColor" strokeWidth="3" />
        <path
          d="M24 10v14l9 6"
          stroke="#6B3FA0"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <p className="font-serif text-xl font-semibold">{t('status.loading')}</p>
      <p className="text-sm text-kape-muted">{t('status.loadingHint')}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="font-serif text-xl font-semibold">{t('status.error')}</p>
      {message && <p className="text-sm text-kape-muted">{message}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {t('status.retry')}
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border-2 border-dashed border-niyog-300 px-6 py-12 text-center text-kape-muted">
      {children}
    </div>
  );
}
