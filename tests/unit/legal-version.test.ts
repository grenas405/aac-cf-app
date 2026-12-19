import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { en as dictionaryEn } from '../../src/shared/i18n/en';
import { es as dictionaryEs } from '../../src/shared/i18n/es';
import { en } from '../../src/shared/legal/content/en';
import { es } from '../../src/shared/legal/content/es';
import { LEGAL_VERSION } from '../../src/shared/legal/docs';

/**
 * Every version of the legal text that has been published, oldest first. Each request stores the
 * version live when it was sent (appointments.policy_version), so a version date must always mean
 * one exact text. To change the text: set LEGAL_VERSION to the day of the change and add a line
 * here with the fingerprint this test prints. Never edit an existing line.
 */
const LEGAL_HISTORY: ReadonlyArray<{ readonly version: string; readonly fingerprint: string }> = [
  { version: '2026-12-18', fingerprint: 'cc1ce3c4cba56629' },
];

/** Pure: a short hash of everything a customer agrees to: the three documents and the consent line. */
const fingerprint = (): string =>
  createHash('sha256')
    .update(
      JSON.stringify({
        documents: { en, es },
        consent: { en: dictionaryEn.wizard.steps.review.consent, es: dictionaryEs.wizard.steps.review.consent },
        names: { en: dictionaryEn.legal.docs, es: dictionaryEs.legal.docs },
      }),
    )
    .digest('hex')
    .slice(0, 16);

describe('legal version', () => {
  it('changes LEGAL_VERSION whenever the legal text or the consent line changes', () => {
    const current = { version: LEGAL_VERSION, fingerprint: fingerprint() };
    const latest = LEGAL_HISTORY[LEGAL_HISTORY.length - 1];
    expect(
      current,
      `The legal text, the consent line or LEGAL_VERSION changed. Set LEGAL_VERSION in src/shared/legal/docs.ts to the day of the change, then add { version: '<that date>', fingerprint: '${current.fingerprint}' } to the end of LEGAL_HISTORY in this file.`,
    ).toEqual(latest);
  });

  it('keeps one text per version, in date order', () => {
    const versions = LEGAL_HISTORY.map((entry) => entry.version);
    expect(versions.every((version) => /^\d{4}-\d{2}-\d{2}$/.test(version))).toBe(true);
    expect([...versions].sort()).toEqual(versions);
    expect(new Set(versions).size).toBe(versions.length);
    expect(new Set(LEGAL_HISTORY.map((entry) => entry.fingerprint)).size).toBe(LEGAL_HISTORY.length);
  });
});
