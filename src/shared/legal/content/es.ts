import type { LegalContent } from '../types';

/**
 * Spanish legal pages. Not written yet: until a document has text here, its Spanish page says the
 * translation is being prepared and links to the English version. When a document is added, set its
 * Spanish status in LEGAL_STATUS (`src/shared/legal/docs.ts`) to 'draft', and have a native speaker
 * review it. Keep each section's English `id`: the EN/ES toggle keeps the #section in the URL, so the
 * reader lands on the same section in the other language.
 */
export const es: LegalContent = {
  privacy: null,
  terms: null,
  accessibility: null,
};
