import { useId } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../lib/content';

/**
 * An ingredient you can tick off. A real checkbox sits under the tile, so it works
 * with keyboard, screen readers and forms; the tile is its visible label.
 */
export function IngredientTile({
  amount,
  name,
  note,
  conversionNote,
  checked,
  onChange,
  about,
}: {
  amount: string;
  name: string;
  note?: string | null;
  conversionNote?: string | null;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Link to the ingredient's glossary page; sits above the checkbox, so it stays clickable. */
  about?: { href: string; label: string };
}) {
  const id = useId();
  return (
    <div className="relative print:break-inside-avoid">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer absolute inset-0 size-full cursor-pointer opacity-0"
        aria-describedby={note || conversionNote ? `${id}-note` : undefined}
      />
      <label
        htmlFor={id}
        className={cx(
          'flex h-full min-h-20 cursor-pointer flex-col gap-0.5 border-b border-kape/15 py-3.5 pr-10 pl-10 transition-colors print:min-h-0 print:py-1.5',
          'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ube',
          checked ? 'bg-pandan/[0.06]' : 'hover:bg-kape/[0.03]',
        )}
      >
        <span
          className={cx(
            'font-display text-[1.35rem] leading-tight',
            checked && 'text-kape-muted line-through',
          )}
          data-testid="ingredient-amount"
        >
          {amount}
        </span>
        <span className={cx('text-sm leading-snug', checked && 'text-kape-muted line-through')}>
          {name}
        </span>
        {(note || conversionNote) && (
          <span id={`${id}-note`} className="text-[13px] leading-snug text-kape-muted">
            {[note, conversionNote].filter(Boolean).join(' · ')}
          </span>
        )}
      </label>
      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute top-4 left-1 flex size-6 items-center justify-center rounded-full transition-colors',
          checked ? 'bg-pandan-700' : 'border-[1.5px] border-kape/35 [&>svg]:opacity-0',
        )}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4">
          <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {about && (
        <Link
          to={about.href}
          aria-label={about.label}
          title={about.label}
          className="no-print absolute right-1.5 bottom-1.5 z-10 flex size-9 items-center justify-center rounded-full text-ube hover:bg-ube-50"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
          </svg>
        </Link>
      )}
    </div>
  );
}
