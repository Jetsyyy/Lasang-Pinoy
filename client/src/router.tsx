import { createBrowserRouter, type LoaderFunctionArgs } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { recipeQuery } from './features/recipes/queries';
import { queryClient } from './lib/queryClient';

/**
 * Starts loading the recipe as soon as navigation begins, in parallel with the page's code.
 * It doesn't wait: the page shows its own loading and error states.
 */
function prefetchRecipe({ params }: LoaderFunctionArgs) {
  if (params.slug) void queryClient.prefetchQuery(recipeQuery(params.slug));
  return null;
}

/** Each page is its own chunk, loaded when first visited. */
export const router = createBrowserRouter([
  {
    // Cooking mode is full screen: no site header or footer.
    path: 'recipes/:slug/cook',
    loader: prefetchRecipe,
    lazy: async () => ({ Component: (await import('./pages/CookPage')).default }),
  },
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
        loader: prefetchRecipe,
        lazy: async () => ({ Component: (await import('./pages/RecipePage')).default }),
      },
      {
        path: 'search/ingredients',
        lazy: async () => ({ Component: (await import('./pages/IngredientSearchPage')).default }),
      },
      {
        path: 'ingredients',
        lazy: async () => ({ Component: (await import('./pages/GlossaryPage')).default }),
      },
      {
        path: 'ingredients/:slug',
        lazy: async () => ({ Component: (await import('./pages/IngredientPage')).default }),
      },
      {
        path: 'credits',
        lazy: async () => ({ Component: (await import('./pages/CreditsPage')).default }),
      },
      {
        path: 'map',
        lazy: async () => ({ Component: (await import('./pages/MapPage')).default }),
      },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('./pages/NotFoundPage')).default }),
      },
    ],
  },
]);
