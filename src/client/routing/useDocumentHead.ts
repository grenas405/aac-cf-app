import { useEffect } from 'react';
import type { Language } from '../../shared/appointment';
import { business } from '../../shared/business';
import { pageHead, type HeadPage } from '../../shared/seo';
import { routePage, type AppRoute } from './routes';

const setAttribute = (selector: string, attribute: string, value: string | null): void => {
  if (value !== null) document.querySelector(selector)?.setAttribute(attribute, value);
};

/**
 * Keep the <head> in step after in-app navigation (the tab title, and the canonical URL that
 * some phones share). The prerendered HTML already has the right tags for the first page.
 */
export const useDocumentHead = (route: AppRoute, language: Language): void => {
  const page: HeadPage | null = route.name === 'not_found' ? { kind: 'not_found' } : routePage(route);
  const key = page ? `${JSON.stringify(page)}|${language}` : null;

  useEffect(() => {
    if (!key) return; // The owner dashboard keeps its own title.
    const head = pageHead(JSON.parse(key.slice(0, key.lastIndexOf('|'))) as HeadPage, language, business);
    document.title = head.title;
    setAttribute('meta[name="description"]', 'content', head.description);
    setAttribute('meta[property="og:title"]', 'content', head.title);
    setAttribute('meta[property="og:description"]', 'content', head.description);
    setAttribute('meta[property="og:locale"]', 'content', head.ogLocale);
    setAttribute('meta[property="og:locale:alternate"]', 'content', head.ogLocaleAlternate);
    setAttribute('link[rel="canonical"]', 'href', head.canonical);
    setAttribute('meta[property="og:url"]', 'content', head.canonical);
    for (const link of head.alternates) setAttribute(`link[rel="alternate"][hreflang="${link.hreflang}"]`, 'href', link.href);
  }, [key, language]);
};
