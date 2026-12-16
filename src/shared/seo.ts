import type { Business } from './business';
import { CITY_NAMES } from './cities';
import { toE164 } from './phone';

/** Pure: schema.org data for search engines. Only includes facts that are actually set. */
export const structuredData = (b: Business): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  name: b.name,
  slogan: b.tagline.en,
  ...(b.siteUrl ? { url: b.siteUrl, image: `${b.siteUrl}/images/og-social-card.jpg` } : {}),
  ...(b.phone ? { telephone: toE164(b.phone) } : {}),
  ...(b.email ? { email: b.email } : {}),
  sameAs: [b.facebookUrl],
  knowsLanguage: ['en', 'es'],
  address: { '@type': 'PostalAddress', addressLocality: 'Oklahoma City', addressRegion: 'OK', addressCountry: 'US' },
  areaServed: Object.values(CITY_NAMES).map((name) => ({ '@type': 'City', name: `${name}, OK` })),
  makesOffer: ['Concrete', 'Stucco', 'Demolition', 'Debris hauling', 'Painting', 'Sheetrock / drywall', 'Tile'].map(
    (name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } }),
  ),
});

/** JSON for embedding inside <script>: escapes "<" so "</script>" can never close the tag early. */
export const safeJsonForHtml = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c');
