import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SegmentedControl } from './SegmentedControl';

const MULTIPLIERS = [
  { value: 0.5, label: '½×', aria: '×½' },
  { value: 1, label: '1×', aria: '×1' },
  { value: 2, label: '2×', aria: '×2' },
  { value: 3, label: '3×', aria: '×3' },
] as const;

export const MAX_SERVINGS = 500;

/**
 * Pick ½×, 1×, 2×, 3× of the base servings, or type any number of servings.
 * Reports the target number of servings.
 */
export function ServingScaler({
  baseServings,
  servings,
  onChange,
}: {
  baseServings: number;
  servings: number;
  onChange: (servings: number) => void;
}) {
  const { t } = useTranslation();
  const inputId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const multiplier = MULTIPLIERS.find((m) => m.value * baseServings === servings)?.value ?? null;

  function commit(raw: string) {
    const n = Number(raw);
    if (Number.isFinite(n) && n > 0) onChange(Math.min(MAX_SERVINGS, Math.round(n * 10) / 10));
    setDraft(null);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold">
          {t('recipe.servingsLabel')}
        </label>
        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          min={0.5}
          max={MAX_SERVINGS}
          step={0.5}
          value={draft ?? String(servings)}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit(e.currentTarget.value);
          }}
          className="h-11 w-20 rounded-2xl border-[1.5px] border-niyog-300 bg-niyog-50 px-3 text-center font-semibold"
          aria-describedby={`${inputId}-hint`}
        />
        <span id={`${inputId}-hint`} className="sr-only">
          {t('recipe.customServings')}
        </span>
      </div>
      <SegmentedControl
        label={t('recipe.servingsLabel')}
        variant="square"
        value={multiplier}
        onChange={(m) => onChange(m * baseServings)}
        segments={MULTIPLIERS.map((m) => ({ value: m.value, label: m.label, ariaLabel: m.aria }))}
      />
    </div>
  );
}
