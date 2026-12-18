import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { en } from '../../src/shared/legal/content/en';
import { es } from '../../src/shared/legal/content/es';
import { LEGAL_DOC_IDS, LEGAL_STATUS, LEGAL_VERSION } from '../../src/shared/legal/docs';
import type { LegalContent, LegalDoc } from '../../src/shared/legal/types';

const CONTENT: Readonly<Record<'en' | 'es', LegalContent>> = { en, es };

const strings = (doc: LegalDoc): string[] => [
  ...doc.summary,
  ...doc.sections.flatMap((section) => [
    section.heading,
    ...section.blocks.flatMap((block) => (block.kind === 'p' ? [block.text] : block.kind === 'list' ? block.items : block.kind === 'link' ? [block.text] : [])),
  ]),
];

describe('legal content', () => {
  it('has text exactly where the status says it is written', () => {
    for (const doc of LEGAL_DOC_IDS) {
      for (const language of ['en', 'es'] as const) {
        expect(CONTENT[language][doc] === null, `${language} ${doc}`).toBe(LEGAL_STATUS[doc][language] === 'not_written');
      }
    }
  });

  it('every document is written in both languages', () => {
    for (const doc of LEGAL_DOC_IDS) {
      expect(en[doc]).not.toBeNull();
      expect(es[doc]).not.toBeNull();
    }
  });

  it('has a valid version date', () => {
    expect(LEGAL_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(LEGAL_VERSION))).toBe(false);
  });

  it('uses unique, URL-safe section anchors that do not clash with page ids', () => {
    for (const language of ['en', 'es'] as const) {
      for (const doc of LEGAL_DOC_IDS) {
        const content = CONTENT[language][doc];
        if (!content) continue;
        const ids = content.sections.map((section) => section.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) {
          expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
          expect(['main', 'root', 'legal-contents']).not.toContain(id);
        }
      }
    }
  });

  it('uses the same section ids in every written language, so the language toggle keeps the #section', () => {
    for (const doc of LEGAL_DOC_IDS) {
      const english = en[doc]?.sections.map((section) => section.id);
      const spanish = es[doc]?.sections.map((section) => section.id);
      if (english && spanish) expect(spanish, doc).toEqual(english);
    }
  });

  it('uses no placeholder except {business}', () => {
    for (const language of ['en', 'es'] as const) {
      for (const doc of LEGAL_DOC_IDS) {
        const content = CONTENT[language][doc];
        if (!content) continue;
        for (const text of strings(content)) expect(text.replace(/\{business\}/g, '')).not.toMatch(/[{}]/);
      }
    }
  });

  it('gives the privacy policy, terms and accessibility statement a way to contact the business', () => {
    for (const language of ['en', 'es'] as const) {
      for (const doc of LEGAL_DOC_IDS) {
        const blocks = CONTENT[language][doc]?.sections.flatMap((section) => section.blocks) ?? [];
        if (CONTENT[language][doc]) expect(blocks.some((block) => block.kind === 'contact'), `${language} ${doc}`).toBe(true);
      }
    }
  });

  it('has the same shape in both languages: same summary length, same blocks, same list lengths and links', () => {
    const shape = (doc: LegalDoc) => ({
      summary: doc.summary.length,
      sections: doc.sections.map((section) =>
        section.blocks.map((block) => (block.kind === 'list' ? `list:${block.items.length}` : block.kind === 'link' ? `link:${block.doc}` : block.kind)),
      ),
    });
    for (const doc of LEGAL_DOC_IDS) {
      const english = en[doc];
      const spanish = es[doc];
      if (english && spanish) expect(shape(spanish), doc).toEqual(shape(english));
    }
  });

  it('says no cookies and no tracking, and the CSP still allows no third-party scripts', () => {
    const privacy = strings(en.privacy as LegalDoc).join(' ');
    expect(privacy).toContain('does not use cookies for visitors');
    expect(privacy).toContain('no tracking');
    const privacyEs = strings(es.privacy as LegalDoc).join(' ');
    expect(privacyEs).toContain('no usa cookies con los visitantes');
    expect(privacyEs).toContain('no le sigue la pista');
    // The privacy policy names Cloudflare (Turnstile) as the only outside script. If this fails, a new
    // script, frame or connection host was allowed: update the privacy policy and LEGAL_VERSION too.
    const csp = readFileSync(join(process.cwd(), 'public', '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)?.[1] ?? '';
    for (const directive of ['script-src', 'frame-src', 'connect-src', 'img-src']) {
      const sources = csp.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${directive} `))?.split(/\s+/).slice(1) ?? [];
      expect(sources.filter((source) => source.startsWith('http')), directive).toEqual(directive === 'img-src' ? [] : ['https://challenges.cloudflare.com']);
    }
  });
});
