import { isUuid } from '../../shared/admin';
import type { Language } from '../../shared/appointment';
import type { LegalDocId } from '../../shared/legal/docs';
import { normalizePath, pagePath, parsePagePath, pathLanguage, swapPathLanguage, type PublicPage } from '../../shared/pages';
import { isServiceId, type ServiceId } from '../../shared/services';

export type AppRoute =
  | { readonly name: 'home'; readonly language: Language }
  | { readonly name: 'estimate'; readonly language: Language; readonly service: ServiceId | null }
  | { readonly name: 'service'; readonly language: Language; readonly service: ServiceId }
  | { readonly name: 'legal'; readonly language: Language; readonly doc: LegalDocId }
  | { readonly name: 'admin' }
  | { readonly name: 'admin_request'; readonly id: string }
  | { readonly name: 'not_found'; readonly language: Language };

export const ADMIN_PATH = '/admin';
const ADMIN_REQUEST_PREFIX = `${ADMIN_PATH}/requests/`;

/** Pure: URL → screen. The path decides the language of every public screen. */
export const parseRoute = (pathname: string, search: string): AppRoute => {
  const path = normalizePath(pathname);
  if (path === ADMIN_PATH) return { name: 'admin' };
  if (path.startsWith(ADMIN_REQUEST_PREFIX)) {
    const id = path.slice(ADMIN_REQUEST_PREFIX.length);
    if (isUuid(id)) return { name: 'admin_request', id };
  }
  const match = parsePagePath(path);
  if (!match) return { name: 'not_found', language: pathLanguage(path) };
  const { page, language } = match;
  switch (page.kind) {
    case 'home':
      return { name: 'home', language };
    case 'estimate': {
      const service = new URLSearchParams(search).get('service');
      return { name: 'estimate', language, service: isServiceId(service) ? service : null };
    }
    case 'service':
      return { name: 'service', language, service: page.service };
    case 'legal':
      return { name: 'legal', language, doc: page.doc };
  }
};

/** Pure: the language a screen is in, or null for the owner dashboard (it keeps its own choice). */
export const routeLanguage = (route: AppRoute): Language | null =>
  route.name === 'admin' || route.name === 'admin_request' ? null : route.language;

/** Pure: the public page a route shows, if any. */
export const routePage = (route: AppRoute): PublicPage | null => {
  switch (route.name) {
    case 'home':
      return { kind: 'home' };
    case 'estimate':
      return { kind: 'estimate' };
    case 'service':
      return { kind: 'service', service: route.service };
    case 'legal':
      return { kind: 'legal', doc: route.doc };
    default:
      return null;
  }
};

/**
 * Pure: the path of the same screen in another language ("/services/tile" → "/es/servicios/azulejo").
 * Null for the owner dashboard, which has one URL for both languages.
 */
export const alternatePath = (route: AppRoute, pathname: string, language: Language): string | null => {
  if (routeLanguage(route) === null) return null;
  const page = routePage(route);
  return page ? pagePath(page, language) : swapPathLanguage(pathname, language);
};

export const homeHref = (language: Language): string => pagePath({ kind: 'home' }, language);

export const serviceHref = (language: Language, service: ServiceId): string => pagePath({ kind: 'service', service }, language);

export const legalHref = (language: Language, doc: LegalDocId): string => pagePath({ kind: 'legal', doc }, language);

export const estimateHref = (language: Language, service?: ServiceId): string => {
  const path = pagePath({ kind: 'estimate' }, language);
  return service ? `${path}?service=${service}` : path;
};

export const adminRequestHref = (id: string): string => `${ADMIN_REQUEST_PREFIX}${id}`;

const asLanguage = (value: string | null): Language | null => (value === 'en' || value === 'es' ? value : null);

/**
 * Pure: where a page load should end up, given an old `?lang=` link and the saved choice.
 * `?lang=` wins, then the visitor's saved choice; otherwise the URL's own language stays.
 * Returns the path + query to use (same path: just tidy the URL; other path: load that page),
 * or null when the URL is already right. The owner dashboard reads `?lang=` itself.
 */
export const languageRedirect = (input: { readonly pathname: string; readonly search: string; readonly stored: string | null }): string | null => {
  const route = parseRoute(input.pathname, input.search);
  const current = routeLanguage(route);
  if (current === null) return null;
  const params = new URLSearchParams(input.search);
  const asked = asLanguage(params.get('lang'));
  params.delete('lang');
  const wanted = asked ?? asLanguage(input.stored) ?? current;
  const path = wanted === current ? input.pathname : (alternatePath(route, input.pathname, wanted) ?? input.pathname);
  const query = params.toString();
  const target = `${path}${query ? `?${query}` : ''}`;
  return target === `${input.pathname}${input.search}` ? null : target;
};
