import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';

/** Each page is its own chunk, loaded when first visited. */
export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('./pages/HomePage')).default }),
      },
      {
        path: 'recipes',
        lazy: async () => ({ Component: (await import('./pages/RecipesPage')).default }),
      },
      {
        path: 'recipes/:slug',
        lazy: async () => ({ Component: (await import('./pages/RecipePage')).default }),
      },
      {
        path: 'search/ingredients',
        lazy: async () => ({ Component: (await import('./pages/IngredientSearchPage')).default }),
      },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('./pages/NotFoundPage')).default }),
      },
    ],
  },
]);
