import type { Language } from './appointment';
import type { Business } from './business';
import { CITY_NAMES } from './cities';
import { getDictionary, interpolate } from './i18n';
import { OG_IMAGE_PATH } from './images';
import { isIndexable, LANGUAGES, pagePath, PUBLIC_PAGES, type PublicPage } from './pages';
import { toE164 } from './phone';

/** Pure: "https://site.com/" + "/es" → "https://site.com/es". */
const absolute = (siteUrl: string, path: string): string => `${siteUrl.replace(/\/+$/, '')}${path}`;

const businessId = (siteUrl: string): string => absolute(siteUrl, '/#business');

const areaServed = () => Object.values(CITY_NAMES).map((name) => ({ '@type': 'City', name: `${name}, OK` }));

/** Pure: the business as a schema.org node. Only includes facts that are actually set. */
const businessNode = (b: Business): Record<string, unknown> => ({
  '@type': 'HomeAndConstructionBusiness',
  ...(b.siteUrl ? { '@id': businessId(b.siteUrl), url: b.siteUrl } : {}),
  name: b.name,
  slogan: b.tagline.en,
  ...(b.siteUrl
    ? { image: absolute(b.siteUrl, OG_IMAGE_PATH), logo: absolute(b.siteUrl, '/images/logo-512.png') }
    : {}),
  ...(b.phone ? { telephone: toE164(b.phone) } : {}),
  ...(b.email ? { email: b.email } : {}),
  sameAs: [b.facebookUrl],
  knowsLanguage: ['en', 'es'],
  address: { '@type': 'PostalAddress', addressLocality: 'Oklahoma City', addressRegion: 'OK', addressCountry: 'US' },
  areaServed: areaServed(),
  makesOffer: ['Concrete', 'Stucco', 'Demolition', 'Debris hauling', 'Painting', 'Sheetrock / drywall', 'Tile'].map(
    (name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } }),
  ),
});

/** Pure: schema.org data for search engines, as a standalone document. */
export const structuredData = (b: Business): Record<string, unknown> => ({ '@context': 'https://schema.org', ...businessNode(b) });

/** JSON for embedding inside <script>: escapes "<" so "</script>" can never close the tag early. */
export const safeJsonForHtml = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c');

/** A page that gets its own <head>: the public pages plus the not-found page. */
export type HeadPage = PublicPage | { readonly kind: 'not_found' };

export type HeadLink = { readonly hreflang: string; readonly href: string };

export type PageHead = {
  readonly language: Language;
  readonly title: string;
  readonly description: string;
  /** Absolute URL, or null when there is no site URL yet (never a relative one). */
  readonly canonical: string | null;
  /** hreflang alternates (en, es, x-default). Empty without a site URL. */
  readonly alternates: readonly HeadLink[];
  readonly ogImage: string | null;
  readonly ogLocale: string;
  readonly ogLocaleAlternate: string;
  readonly noindex: boolean;
  /** schema.org graph, or null for pages that should carry none (not found). */
  readonly jsonLd: Record<string, unknown> | null;
};

const OG_LOCALE: Readonly<Record<Language, string>> = { en: 'en_US', es: 'es_MX' };
const other = (language: Language): Language => (language === 'en' ? 'es' : 'en');

const titleAndDescription = (page: HeadPage, language: Language): { title: string; description: string } => {
  const t = getDictionary(language);
  switch (page.kind) {
    case 'home':
      return { title: t.meta.title, description: t.meta.description };
    case 'estimate':
      return { title: t.meta.estimateTitle, description: t.meta.estimateDescription };
    case 'service': {
      const copy = t.services.items[page.service];
      return {
        title: interpolate(t.meta.serviceTitle, { name: copy.name }),
        description: interpolate(t.meta.serviceDescription, { name: copy.name, short: copy.short }),
      };
    }
    case 'legal': {
      const copy = t.legal.docs[page.doc];
      return { title: interpolate(t.meta.legalTitle, { name: copy.name }), description: copy.description };
    }
    case 'not_found':
      return { title: t.meta.notFoundTitle, description: t.notFound.body };
  }
};

const graphFor = (
  page: PublicPage,
  language: Language,
  b: Business,
  text: { title: string; description: string },
  canonical: string | null,
): Record<string, unknown> => {
  const provider = b.siteUrl ? { '@id': businessId(b.siteUrl) } : { '@type': 'HomeAndConstructionBusiness', name: b.name };
  const nodes: Record<string, unknown>[] = [businessNode(b)];
  if (b.siteUrl) {
    nodes.push({ '@type': 'WebSite', '@id': absolute(b.siteUrl, '/#website'), url: b.siteUrl, name: b.name, inLanguage: ['en', 'es'], publisher: provider });
  }
  nodes.push({
    '@type': 'WebPage',
    ...(canonical ? { '@id': canonical, url: canonical } : {}),
    name: text.title,
    description: text.description,
    inLanguage: language,
    about: provider,
  });
  if (page.kind === 'service') {
    const copy = getDictionary(language).services.items[page.service];
    nodes.push({
      '@type': 'Service',
      name: copy.name,
      serviceType: copy.name,
      description: copy.short,
      provider,
      areaServed: areaServed(),
      ...(canonical ? { url: canonical } : {}),
    });
    if (b.siteUrl) {
      const t = getDictionary(language);
      nodes.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.nav.home, item: absolute(b.siteUrl, pagePath({ kind: 'home' }, language)) },
          { '@type': 'ListItem', position: 2, name: copy.name, item: canonical },
        ],
      });
    }
  }
  return { '@context': 'https://schema.org', '@graph': nodes };
};

/** Pure: everything that goes in a page's <head>, from the page, its language and the business facts. */
export const pageHead = (page: HeadPage, language: Language, b: Business): PageHead => {
  const text = titleAndDescription(page, language);
  const isPublic = page.kind !== 'not_found';
  // Draft and untranslated legal pages are public but kept out of the index until they are reviewed.
  const indexed = isPublic && isIndexable(page, language);
  const canonical = b.siteUrl && isPublic ? absolute(b.siteUrl, pagePath(page, language)) : null;
  const alternates: HeadLink[] =
    b.siteUrl && indexed
      ? [
          ...LANGUAGES.filter((lang) => isIndexable(page, lang)).map((lang) => ({ hreflang: lang, href: absolute(b.siteUrl ?? '', pagePath(page, lang)) })),
          { hreflang: 'x-default', href: absolute(b.siteUrl, pagePath(page, isIndexable(page, 'en') ? 'en' : language)) },
        ]
      : [];
  return {
    language,
    ...text,
    canonical,
    alternates,
    ogImage: b.siteUrl ? absolute(b.siteUrl, OG_IMAGE_PATH) : null,
    ogLocale: OG_LOCALE[language],
    ogLocaleAlternate: OG_LOCALE[other(language)],
    noindex: !indexed,
    jsonLd: isPublic ? graphFor(page, language, b, text, canonical) : null,
  };
};

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const meta = (attr: 'name' | 'property', key: string, content: string): string =>
  `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;

/** Pure: the <head> tags for a page, as HTML. Every value is escaped; JSON-LD can't close its tag. */
export const renderHeadTags = (head: PageHead, b: Business): string =>
  [
    `<title>${escapeHtml(head.title)}</title>`,
    meta('name', 'description', head.description),
    head.noindex ? meta('name', 'robots', 'noindex') : null,
    head.canonical ? `<link rel="canonical" href="${escapeHtml(head.canonical)}" />` : null,
    ...head.alternates.map((link) => `<link rel="alternate" hreflang="${link.hreflang}" href="${escapeHtml(link.href)}" />`),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', b.name),
    meta('property', 'og:title', head.title),
    meta('property', 'og:description', head.description),
    head.canonical ? meta('property', 'og:url', head.canonical) : null,
    ...(head.ogImage
      ? [meta('property', 'og:image', head.ogImage), meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630')]
      : []),
    meta('property', 'og:locale', head.ogLocale),
    meta('property', 'og:locale:alternate', head.ogLocaleAlternate),
    meta('name', 'twitter:card', head.ogImage ? 'summary_large_image' : 'summary'),
    head.jsonLd ? `<script type="application/ld+json">${safeJsonForHtml(head.jsonLd)}</script>` : null,
  ]
    .filter((tag): tag is string => tag !== null)
    .join('\n    ');

/** Pure: <head> tags for the owner dashboard shell: never indexed, no description. */
export const adminHeadTags = (b: Business): string =>
  [`<title>${escapeHtml(b.name)}</title>`, meta('name', 'robots', 'noindex, nofollow')].join('\n    ');

const escapeXml = escapeHtml;

/** Pure: sitemap.xml listing every public page in both languages, with hreflang alternates. */
export const sitemapXml = (siteUrl: string): string => {
  const entries = PUBLIC_PAGES.flatMap((page) => {
    const languages = LANGUAGES.filter((lang) => isIndexable(page, lang));
    const first = languages[0];
    if (!first) return [];
    const links = [
      ...languages.map((lang) => ({ hreflang: lang, href: absolute(siteUrl, pagePath(page, lang)) })),
      { hreflang: 'x-default', href: absolute(siteUrl, pagePath(page, languages.includes('en') ? 'en' : first)) },
    ]
      .map((link) => `    <xhtml:link rel="alternate" hreflang="${link.hreflang}" href="${escapeXml(link.href)}"/>`)
      .join('\n');
    return languages.map((lang) => `  <url>\n    <loc>${escapeXml(absolute(siteUrl, pagePath(page, lang)))}</loc>\n${links}\n  </url>`);
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
};

/** Pure: robots.txt. Lists the sitemap only when there is a site URL to make it absolute. */
export const robotsTxt = (siteUrl: string | null): string =>
  ['User-agent: *', 'Allow: /', 'Disallow: /api/', ...(siteUrl ? ['', `Sitemap: ${absolute(siteUrl, '/sitemap.xml')}`] : []), ''].join('\n');
