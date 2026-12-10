import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cx } from '../../lib/content';
import { BilaoLogo } from './BilaoLogo';
import { LanguageToggle } from './LanguageToggle';

export function Header() {
  const { t } = useTranslation();
  const link = ({ isActive }: { isActive: boolean }) =>
    cx(
      'rounded-full px-3 py-2.5 text-[15px] font-semibold hover:bg-niyog-200',
      isActive && 'bg-niyog-200',
    );
  return (
    <header className="no-print bg-banig relative border-b border-niyog-300">
      <nav
        aria-label={t('nav.main')}
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8"
      >
        <Link to="/" className="flex items-center gap-2.5 rounded-lg">
          <BilaoLogo className="size-9" />
          <span className="font-serif text-2xl font-bold">{t('app.name')}</span>
        </Link>
        <div className="flex flex-wrap items-center gap-1">
          <NavLink to="/recipes" className={link}>
            {t('nav.recipes')}
          </NavLink>
          <NavLink to="/search/ingredients" className={link}>
            {t('nav.byIngredient')}
          </NavLink>
          <LanguageToggle />
        </div>
      </nav>
    </header>
  );
}
