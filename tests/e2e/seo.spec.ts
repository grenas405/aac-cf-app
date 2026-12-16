import { expect, test, type TestInfo } from '@playwright/test';

/**
 * What a search engine or link preview sees: the raw HTML, without running JavaScript.
 * Plus status codes, which decide whether a URL is indexed at all.
 */
const PAGES = [
  { path: '/', lang: 'en', h1: 'Remodeling done right, all around the OKC metro', title: 'All Around Construction | Remodeling in Oklahoma City Metro' },
  { path: '/es', lang: 'es', h1: 'Remodelación bien hecha en todo Oklahoma City', title: 'All Around Construction | Remodelación en Oklahoma City' },
  { path: '/estimate', lang: 'en', h1: 'Free estimate', title: 'Free Remodeling Estimate in OKC | All Around Construction' },
  { path: '/es/cotizacion', lang: 'es', h1: 'Cotización gratis', title: 'Cotización gratis de remodelación en OKC | All Around Construction' },
  { path: '/services/concrete', lang: 'en', h1: 'Concrete work in the Oklahoma City metro', title: 'Concrete work in Oklahoma City | All Around Construction' },
  { path: '/es/servicios/concreto', lang: 'es', h1: 'Trabajos de concreto en el área de Oklahoma City', title: 'Trabajos de concreto en Oklahoma City | All Around Construction' },
] as const;

const decode = (html: string): string =>
  html.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const desktopOnly = (testInfo: TestInfo): void => test.skip(testInfo.project.name !== 'desktop', 'the HTML is the same on every device');

test.describe('raw HTML', () => {
  for (const target of PAGES) {
    test(`${target.path} is complete without JavaScript`, async ({ request }, testInfo) => {
      desktopOnly(testInfo);
      const response = await request.get(target.path, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`<html lang="${target.lang}"`);
      expect(decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')).toBe(target.title);
      const h1 = html.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1];
      expect(decode(h1 ?? '')).toBe(target.h1);
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
      expect(html.match(/<meta name="description"/g)).toHaveLength(1);
      // No relative URLs where a full one is required, and no leftover placeholders.
      expect(html).not.toMatch(/rel="canonical" href="\//);
      expect(html).not.toMatch(/property="og:(image|url)" content="\//);
      expect(html).not.toMatch(/%[A-Z_]+%/);
      // JSON-LD parses and names the business.
      const scripts = [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)];
      expect(scripts).toHaveLength(1);
      expect(JSON.stringify(JSON.parse(scripts[0]?.[1] ?? 'null'))).toContain('All Around Construction');
    });
  }

  test('the home page links to every service page in its language', async ({ request }, testInfo) => {
    desktopOnly(testInfo);
    const en = await (await request.get('/')).text();
    const es = await (await request.get('/es')).text();
    for (const slug of ['concrete', 'stucco', 'demolition', 'hauling', 'painting', 'sheetrock', 'tile']) expect(en).toContain(`href="/services/${slug}"`);
    for (const slug of ['concreto', 'estuco', 'demolicion', 'acarreo', 'pintura', 'tablaroca', 'azulejo']) expect(es).toContain(`href="/es/servicios/${slug}"`);
  });

  test('unknown URLs return a real 404 page in the right language', async ({ request }, testInfo) => {
    desktopOnly(testInfo);
    const en = await request.get('/no-such-page');
    expect(en.status()).toBe(404);
    const enHtml = await en.text();
    expect(enHtml).toContain('<meta name="robots" content="noindex" />');
    expect(enHtml).toContain('We could not find that page');

    const es = await request.get('/es/no-existe');
    expect(es.status()).toBe(404);
    expect(await es.text()).toContain('No encontramos esa página');

    // No more soft 404s: these used to return the home page with 200.
    expect((await request.get('/sitemap.xml')).status()).toBe(404); // Until a site URL is set.
    expect((await request.get('/es/services/concrete')).status()).toBe(404);
  });

  test('robots.txt allows the site and blocks the API', async ({ request }, testInfo) => {
    desktopOnly(testInfo);
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    const text = await response.text();
    expect(text).toContain('Allow: /');
    expect(text).toContain('Disallow: /api/');
  });

  test('the owner dashboard stays out of search engines, deep links included', async ({ request }, testInfo) => {
    desktopOnly(testInfo);
    for (const path of ['/admin', '/admin/requests/123e4567-e89b-42d3-a456-426614174000']) {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow');
      expect(response.headers()['content-security-policy']).toContain("default-src 'self'");
      expect(await response.text()).toContain('<div id="root"></div>');
    }
  });
});

test('public pages hydrate without errors', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop' && testInfo.project.name !== 'pixel-7', 'one phone + desktop');
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('404 (Not Found)')) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of [...PAGES.map((target) => target.path), '/no-such-page']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(errors).toEqual([]);
});
