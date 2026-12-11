import { expect, test } from '@playwright/test';

test('home showcase: Dessert of the Day first, arrows change the dessert', async ({ page }) => {
  await page.goto('/');
  const showcase = page.getByRole('region', { name: 'Tampok na panghimagas' });
  const slide = showcase.getByRole('group');
  await expect(slide).toHaveAttribute('aria-label', /^1 of \d+$/);
  await expect(slide.getByText('Dessert of the Day')).toBeVisible();
  const first = await slide.getByRole('heading', { level: 3 }).textContent();

  await showcase.getByRole('button', { name: 'Next dessert' }).click();
  await expect(slide).toHaveAttribute('aria-label', /^2 of \d+$/);
  await expect(slide.getByRole('heading', { level: 3 })).not.toHaveText(first ?? '');

  // The arrow keys work while a control has focus, and wrap around.
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(slide).not.toHaveAttribute('aria-label', /^(1|2) of/);

  // "Start cooking" opens that dessert's cooking mode.
  await slide.getByRole('link', { name: 'Simulan ang Pagluto' }).click();
  await expect(page).toHaveURL(/\/recipes\/[a-z-]+\/cook/);
});
