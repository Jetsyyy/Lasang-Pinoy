import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import './i18n';
import 'lenis/dist/lenis.css';
import './styles/index.css';
import { queryClient } from './lib/queryClient';
import { router } from './router';

// Build-time link-preview tags (scripts/prerender.ts) are for scrapers; the app manages <head> itself.
document.querySelectorAll('[data-prerender]').forEach((el) => el.remove());

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
