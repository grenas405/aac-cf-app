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

  test('caches each kind of file once, with one Cache-Control value', async ({ request }, testInfo) => {
    desktopOnly(testInfo);
    const html = await (await request.get('/')).text();
    const script = html.match(/src="(\/assets\/[\w-]+\.js)"/)?.[1];
    const photo = html.match(/(\/images\/v\/[\w.-]+\.(?:avif|webp|jpg))/)?.[1];
    expect(script).toBeTruthy();
    expect(photo).toBeTruthy();
    const cacheControl = async (path: string): Promise<string | undefined> => (await request.get(path)).headers()['cache-control'];
    // Fingerprinted files: a year, never revalidated. /images/v/* also matches /images/*, and the
    // two rules' values must not be joined (two max-age values make browsers ignore one or both).
    expect(await cacheControl(script ?? '')).toBe('public, max-age=31536000, immutable');
    expect(await cacheControl(photo ?? '')).toBe('public, max-age=31536000, immutable');
    // Images with fixed names (logo, icons): a week, refreshed in the background.
    expect(await cacheControl('/images/logo-160.png')).toBe('public, max-age=604800, stale-while-revalidate=86400');
    // Pages are checked on every visit, so a deploy shows at once.
    expect(await cacheControl('/privacy')).toMatch(/max-age=0/);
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

test.describe('legal pages', () => {
  const LEGAL = [
    { path: '/privacy', es: '/es/privacidad', h1: 'Privacy Policy', h1Es: 'Política de privacidad', text: 'does not use cookies for visitors', textEs: 'no usa cookies con los visitantes' },
    { path: '/terms', es: '/es/terminos', h1: 'Terms and Conditions', h1Es: 'Términos y condiciones', text: 'An estimate is our price', textEs: 'Una cotización es nuestro precio' },
    { path: '/accessibility', es: '/es/accesibilidad', h1: 'Accessibility Statement', h1Es: 'Declaración de accesibilidad', text: 'WCAG', textEs: 'Pautas de Accesibilidad para el Contenido Web' },
  ] as const;

  for (const target of LEGAL) {
    test(`${target.path} has its full text without JavaScript`, async ({ request }, testInfo) => {
      desktopOnly(testInfo);
      const response = await request.get(target.path, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain('<html lang="en"');
      expect(decode(html.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1] ?? '')).toBe(target.h1);
      expect(html).toContain(target.text);
      expect(html).toMatch(/<time datetime="\d{4}-\d{2}-\d{2}">/i);
      // Drafts stay out of search engines, and the page says it is a draft.
      expect(html).toContain('<meta name="robots" content="noindex" />');
      expect(html).toContain('This page is a draft');
      // The text's chunk is fetched early instead of after the main script.
      expect(html).toMatch(/<link rel="modulepreload" crossorigin href="\/assets\/LegalPage-[\w-]+\.js"/);
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1);

      const es = await (await request.get(target.es)).text();
      expect(es).toContain('<html lang="es"');
      expect(decode(es.match(/<h1[^>]*>([^<]*)<\/h1>/)?.[1] ?? '')).toBe(target.h1Es);
      expect(es).toContain(target.textEs);
      expect(es).toContain('Esta página es un borrador');
      expect(es).toContain('<meta name="robots" content="noindex" />');
      expect(es).toMatch(/<time datetime="\d{4}-\d{2}-\d{2}">/i);
    });
  }

  test('every page links to the legal pages in its own language', async ({ request }, testInfo) => {
    desktopOnly(testInfo);
    const en = await (await request.get('/services/tile')).text();
    for (const path of ['/privacy', '/terms', '/accessibility']) expect(en).toContain(`href="${path}"`);
    const es = await (await request.get('/es')).text();
    for (const path of ['/es/privacidad', '/es/terminos', '/es/accesibilidad']) expect(es).toContain(`href="${path}"`);
  });

  test('the footer link opens the page in the app, and the language toggle keeps the document', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one device is enough');
    await page.goto('/');
    await page.getByRole('contentinfo').getByRole('link', { name: 'Accessibility Statement' }).click();
    await expect(page).toHaveURL(/\/accessibility$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Accessibility Statement');
    await page.getByRole('link', { name: 'The standard we use' }).click();
    await expect(page).toHaveURL(/\/accessibility#the-standard-we-use$/);
    await expect(page.getByRole('heading', { level: 2, name: 'The standard we use' })).toBeInViewport();
    await page.getByRole('button', { name: 'Español' }).click();
    // The toggle keeps the #section, and the Spanish text uses the same section ids.
    await expect(page).toHaveURL(/\/es\/accesibilidad#the-standard-we-use$/);
    await expect(page).toHaveTitle('Declaración de accesibilidad | All Around Construction');
    await expect(page.getByRole('heading', { level: 2, name: 'Las pautas que seguimos' })).toBeVisible();
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/accessibility#the-standard-we-use$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Accessibility Statement');
  });
});

test('public pages hydrate without errors', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop' && testInfo.project.name !== 'pixel-7', 'one phone + desktop');
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('404 (Not Found)')) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of [...PAGES.map((target) => target.path), '/privacy', '/es/terminos', '/no-such-page']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(errors).toEqual([]);
});
