import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cx } from '../../lib/content';
import { LanguageToggle } from './LanguageToggle';
import { SunMark } from './SunMark';

export function Header() {
  const { t } = useTranslation();
  const link = ({ isActive }: { isActive: boolean }) =>
    cx(
      'relative px-2.5 py-3 text-[14px] font-medium tracking-wide text-capiz/80 transition-colors hover:text-white',
      "after:absolute after:inset-x-2.5 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-mangga after:transition-transform after:content-['']",
      'hover:after:scale-x-100',
      isActive && 'text-white after:scale-x-100',
    );
  return (
    <header className="no-print on-dark sticky top-0 z-40 border-b border-white/10 bg-gabi/95 backdrop-blur-xl backdrop-saturate-150">
      <nav
        aria-label={t('nav.main')}
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 sm:px-8"
      >
        <Link to="/" className="group flex items-center gap-3 rounded-sm py-1.5">
          <SunMark className="size-8 text-mangga transition-transform duration-700 group-hover:rotate-45 motion-reduce:transition-none" />
          <span className="flex flex-col leading-none">
            <span className="font-script text-[24px] text-capiz">{t('app.name')}</span>
            <span className="eyebrow mt-1 text-[9px] text-capiz/70">{t('app.shortTagline')}</span>
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-x-1">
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
          <LanguageToggle className="ml-2" />
        </div>
      </nav>
    </header>
  );
}
