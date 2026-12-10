import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="no-print relative mt-24 overflow-hidden bg-kape text-niyog">
      <div aria-hidden="true" className="bg-banig-light absolute inset-0" />
      <div className="relative mx-auto flex max-w-7xl flex-wrap justify-between gap-8 px-4 py-12 sm:px-8">
        <div className="max-w-md space-y-2">
          <p className="font-serif text-2xl font-bold">{t('app.name')}</p>
          <p className="text-[15px]">{t('app.tagline')}</p>
          <p className="text-sm opacity-90">{t('footer.about')}</p>
        </div>
        <ul className="flex flex-wrap items-start gap-x-6 gap-y-2">
          <li>
            <Link to="/recipes" className="text-mangga-200 underline-offset-4 hover:underline">
              {t('nav.recipes')}
            </Link>
          </li>
          <li>
            <Link
              to="/search/ingredients"
              className="text-mangga-200 underline-offset-4 hover:underline"
            >
              {t('nav.byIngredient')}
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
