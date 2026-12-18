/**
 * Build-time entry (Node, not the browser): renders every public page to HTML.
 * Bundled by vite.prerender.config.ts and run by scripts/prerender.mjs after `vite build`.
 */
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import createEmotionServer from '@emotion/server/create-instance';
import { renderToString } from 'react-dom/server';
import type { Language } from '../shared/appointment';
import { business } from '../shared/business';
import { LANGUAGES, pagePath, PUBLIC_PAGES } from '../shared/pages';
import { adminHeadTags, pageHead, renderHeadTags, robotsTxt, sitemapXml, type HeadPage } from '../shared/seo';
import { LegalPage } from './pages/LegalPage';
import { LegalPageSlot } from './pages/legalSlot';
import { Root } from './Root';

export type OutputFile = { readonly path: string; readonly content: string };

const HEAD_BLOCK = /<!--app-head-->[\s\S]*?<!--\/app-head-->/;
const HOME_PRELOAD = /<!--home-preload-->[\s\S]*?<!--\/home-preload-->\s*/;

/** Render one URL with the styles it needs. Emotion's cache key matches the browser's ("css"). */
const renderApp = (location: string): { readonly html: string; readonly styles: string } => {
  const cache = createCache({ key: 'css' });
  cache.compat = true; // Collect styles for <head> instead of writing them inline.
  const { extractCriticalToChunks, constructStyleTagsFromChunks } = createEmotionServer(cache);
  const html = renderToString(
    <CacheProvider value={cache}>
      <LegalPageSlot value={LegalPage}>
        <Root location={location} />
      </LegalPageSlot>
    </CacheProvider>,
  );
  return { html, styles: constructStyleTagsFromChunks(extractCriticalToChunks(html)) };
};

const fill = (template: string, parts: { language: Language; head: string; body: string; styles: string; home: boolean }): string => {
  const required = [HEAD_BLOCK, /<html lang="en"/, /<div id="root"><\/div>/, /<\/head>/];
  for (const marker of required) {
    if (!marker.test(template)) throw new Error(`index.html is missing ${marker.source}; cannot prerender`);
  }
  const html = template
    .replace(HEAD_BLOCK, `<!--app-head-->\n    ${parts.head}\n    <!--/app-head-->`)
    .replace('<html lang="en"', `<html lang="${parts.language}"`)
    .replace('<div id="root"></div>', `<div id="root">${parts.body}</div>`)
    .replace('</head>', `${parts.styles}\n  </head>`);
  return parts.home ? html : html.replace(HOME_PRELOAD, '');
};

/** "/" → "index.html", "/es" → "es.html", "/es/servicios/concreto" → "es/servicios/concreto.html". */
const fileFor = (path: string): string => (path === '/' ? 'index.html' : `${path.slice(1)}.html`);

export type PrerenderOptions = {
  /** Built chunks of the lazy estimate form (/assets/…js), fetched early on the estimate pages. */
  readonly estimateModules: readonly string[];
  /** Built chunks of the lazy legal page, fetched early on the legal pages. */
  readonly legalModules: readonly string[];
};

const renderPage = (template: string, page: HeadPage, language: Language, location: string, options: PrerenderOptions): string => {
  const { html, styles } = renderApp(location);
  const modules = page.kind === 'estimate' ? options.estimateModules : page.kind === 'legal' ? options.legalModules : [];
  const preloads = modules.map((href) => `\n    <link rel="modulepreload" crossorigin href="${href}" />`).join('');
  const head = renderHeadTags(pageHead(page, language, business), business) + preloads;
  return fill(template, { language, head, body: html, styles, home: page.kind === 'home' });
};

/** Problems worth a warning at build time; the build still succeeds. */
export const buildWarnings = (): readonly string[] =>
  business.phone || business.email
    ? []
    : ['business.phone and business.email are both empty: the privacy policy and accessibility statement can only offer Facebook and the estimate form as ways to reach the business.'];

/** Every file the prerender step writes into dist/client, from the built index.html. */
export const prerenderSite = (template: string, options: PrerenderOptions): readonly OutputFile[] => {
  const pages = PUBLIC_PAGES.flatMap((page) =>
    LANGUAGES.map((language) => {
      const path = pagePath(page, language);
      return { path: fileFor(path), content: renderPage(template, page, language, path, options) };
    }),
  );
  // Served with a 404 status for unknown URLs (assets.not_found_handling = "404-page"), per folder.
  const notFound = [
    { path: '404.html', content: renderPage(template, { kind: 'not_found' }, 'en', '/404', options) },
    { path: 'es/404.html', content: renderPage(template, { kind: 'not_found' }, 'es', '/es/404', options) },
  ];
  // The owner dashboard renders in the browser after login: an empty, never-indexed shell.
  const admin = {
    path: 'admin.html',
    content: template.replace(HEAD_BLOCK, `<!--app-head-->\n    ${adminHeadTags(business)}\n    <!--/app-head-->`).replace(HOME_PRELOAD, ''),
  };
  const robots = { path: 'robots.txt', content: robotsTxt(business.siteUrl) };
  const sitemap = business.siteUrl ? [{ path: 'sitemap.xml', content: sitemapXml(business.siteUrl) }] : [];
  return [...pages, ...notFound, admin, robots, ...sitemap];
};

