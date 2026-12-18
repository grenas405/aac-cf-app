import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { business, type Business } from '../../src/shared/business';
import { PHOTO_HASHES } from '../../src/shared/imageManifest';
import { OG_IMAGE_PATH, photoUrl, type PhotoName } from '../../src/shared/images';
import { isIndexable, LANGUAGES, pagePath, parsePagePath, PUBLIC_PAGES } from '../../src/shared/pages';
import { LEGAL_DOC_IDS, LEGAL_STATUS } from '../../src/shared/legal/docs';
import { adminHeadTags, pageHead, renderHeadTags, robotsTxt, sitemapXml, type HeadPage } from '../../src/shared/seo';

const SITE = 'https://example.com';
const withSite: Business = { ...business, siteUrl: SITE };
const noSite: Business = { ...business, siteUrl: null };

const ALL_HEAD_PAGES: readonly HeadPage[] = [...PUBLIC_PAGES, { kind: 'not_found' }];

describe('public pages', () => {
  it('every page path parses back to the same page and language', () => {
    for (const page of PUBLIC_PAGES) {
      for (const language of LANGUAGES) {
        expect(parsePagePath(pagePath(page, language))).toEqual({ page, language });
      }
    }
  });
  it('has unique paths', () => {
    const paths = PUBLIC_PAGES.flatMap((page) => LANGUAGES.map((language) => pagePath(page, language)));
    expect(new Set(paths).size).toBe(paths.length);
  });
});

describe('pageHead', () => {
  it('gives every page its own title and description in both languages', () => {
    const titles = new Set<string>();
    for (const page of ALL_HEAD_PAGES) {
      for (const language of LANGUAGES) {
        const head = pageHead(page, language, noSite);
        expect(head.title).not.toMatch(/\{\w+\}/);
        expect(head.description).not.toMatch(/\{\w+\}/);
        if (page.kind !== 'not_found') expect(head.description.length).toBeGreaterThan(40);
        titles.add(head.title);
      }
    }
    expect(titles.size).toBe(ALL_HEAD_PAGES.length * LANGUAGES.length);
  });

  it('writes no canonical, hreflang, og:url or image without a site URL', () => {
    const head = pageHead({ kind: 'service', service: 'tile' }, 'es', noSite);
    expect(head.canonical).toBeNull();
    expect(head.alternates).toEqual([]);
    expect(head.ogImage).toBeNull();
    const html = renderHeadTags(head, noSite);
    expect(html).not.toContain('canonical');
    expect(html).not.toContain('hreflang');
    expect(html).not.toContain('og:url');
    expect(html).not.toContain('og:image');
  });

  it('uses absolute canonical and hreflang URLs with a site URL', () => {
    const head = pageHead({ kind: 'service', service: 'tile' }, 'es', withSite);
    expect(head.canonical).toBe(`${SITE}/es/servicios/azulejo`);
    expect(head.alternates).toEqual([
      { hreflang: 'en', href: `${SITE}/services/tile` },
      { hreflang: 'es', href: `${SITE}/es/servicios/azulejo` },
      { hreflang: 'x-default', href: `${SITE}/services/tile` },
    ]);
    expect(head.ogImage).toBe(`${SITE}${OG_IMAGE_PATH}`);
    expect(pageHead({ kind: 'home' }, 'en', { ...withSite, siteUrl: `${SITE}/` }).canonical).toBe(`${SITE}/`);
  });

  it('keeps the not-found page out of the index', () => {
    const head = pageHead({ kind: 'not_found' }, 'en', withSite);
    expect(head.noindex).toBe(true);
    expect(head.canonical).toBeNull();
    expect(head.jsonLd).toBeNull();
    expect(renderHeadTags(head, withSite)).toContain('<meta name="robots" content="noindex" />');
  });

  it('describes a service page with Service and breadcrumb data', () => {
    const head = pageHead({ kind: 'service', service: 'concrete' }, 'en', withSite);
    const graph = head.jsonLd?.['@graph'] as Array<Record<string, unknown>>;
    const types = graph.map((node) => node['@type']);
    expect(types).toEqual(['HomeAndConstructionBusiness', 'WebSite', 'WebPage', 'Service', 'BreadcrumbList']);
    expect(graph.find((node) => node['@type'] === 'Service')).toMatchObject({
      name: 'Concrete work',
      provider: { '@id': `${SITE}/#business` },
    });
    // No invented ratings or reviews.
    expect(JSON.stringify(head.jsonLd)).not.toMatch(/aggregateRating|"review"/i);
  });

  it('escapes text and keeps JSON-LD inside its script tag', () => {
    const evil: Business = { ...withSite, name: '"><script>alert(1)</script>' };
    const html = renderHeadTags(pageHead({ kind: 'home' }, 'en', evil), evil);
    expect(html).not.toContain('<script>alert(1)');
    expect(html.match(/<\/script>/g)).toHaveLength(1);
  });

  it('marks the dashboard shell noindex', () => {
    expect(adminHeadTags(business)).toContain('noindex, nofollow');
  });
});

describe('legal pages', () => {
  it('have their own URLs in both languages', () => {
    expect(pagePath({ kind: 'legal', doc: 'privacy' }, 'en')).toBe('/privacy');
    expect(pagePath({ kind: 'legal', doc: 'privacy' }, 'es')).toBe('/es/privacidad');
    expect(pagePath({ kind: 'legal', doc: 'terms' }, 'es')).toBe('/es/terminos');
    expect(pagePath({ kind: 'legal', doc: 'accessibility' }, 'es')).toBe('/es/accesibilidad');
    expect(parsePagePath('/accessibility/')).toEqual({ page: { kind: 'legal', doc: 'accessibility' }, language: 'en' });
    expect(parsePagePath('/es/privacy')).toBeNull();
    expect(parsePagePath('/privacidad')).toBeNull();
  });

  it('keep drafts and untranslated pages out of search engines and the sitemap', () => {
    const draft = { ...LEGAL_STATUS.privacy };
    const head = pageHead({ kind: 'legal', doc: 'privacy' }, 'en', withSite);
    expect(head.title).toBe('Privacy Policy | All Around Construction');
    expect(head.noindex).toBe(draft.en !== 'reviewed');
    if (draft.en !== 'reviewed') {
      expect(head.alternates).toEqual([]);
      expect(sitemapXml(SITE)).not.toContain('/privacy');
    }
    if (draft.es !== 'reviewed') expect(sitemapXml(SITE)).not.toContain('/es/privacidad');
    // A canonical is still fine: it names the page's one URL.
    expect(head.canonical).toBe(`${SITE}/privacy`);
  });

  it('list only reviewed languages as alternates once a page is reviewed', () => {
    expect(isIndexable({ kind: 'home' }, 'es')).toBe(true);
    for (const doc of LEGAL_DOC_IDS) {
      for (const language of LANGUAGES) {
        const head = pageHead({ kind: 'legal', doc }, language, withSite);
        const hreflangs = head.alternates.map((link) => link.hreflang).filter((tag) => tag !== 'x-default');
        expect(hreflangs).toEqual(head.noindex ? [] : LANGUAGES.filter((lang) => LEGAL_STATUS[doc][lang] === 'reviewed'));
      }
    }
  });
});

describe('sitemap and robots.txt', () => {
  it('lists every page in both languages with alternates', () => {
    const xml = sitemapXml(SITE);
    const indexable = PUBLIC_PAGES.flatMap((page) => LANGUAGES.filter((language) => isIndexable(page, language)));
    expect(xml.match(/<url>/g)).toHaveLength(indexable.length);
    expect(xml).toContain(`<loc>${SITE}/es/servicios/concreto</loc>`);
    expect(xml).toContain(`hreflang="x-default" href="${SITE}/services/concrete"`);
    expect(xml).not.toMatch(/admin|\/api\//);
  });
  it('adds the sitemap line only with a site URL', () => {
    expect(robotsTxt(null)).not.toContain('Sitemap');
    expect(robotsTxt(null)).toContain('Disallow: /api/');
    expect(robotsTxt(SITE)).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });
});

describe('content-hashed image manifest', () => {
  it('every manifest photo variant and OG card exists in public/images/v', () => {
    expect(OG_IMAGE_PATH).toMatch(/^\/images\/v\/og-social-card\.[0-9a-f]{8}\.jpg$/);
    expect(existsSync(join(process.cwd(), 'public', OG_IMAGE_PATH))).toBe(true);
    for (const name of Object.keys(PHOTO_HASHES) as PhotoName[]) {
      expect(PHOTO_HASHES[name]).toMatch(/^[0-9a-f]{8}$/);
      for (const width of [480, 960, 1440] as const) {
        expect(existsSync(join(process.cwd(), 'public', photoUrl(name, width, 'avif')))).toBe(true);
        expect(existsSync(join(process.cwd(), 'public', photoUrl(name, width, 'webp')))).toBe(true);
      }
      expect(existsSync(join(process.cwd(), 'public', photoUrl(name, 960, 'jpg')))).toBe(true);
    }
  });
});
