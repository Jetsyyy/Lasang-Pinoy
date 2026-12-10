import { expect, test, type Page } from '@playwright/test';

const units = (page: Page) => page.getByRole('radiogroup', { name: 'Units' });

const tileAmount = (page: Page, name: RegExp) =>
  page.getByRole('checkbox', { name }).locator('..').getByTestId('ingredient-amount');

test('search → open recipe → change units → scale servings → cooking mode', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Panghimagas na Pinagmamalaki ng Bawat Probinsya',
  );

  // Search from the home page.
  await page.getByRole('searchbox', { name: 'Search desserts' }).fill('leche flan');
  await page.getByRole('button', { name: 'Hanapin' }).click();
  await expect(page).toHaveURL(/\/recipes\?q=leche\+flan|\/recipes\?q=leche%20flan/);
  // The URL changes before the lazy results page replaces home (which also lists Leche Flan).
  await expect(page.getByRole('heading', { level: 1, name: /Mga Recipe/ })).toBeVisible();

  // Open the recipe.
  await page.getByRole('link', { name: 'Leche Flan', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Leche Flan' })).toBeVisible();
  await expect(page).toHaveTitle(/Leche Flan · Lasang Pinoy/);

  // Structured data for search engines.
  const jsonLd = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  ) as { '@type': string; recipeIngredient: string[] };
  expect(jsonLd['@type']).toBe('Recipe');
  expect(jsonLd.recipeIngredient).toContain('390 g Sweetened condensed milk');

  const condensed = tileAmount(page, /Sweetened condensed milk/);
  const yolks = tileAmount(page, /Egg yolk/);
  await expect(condensed).toHaveText('390 g');

  // Change units.
  await units(page).getByRole('radio', { name: 'US' }).click();
  await expect(condensed).toHaveText('1¼ cups');
  await units(page).getByRole('radio', { name: 'Filipino' }).click();
  await expect(condensed).toHaveText('1¼ tasa');

  // Scale servings.
  await page.getByRole('radio', { name: '×2' }).click();
  await expect(page.getByText('16 servings')).toBeVisible();
  await expect(condensed).toHaveText('2½ tasa');
  await expect(yolks).toHaveText('20 pcs');

  await page.getByRole('radio', { name: '×½' }).click();
  await expect(yolks).toHaveText('5 pcs');

  // Tick off an ingredient.
  await page.getByRole('checkbox', { name: /Egg yolk/ }).check();
  await expect(page.getByText('1/5 checked')).toBeVisible();

  // Unit choice is remembered across pages.
  await page.reload();
  await expect(units(page).getByRole('radio', { name: 'Filipino' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.getByRole('radio', { name: '×½' }).click();

  // Cooking mode: one big step at a time.
  await page.getByRole('button', { name: 'Simulan ang Pagluto' }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/recipes\/leche-flan\/cook\?servings=4/);
  const steps = await page.getByText(/^Step 1 of (\d+)$/).textContent();
  const total = Number(/of (\d+)/.exec(steps ?? '')?.[1]);
  expect(total).toBeGreaterThan(2);
  await expect(page.getByText(/Melt the sugar/)).toBeVisible();

  // A step timer starts and counts down.
  await page.getByRole('button', { name: /^Start 8:00 timer$/ }).click();
  await expect(page.getByRole('timer')).not.toHaveAttribute('aria-label', '8:00 left', {
    timeout: 3000,
  });
  await page.getByRole('button', { name: 'Pause timer' }).click();

  // Next / previous, and the arrow keys.
  await page.getByRole('button', { name: /Next step/ }).click();
  await expect(page.getByText('Step 2 of')).toBeVisible();
  // The step 1 timer stays visible as a shortcut while on other steps.
  await expect(page.getByRole('list', { name: 'Timers on other steps' })).toContainText('Step 1');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('Step 3 of')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByText('Step 2 of')).toBeVisible();

  // Ingredients drawer uses the chosen servings and units.
  await page.getByRole('button', { name: 'Ingredients' }).click();
  const drawer = page.getByRole('dialog', { name: 'Ingredients' });
  await expect(drawer).toContainText('4 servings');
  await expect(drawer).toContainText('5 pcs');
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();

  // Finish, then go back to the recipe.
  for (let i = 2; i < total; i++) await page.getByRole('button', { name: /Next step/ }).click();
  await page.getByRole('button', { name: /Finish/ }).click();
  await expect(page.getByRole('heading', { name: 'Sarap! Tapos na!' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to the recipe' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Leche Flan' })).toBeVisible();
});

test('search by ingredient: "May malagkit ako, ano pwede?"', async ({ page }) => {
  await page.goto('/search/ingredients');
  const input = page.getByRole('textbox', { name: 'Add an ingredient' });
  await input.fill('malagkit');
  await input.press('Enter');
  await expect(page.getByRole('link', { name: 'Suman sa Antipolo' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove malagkit' })).toBeVisible();
});

test('filters live in the URL', async ({ page }) => {
  await page.goto('/recipes?province=laguna');
  await expect(page.getByText('2 desserts')).toBeVisible();
  await page.getByRole('button', { name: 'Baked' }).click();
  await expect(page).toHaveURL(/category=baked/);
  await expect(page.getByText('1 dessert', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByText('33 desserts')).toBeVisible();
});

test('switches the interface to Filipino', async ({ page }) => {
  await page.goto('/recipes/buko-pie');
  await page
    .getByRole('radiogroup', { name: 'Language' })
    .getByRole('radio', { name: 'Filipino' })
    .click();
  await expect(page.getByRole('heading', { name: 'Mga Sangkap' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fil');
});

test('unknown pages show the friendly 404', async ({ page }) => {
  await page.goto('/wala-dito');
  await expect(
    page.getByRole('heading', { name: 'Naku! Naubos na yata ang hinahanap mo.' }),
  ).toBeVisible();
  await page.goto('/recipes/inutak'); // a draft
  await expect(page.getByRole('heading', { name: /Naku!/ })).toBeVisible();
});

test('dessert map: pick a province and see its desserts', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Map' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mapa ng Panghimagas' })).toBeVisible();
  await page.getByRole('link', { name: /^Laguna\s*2$/ }).click();
  await expect(page).toHaveURL(/\/map\?province=laguna/);
  await expect(page.getByRole('heading', { name: 'Galing sa Laguna' })).toBeFocused();
  await expect(page.getByRole('link', { name: /Buko Pie/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Espasol/ })).toBeVisible();
});
