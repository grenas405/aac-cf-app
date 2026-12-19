import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { LEGAL_VERSION } from '../../src/shared/legal/docs';
import { collectConsoleErrors, seriousA11yViolations, smallTapTargets } from './helpers';

/** Spanish, phone-sized, start to finish — the path a first-time customer takes. */
test('a customer can request an estimate in Spanish', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  test.skip(testInfo.project.name !== 'pixel-7' && testInfo.project.name !== 'desktop', 'run on one phone + desktop');
  const name = `Prueba E2E ${testInfo.project.name} ${Date.now()}`;
  const errors = collectConsoleErrors(page);
  // The "request sent" cartoon is its own download, fetched only from the review step on.
  const sceneRequests: string[] = [];
  page.on('request', (request) => {
    if (/\/assets\/SuccessScene-[\w-]+\.js$/.test(request.url())) sceneRequests.push(request.url());
  });

  await page.goto('/es/cotizacion');
  await expect(page.getByText('Paso 1 de 5')).toBeVisible();

  // Step 1: Next without choosing shows a plain-language error.
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page.getByRole('alert').first()).toContainText('Por favor toque al menos un tipo de trabajo');
  await page.getByRole('checkbox', { name: /Azulejo/ }).click();
  await page.getByRole('checkbox', { name: /Pintura/ }).click();
  await page.getByRole('button', { name: 'Siguiente' }).click();

  // Step 2: a day and a time.
  await expect(page.getByText('Paso 2 de 5')).toBeVisible();
  await page.getByRole('radiogroup').first().getByRole('radio').nth(1).click();
  await page.getByRole('radio', { name: /En la mañana/ }).click();
  await page.getByRole('button', { name: 'Siguiente' }).click();

  // Step 3: city + ZIP.
  await page.getByRole('radio', { name: 'Moore' }).click();
  await page.getByLabel('Código postal').fill('73160');
  await expect(page.getByLabel('Código postal')).toHaveValue('73160');
  await page.getByRole('button', { name: 'Siguiente' }).click();

  // Step 4: a bad phone number first, then the fix.
  await page.getByLabel('Su nombre').fill(name);
  await page.getByLabel('Número de teléfono').fill('405555');
  await page.getByRole('radio', { name: /WhatsApp/ }).click();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page.getByText('Revise su número de teléfono')).toBeInViewport();
  await page.getByLabel('Número de teléfono').fill('4055550123');
  await expect(page.getByLabel('Número de teléfono')).toHaveValue('(405) 555-0123');
  expect(sceneRequests, 'cartoon downloaded before the review step').toEqual([]);
  await page.getByRole('button', { name: 'Siguiente' }).click();

  // Step 5: review, Turnstile (always-pass test key), send.
  await expect(page.getByRole('heading', { name: 'Revise su solicitud' })).toBeVisible();
  await expect.poll(() => sceneRequests.length, { message: 'cartoon preloaded on the review step' }).toBe(1);
  await expect(page.getByText('Azulejo y piso')).toBeVisible();
  const send = page.getByRole('button', { name: 'Enviar mi solicitud' });
  await expect(send).toBeEnabled({ timeout: 20_000 });

  // What sending means, with the terms and privacy policy one tap away in a new tab.
  await expect(page.getByText('Al tocar "Enviar mi solicitud", usted acepta nuestros Términos y condiciones')).toBeVisible();
  const terms = page.getByRole('link', { name: /Términos y condiciones \(se abre en otra pestaña\)/ });
  await expect(terms).toHaveAttribute('href', '/es/terminos');
  await expect(terms).toHaveAttribute('target', '_blank');
  const [policy] = await Promise.all([
    page.context().waitForEvent('page'),
    page.getByRole('link', { name: /Política de privacidad \(se abre en otra pestaña\)/ }).click(),
  ]);
  await expect(policy).toHaveURL(/\/es\/privacidad$/);
  await expect(policy.getByRole('heading', { level: 1 })).toHaveText('Política de privacidad');
  await policy.close();
  // The form is still on the review step with everything filled in.
  await expect(page.getByRole('heading', { name: 'Revise su solicitud' })).toBeVisible();
  await expect(send).toBeEnabled();
  expect(await smallTapTargets(page), 'tap targets smaller than 44px').toEqual([]);
  expect(await seriousA11yViolations(page), 'axe serious/critical violations').toEqual([]);

  await page.screenshot({ path: `test-results/visual/${testInfo.project.name}-estimate-review-es.png`, fullPage: true });
  // The phone plays the cartoon; the desktop asks for less motion and gets its last frame at once.
  const reduceMotion = testInfo.project.name === 'desktop';
  if (reduceMotion) await page.emulateMedia({ reducedMotion: 'reduce' });
  const errorsBeforeSend = errors.length;
  await send.click();

  // The thank-you text comes first: shown and focused while the cartoon is still playing.
  const thanks = page.getByRole('heading', { name: '¡Gracias! Recibimos su solicitud.' });
  await expect(thanks).toBeVisible({ timeout: 15_000 });
  await expect(thanks).toBeFocused();
  const scene = page.locator('svg.success-scene');
  await expect(scene).toHaveAttribute('aria-hidden', 'true');
  if (reduceMotion) {
    await expect(scene).toHaveAttribute('data-state', 'done', { timeout: 1_000 });
  } else {
    await expect(scene).toHaveAttribute('data-state', 'playing');
    await expect(scene).toHaveAttribute('data-state', 'done', { timeout: 10_000 });
  }
  // Every part ends up in place: the badge's check mark is drawn and the worker is visible.
  await expect(scene.locator('.worker')).toHaveCSS('opacity', '1');
  await expect(scene.locator('.check')).toBeVisible();
  expect(errors.slice(errorsBeforeSend), 'console errors after sending').toEqual([]);
  expect(await seriousA11yViolations(page), 'axe serious/critical violations on the success screen').toEqual([]);
  await page.screenshot({ path: `test-results/visual/${testInfo.project.name}-estimate-success-es.png`, fullPage: true });

  // The lead is really in D1.
  const out = execFileSync(
    'npx',
    ['wrangler', 'd1', 'execute', 'aac-appointments', '--local', '--json', '--command', 'SELECT name, services, language, phone, policy_version FROM appointments ORDER BY created_at DESC LIMIT 5'],
    { encoding: 'utf8' },
  );
  const rows = (JSON.parse(out) as Array<{ results: Array<Record<string, string>> }>)[0]?.results ?? [];
  // policy_version: the terms and privacy policy linked from the consent line when it was sent.
  expect(rows.find((row) => row['name'] === name)).toMatchObject({ services: 'paint,tile', language: 'es', phone: '4055550123', policy_version: LEGAL_VERSION });
});

test('other pages never download the "request sent" cartoon', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'network check, one device is enough');
  const sceneRequests: string[] = [];
  page.on('request', (request) => {
    if (/SuccessScene|animejs/.test(request.url())) sceneRequests.push(request.url());
  });
  for (const path of ['/', '/es', '/estimate', '/privacy']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(sceneRequests).toEqual([]);
});
