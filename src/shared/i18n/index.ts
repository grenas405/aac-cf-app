import { en } from './en';
import { es } from './es';
import type { Widen } from './types';
import type { Language } from '../appointment';

export type Dictionary = Widen<typeof en>;

const dictionaries: Readonly<Record<Language, Dictionary>> = { en, es };

export const getDictionary = (language: Language): Dictionary => dictionaries[language];

/** Replace `{name}` placeholders. Unknown placeholders are left visible so bugs are noticed. */
export const interpolate = (template: string, values: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));

/** Choose the first supported language from a browser's preference list. Defaults to English. */
export const pickLanguage = (preferred: readonly string[]): Language => {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0];
    if (base === 'es') return 'es';
    if (base === 'en') return 'en';
  }
  return 'en';
};
