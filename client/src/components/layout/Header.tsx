import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cx } from '../../lib/content';
import { BilaoLogo } from './BilaoLogo';
import { LanguageToggle } from './LanguageToggle';

export function Header() {
  const { t } = useTranslation();
  const link = ({ isActive }: { isActive: boolean }) =>
    cx(
      'rounded-full px-3 py-2.5 text-[15px] font-semibold text-niyog hover:bg-white/10',
      isActive && 'bg-white/15',
    );
  return (
    <header className="no-print bg-kahoy relative z-30 border-b-4 border-[#7a4a2c] shadow-[0_6px_20px_rgb(0_0_0/0.3)]">
      <nav
        aria-label={t('nav.main')}
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-8"
      >
        <Link to="/" className="flex items-center gap-2.5 rounded-lg">
          <BilaoLogo className="size-10" />
          <span className="font-script text-[28px] leading-none text-mangga">{t('app.name')}</span>
        </Link>
        <div className="flex flex-wrap items-center gap-1">
          <NavLink to="/recipes" className={link}>
            {t('nav.recipes')}
          </NavLink>
          <NavLink to="/map" className={link}>
            {t('nav.map')}
          </NavLink>
          <NavLink to="/search/ingredients" className={link}>
            {t('nav.byIngredient')}
          </NavLink>
          <NavLink to="/ingredients" className={link}>
            {t('nav.glossary')}
          </NavLink>
          <LanguageToggle />
        </div>
      </nav>
    </header>
  );
}
