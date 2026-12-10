import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Banderitas } from '../fiesta/Banderitas';
import { Grass } from '../fiesta/Scenery';
import { BilaoLogo } from './BilaoLogo';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="no-print relative mt-0">
      <Grass className="relative z-10 -mb-px h-10" />
      <div className="bg-kahoy relative overflow-hidden text-niyog">
        <Banderitas className="absolute inset-x-0 top-0 opacity-90" sag={18} count={22} />
        <div className="relative mx-auto flex max-w-7xl flex-wrap justify-between gap-8 px-4 pt-20 pb-12 sm:px-8">
          <div className="max-w-md space-y-2">
            <p className="flex items-center gap-3">
              <BilaoLogo className="size-12" />
              <span className="font-script text-4xl text-mangga">{t('app.name')}</span>
            </p>
            <p className="font-serif text-lg">{t('app.tagline')}</p>
            <p className="text-sm">{t('footer.about')}</p>
          </div>
          <ul className="flex flex-wrap items-start gap-x-6 gap-y-2">
            <li>
              <Link
                to="/recipes"
                className="font-semibold text-mangga-200 underline-offset-4 hover:underline"
              >
                {t('nav.recipes')}
              </Link>
            </li>
            <li>
              <Link
                to="/search/ingredients"
                className="font-semibold text-mangga-200 underline-offset-4 hover:underline"
              >
                {t('nav.byIngredient')}
              </Link>
            </li>
            <li>
              <Link
                to="/map"
                className="font-semibold text-mangga-200 underline-offset-4 hover:underline"
              >
                {t('nav.map')}
              </Link>
            </li>
            <li>
              <Link
                to="/ingredients"
                className="font-semibold text-mangga-200 underline-offset-4 hover:underline"
              >
                {t('nav.glossary')}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
