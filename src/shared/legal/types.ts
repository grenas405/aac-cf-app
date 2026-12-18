import type { LegalDocId } from './docs';

/**
 * Legal text as data, not HTML: the page decides the markup, so headings, lists and links are
 * always accessible and nothing can inject markup. `{business}` in any string becomes the business
 * name from `src/shared/business.ts`.
 */
export type LegalBlock =
  | { readonly kind: 'p'; readonly text: string }
  | { readonly kind: 'list'; readonly items: readonly string[] }
  /** The ways to reach the business that are set in business.ts (phone, WhatsApp, email, Facebook, the form). */
  | { readonly kind: 'contact' }
  /** A link to another legal page, on a line of its own. */
  | { readonly kind: 'link'; readonly doc: LegalDocId; readonly text: string };

export type LegalSection = {
  /** Anchor for the "On this page" links. Lowercase words and hyphens. */
  readonly id: string;
  readonly heading: string;
  readonly blocks: readonly LegalBlock[];
};

export type LegalDoc = {
  /** Two or three short sentences shown in large text before the details. */
  readonly summary: readonly string[];
  readonly sections: readonly LegalSection[];
};

/** One language's legal pages. `null` until that language's text is written (see LEGAL_STATUS). */
export type LegalContent = Readonly<Record<LegalDocId, LegalDoc | null>>;
