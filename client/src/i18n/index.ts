import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Language } from '@lasang-pinoy/shared';
import en from './en.json';
import fil from './fil.json';

export const LANGUAGE_STORAGE_KEY = 'lasang-pinoy.lang';

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'en' || saved === 'fil') return saved;
  } catch {
    // Storage can be blocked (private mode); fall through to the browser language.
  }
  const nav = typeof navigator === 'undefined' ? '' : navigator.language.toLowerCase();
  return nav.startsWith('fil') || nav.startsWith('tl') ? 'fil' : 'en';
}

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fil: { translation: fil } },
  lng: initialLanguage(),
  fallbackLng: 'en',
  supportedLngs: ['en', 'fil'],
  interpolation: { escapeValue: false }, // React already escapes.
  returnNull: false,
});

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
  } catch {
    // ignore
  }
});
if (typeof document !== 'undefined') document.documentElement.lang = i18n.language;

export default i18n;
