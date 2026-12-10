import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@lasang-pinoy/shared/constants';
import type { Language } from '@lasang-pinoy/shared';
import { cx } from '../../lib/content';
import { SegmentedControl } from '../SegmentedControl';

export function LanguageToggle({ className }: { className?: string }) {
  const { t, i18n } = useTranslation();
  return (
    <SegmentedControl<Language>
      label={t('nav.language')}
      value={i18n.language === 'fil' ? 'fil' : 'en'}
      onChange={(lng) => void i18n.changeLanguage(lng)}
      variant="onDark"
      className={cx('w-24', className)}
      segments={LANGUAGES.map((l) => ({
        value: l,
        label: l.toUpperCase(),
        ariaLabel: l === 'en' ? 'English' : 'Filipino',
      }))}
    />
  );
}
