import { Suspense, useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Cursor } from '../fx/Cursor';
import { resetScroll, startSmoothScroll } from '../fx/smoothScroll';
import { LoadingState } from '../StatusViews';
import { Footer } from './Footer';
import { Header } from './Header';

export function AppLayout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  useEffect(() => startSmoothScroll(), []);
  useEffect(() => resetScroll(), [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Cursor />
      <a
        href="#main"
        className="sr-only-focusable z-50 m-2 rounded-full bg-kape px-4 py-2 font-semibold text-white"
      >
        {t('app.skipToContent')}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="min-h-[100svh] flex-1 focus:outline-none">
        <Suspense fallback={<LoadingState />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
}
