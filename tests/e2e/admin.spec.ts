import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, seedPrefs, seriousA11yViolations, smallTapTargets } from './helpers';

/** The local password comes from .dev.vars, the same file the Worker reads. */
const adminPassword = (): string | null => {
  if (!existsSync('.dev.vars')) return null;
  const line = readFileSync('.dev.vars', 'utf8').split('\n').find((l) => l.startsWith('ADMIN_PASSWORD='));
  return line ? line.slice('ADMIN_PASSWORD='.length).trim() : null;
};

const insertRequest = (id: string, name: string): void => {
  const sql = `INSERT INTO appointments (id, created_at, services, visit_date, time_slot, city, zip, street, name, phone, contact_method, language, notes, notified, policy_version)
    VALUES ('${id}', '${new Date().toISOString()}', 'concrete,paint', '2026-12-18', 'morning', 'edmond', '73013', '', '${name}', '4055550199', 'text', 'en', 'Back patio', 0, '2026-12-18')`;
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'aac-appointments', '--local', '--command', sql], { encoding: 'utf8' });
};

test('the owner can log in, work a request and log out', async ({ page, context }, testInfo) => {
  test.setTimeout(120_000);
  test.skip(testInfo.project.name !== 'pixel-7' && testInfo.project.name !== 'desktop', 'run on one phone + desktop');
  const password = adminPassword();
  test.skip(!password, 'ADMIN_PASSWORD is not in .dev.vars (copy .dev.vars.example)');

  const id = randomUUID();
  const name = `Owner E2E ${testInfo.project.name} ${Date.now()}`;
  insertRequest(id, name);
  // The phone runs in light mode and desktop in dark, so both themes get the a11y checks.
  await seedPrefs(page, { theme: testInfo.project.name === 'pixel-7' ? 'light' : 'dark' });

  await page.goto('/admin?lang=en');
  await expect(page.getByRole('heading', { name: 'Owner login' })).toBeVisible();

  if (testInfo.project.name === 'desktop') {
    await page.getByLabel('Password', { exact: true }).fill('not-the-password');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByRole('alert')).toContainText('That password is not right');
  }

  await page.getByLabel('Password', { exact: true }).fill(password ?? '');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Estimate requests' })).toBeVisible();

  const cookie = (await context.cookies()).find((c) => c.name === '__Host-aac_admin');
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Strict' });

  // The new request is in the New tab, flagged as not emailed.
  const card = page.getByRole('article').filter({ hasText: name });
  await expect(card).toBeVisible();
  await expect(card.getByText('Email not sent')).toBeVisible();
  await expect(card.getByRole('link', { name: 'Text' })).toHaveAttribute('href', 'sms:+14055550199');
  expect(await seriousA11yViolations(page)).toEqual([]);
  await expectNoHorizontalOverflow(page);
  expect(await smallTapTargets(page)).toEqual([]);
  await page.screenshot({ path: `test-results/visual/${testInfo.project.name}-admin-list.png`, fullPage: true });

  // Detail: change status and save notes; both survive a reload.
  await card.getByRole('link', { name }).click();
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
  await expect(page.getByText('Terms and privacy policy shown: version of December 18, 2026')).toBeVisible();
  await page.getByRole('button', { name: 'Contacted' }).click();
  await expect(page.getByRole('button', { name: 'Contacted' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Private notes').fill('Called, coming Friday');
  await page.getByRole('button', { name: 'Save notes' }).click();
  await expect(page.getByText('Saved.')).toBeVisible();
  expect(await seriousA11yViolations(page)).toEqual([]);
  await expectNoHorizontalOverflow(page);
  expect(await smallTapTargets(page)).toEqual([]);
  await page.screenshot({ path: `test-results/visual/${testInfo.project.name}-admin-detail.png`, fullPage: true });

  await page.reload();
  await expect(page.getByRole('button', { name: 'Contacted' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Private notes')).toHaveValue('Called, coming Friday');

  // Log out: back to the login screen, and the API refuses.
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page.getByRole('heading', { name: 'Owner login' })).toBeVisible();
  const status = await page.evaluate(async () => (await fetch('/api/admin/appointments')).status);
  expect(status).toBe(401);
});

test('public pages never download the dashboard code', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one project is enough');
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(scripts.filter((url) => /AdminApp/.test(url))).toEqual([]);
});
