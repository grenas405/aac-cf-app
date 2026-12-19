import type { Language } from '../appointment';

/**
 * The legal pages: which exist, and how far each language has got.
 * Small on purpose: the main bundle imports it (routes, head tags, footer). The text itself lives in
 * `src/shared/legal/content/` and is only loaded with the legal page.
 */
export const LEGAL_DOC_IDS = ['privacy', 'terms', 'accessibility'] as const;
export type LegalDocId = (typeof LEGAL_DOC_IDS)[number];

/**
 * - `not_written`: no text in this language yet; the page says so and links to the other language.
 * - `draft`: text written, not yet reviewed (attorney for privacy and terms, native speaker for
 *   Spanish, manual audit for accessibility). The page shows a draft notice.
 * - `reviewed`: ready to publish.
 * Only `reviewed` pages are indexed and listed in the sitemap.
 */
export type LegalStatus = 'not_written' | 'draft' | 'reviewed';

export const LEGAL_STATUS: Readonly<Record<LegalDocId, Readonly<Record<Language, LegalStatus>>>> = {
  privacy: { en: 'draft', es: 'draft' },
  terms: { en: 'draft', es: 'draft' },
  accessibility: { en: 'draft', es: 'draft' },
};

/**
 * The date the legal text last changed (YYYY-MM-DD), shown as "Last updated" on every legal page
 * and stored with each request (appointments.policy_version). Change it in the same commit as any
 * change to the documents or the form's consent line; tests/unit/legal-version.test.ts fails until
 * you do, and keeps the list of every published version.
 */
export const LEGAL_VERSION = '2026-12-18';

export const isLegalDocId = (value: unknown): value is LegalDocId =>
  typeof value === 'string' && (LEGAL_DOC_IDS as readonly string[]).includes(value);

/** Pure: whether a legal page in a language is ready for search engines. */
export const isLegalIndexable = (doc: LegalDocId, language: Language): boolean => LEGAL_STATUS[doc][language] === 'reviewed';
