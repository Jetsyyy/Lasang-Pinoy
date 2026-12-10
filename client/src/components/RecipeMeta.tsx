import { useTranslation } from 'react-i18next';
import { splitMinutes } from '../lib/content';

export function useDuration() {
  const { t } = useTranslation();
  return (minutes: number) => {
    const { h, m } = splitMinutes(minutes);
    if (!h) return t('time.minutes', { count: m });
    if (!m) return t('time.hours', { count: h });
    return t('time.hoursMinutes', { h, m });
  };
}
