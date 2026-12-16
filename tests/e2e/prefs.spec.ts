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

test('language toggle moves to the Spanish URL and the choice persists', async ({ page }) => {
  await page.goto('/?lang=en');
  await expect(page).toHaveURL(/\/$/); // The old ?lang link is tidied away.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Remodeling done right');
  await page.getByRole('button', { name: 'Español' }).click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Remodelación bien hecha');
  await page.goto('/');
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Remodelación bien hecha');
});

test('the toggle keeps the visitor on the same page in the other language', async ({ page }) => {
  await page.goto('/services/tile');
  await page.getByRole('button', { name: 'Español' }).click();
  await expect(page).toHaveURL(/\/es\/servicios\/azulejo$/);
  await expect(page).toHaveTitle(/Instalación de azulejo/);
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/services\/tile$/);
  await expect(page).toHaveTitle(/Tile installation/);
});

test('a service card opens its own page, which pre-selects it in the form', async ({ page }) => {
  await page.goto('/?lang=en');
  await page.locator('#services').getByRole('link', { name: /Tile/ }).first().click();
  await expect(page).toHaveURL(/\/services\/tile$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tile installation in the Oklahoma City metro');
  await page.getByRole('link', { name: 'Ask for this service' }).click();
  await expect(page).toHaveURL(/\/estimate\?service=tile/);
  await expect(page.getByRole('checkbox', { name: /Tile/ })).toHaveAttribute('aria-checked', 'true');
});

test('a direct link to the form with a service pre-selects it', async ({ page }) => {
  await page.goto('/es/cotizacion?service=paint');
  await expect(page.getByRole('checkbox', { name: /Pintura/ })).toHaveAttribute('aria-checked', 'true');
});

test('a phone set to Spanish is offered the Spanish page, not sent there', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'es-MX' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('button', { name: 'Ver en español' }).click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Remodelación bien hecha');
  await page.goto('/');
  await expect(page).toHaveURL(/\/es$/); // The choice was saved.
  await context.close();
});

test('unknown paths show a friendly not-found screen', async ({ page }) => {
  await page.goto('/no-such-page?lang=es');
  await expect(page).toHaveURL(/\/es\/no-such-page$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No encontramos esa página');
});
