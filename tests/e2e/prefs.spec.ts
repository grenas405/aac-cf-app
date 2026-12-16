import { expect, test } from '@playwright/test';

test('dark is the default and the theme choice persists', async ({ page }) => {
  await page.goto('/?lang=en');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-color-scheme', 'dark');
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(html).toHaveAttribute('data-color-scheme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-color-scheme', 'light');
});

test('language toggle switches copy and persists', async ({ page }) => {
  await page.goto('/?lang=en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Remodeling done right');
  await page.getByRole('button', { name: 'Español' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Remodelación bien hecha');
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Remodelación bien hecha');
});

test('service card opens details and pre-selects it in the form', async ({ page }) => {
  await page.goto('/?lang=en');
  await page.locator('#services').getByRole('button', { name: /Tile/ }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Tile' })).toBeVisible();
  await dialog.getByRole('link', { name: 'Ask for this service' }).click();
  await expect(page).toHaveURL(/\/estimate\?service=tile/);
  await expect(page.getByRole('checkbox', { name: /Tile/ })).toHaveAttribute('aria-checked', 'true');
});

test('unknown paths show a friendly not-found screen', async ({ page }) => {
  await page.goto('/no-such-page?lang=es');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No encontramos esa página');
});
