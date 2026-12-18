import type { Language } from './appointment';
import { LEGAL_DOC_IDS, isLegalIndexable, type LegalDocId } from './legal/docs';
import { SERVICE_IDS, type ServiceId } from './services';

/**
 * The public, indexable pages and their URLs in each language.
 * English lives at the root; Spanish under /es with Spanish words (/es/servicios/concreto).
 */
export type PublicPage =
  | { readonly kind: 'home' }
  | { readonly kind: 'estimate' }
  | { readonly kind: 'service'; readonly service: ServiceId }
  | { readonly kind: 'legal'; readonly doc: LegalDocId };

export const LANGUAGES: readonly Language[] = ['en', 'es'];

const PREFIX: Readonly<Record<Language, string>> = { en: '', es: '/es' };
const ESTIMATE: Readonly<Record<Language, string>> = { en: '/estimate', es: '/cotizacion' };
const SERVICES: Readonly<Record<Language, string>> = { en: '/services', es: '/servicios' };

const SERVICE_SLUGS: Readonly<Record<Language, Readonly<Record<ServiceId, string>>>> = {
  en: {
    concrete: 'concrete',
    stucco: 'stucco',
    demo: 'demolition',
    hauls: 'hauling',
    paint: 'painting',
    sheetrock: 'sheetrock',
    tile: 'tile',
  },
  es: {
    concrete: 'concreto',
    stucco: 'estuco',
    demo: 'demolicion',
    hauls: 'acarreo',
    paint: 'pintura',
    sheetrock: 'tablaroca',
    tile: 'azulejo',
  },
};

/** Legal pages sit at the top level: /privacy, /es/privacidad. */
const LEGAL_SLUGS: Readonly<Record<Language, Readonly<Record<LegalDocId, string>>>> = {
  en: { privacy: 'privacy', terms: 'terms', accessibility: 'accessibility' },
  es: { privacy: 'privacidad', terms: 'terminos', accessibility: 'accesibilidad' },
};

/** Every public page, in display order. The prerender step and the sitemap both use this list. */
export const PUBLIC_PAGES: readonly PublicPage[] = [
  { kind: 'home' },
  { kind: 'estimate' },
  ...SERVICE_IDS.map((service) => ({ kind: 'service', service }) as const),
  ...LEGAL_DOC_IDS.map((doc) => ({ kind: 'legal', doc }) as const),
];

/** Pure: whether a page in a language should be indexed and listed in the sitemap. */
export const isIndexable = (page: PublicPage, language: Language): boolean =>
  page.kind === 'legal' ? isLegalIndexable(page.doc, language) : true;

/** Pure: page + language → path, without a trailing slash (the home page is "/" or "/es"). */
export const pagePath = (page: PublicPage, language: Language): string => {
  const prefix = PREFIX[language];
  switch (page.kind) {
    case 'home':
      return prefix || '/';
    case 'estimate':
      return `${prefix}${ESTIMATE[language]}`;
    case 'service':
      return `${prefix}${SERVICES[language]}/${SERVICE_SLUGS[language][page.service]}`;
    case 'legal':
      return `${prefix}/${LEGAL_SLUGS[language][page.doc]}`;
  }
};

/** Pure: drop a trailing slash ("/es/" → "/es"), keeping "/" itself. */
export const normalizePath = (pathname: string): string =>
  pathname.length > 1 && pathname.endsWith('/') ? pathname.replace(/\/+$/, '') || '/' : pathname;

/** Pure: the language a path belongs to. Anything under /es is Spanish, the rest English. */
export const pathLanguage = (pathname: string): Language => {
  const path = normalizePath(pathname);
  return path === '/es' || path.startsWith('/es/') ? 'es' : 'en';
};

/** Pure: path → the page and language it shows, or null if it is not a public page. */
export const parsePagePath = (
  pathname: string,
): { readonly page: PublicPage; readonly language: Language } | null => {
  const path = normalizePath(pathname);
  const language = pathLanguage(path);
  const rest = language === 'es' ? path.slice(PREFIX.es.length) || '/' : path;
  if (rest === '/') return { page: { kind: 'home' }, language };
  if (rest === ESTIMATE[language]) return { page: { kind: 'estimate' }, language };
  const servicesPrefix = `${SERVICES[language]}/`;
  if (rest.startsWith(servicesPrefix)) {
    const slug = rest.slice(servicesPrefix.length);
    const service = SERVICE_IDS.find((id) => SERVICE_SLUGS[language][id] === slug);
    if (service) return { page: { kind: 'service', service }, language };
  }
  const doc = LEGAL_DOC_IDS.find((id) => `/${LEGAL_SLUGS[language][id]}` === rest);
  if (doc) return { page: { kind: 'legal', doc }, language };
  return null;
};

/** Pure: the same unknown path in the other language ("/x" ↔ "/es/x"), for the not-found page. */
export const swapPathLanguage = (pathname: string, language: Language): string => {
  const path = normalizePath(pathname);
  const bare = pathLanguage(path) === 'es' ? path.slice(PREFIX.es.length) || '/' : path;
  if (language === 'en') return bare;
  return bare === '/' ? PREFIX.es : `${PREFIX.es}${bare}`;
};
