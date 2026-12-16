import type { Language } from '../../shared/appointment';
import { pickLanguage } from '../../shared/i18n';

const asLanguage = (value: string | null): Language | null =>
  value === 'en' || value === 'es' ? value : null;

/**
 * Pure: which language to show first.
 * Explicit link (?lang=es) → saved choice → browser preference → English.
 */
export const resolveLanguage = (input: {
  readonly search: string;
  readonly stored: string | null;
  readonly browser: readonly string[];
}): Language =>
  asLanguage(new URLSearchParams(input.search).get('lang')) ??
  asLanguage(input.stored) ??
  pickLanguage(input.browser);
