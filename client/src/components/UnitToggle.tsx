import { useTranslation } from 'react-i18next';
import { UNIT_SYSTEMS } from '@lasang-pinoy/shared/constants';
import type { UnitSystem } from '@lasang-pinoy/shared';
import { SegmentedControl } from './SegmentedControl';

export function UnitToggle({
  value,
  onChange,
  className,
}: {
  value: UnitSystem;
  onChange: (value: UnitSystem) => void;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <SegmentedControl
      label={t('recipe.units')}
      value={value}
      onChange={onChange}
      className={className}
      segments={UNIT_SYSTEMS.map((s) => ({ value: s, label: t(`unitSystem.${s}`) }))}
    />
  );
}
