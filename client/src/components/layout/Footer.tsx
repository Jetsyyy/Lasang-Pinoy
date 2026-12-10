import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Embers } from '../fx/Embers';
import { Banderitas } from '../fx/Banderitas';
import { SunMark } from './SunMark';

export function Footer() {
  const { t } = useTranslation();
  const links = [
    ['/recipes', t('nav.recipes')],
    ['/map', t('nav.map')],
    ['/search/ingredients', t('nav.byIngredient')],
    ['/ingredients', t('nav.glossary')],
    ['/credits', t('nav.credits')],
  ] as const;
  return (
    <footer className="no-print on-dark grain bg-gabi-glow relative isolate overflow-hidden text-capiz">
      <Embers density={0.6} fiesta />
      <Banderitas className="absolute inset-x-0 top-0" count={26} sag={16} offset={2} />
      <div className="mx-auto max-w-7xl px-4 pt-20 pb-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div className="max-w-xl">
            <SunMark className="size-12 text-mangga" />
            <p className="font-display mt-6 text-[clamp(3rem,9vw,7rem)] text-capiz">
              {t('app.name')}
              <span className="text-mangga">.</span>
            </p>
            <p className="font-script mt-4 text-2xl text-capiz/90">{t('app.tagline')}</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 text-[15px]">
            {links.map(([to, label]) => (
              <li key={to}>
                <Link
                  to={to}
                  className="text-capiz/85 underline-offset-4 hover:text-white hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-16 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-capiz/70">
          <p className="max-w-2xl">{t('footer.about')}</p>
          <p>{t('footer.photos')}</p>
        </div>
      </div>
    </footer>
  );
}
