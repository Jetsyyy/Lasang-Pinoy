import { useTranslation } from 'react-i18next';
import { LANGUAGES, type Language } from '@lasang-pinoy/shared';
import { SegmentedControl } from '../SegmentedControl';

export function LanguageToggle() {
  const { t, i18n } = useTranslation();
  return (
    <SegmentedControl<Language>
      label={t('nav.language')}
      value={i18n.language === 'fil' ? 'fil' : 'en'}
      onChange={(lng) => void i18n.changeLanguage(lng)}
      className="w-28"
      segments={LANGUAGES.map((l) => ({
        value: l,
        label: l.toUpperCase(),
        ariaLabel: l === 'en' ? 'English' : 'Filipino',
      }))}
    />
  );
}
