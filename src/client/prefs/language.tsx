import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Language } from '../../shared/appointment';
import { getDictionary, type Dictionary } from '../../shared/i18n';
import { resolveLanguage } from './resolveLanguage';
import { readStorage, writeStorage } from './storage';

const STORAGE_KEY = 'aac-lang';

type LanguageContextValue = {
  readonly language: Language;
  readonly t: Dictionary;
  readonly setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const initialLanguage = (): Language =>
  resolveLanguage({
    search: window.location.search,
    stored: readStorage('localStorage', STORAGE_KEY),
    browser: navigator.languages ?? [navigator.language],
  });

const setMetaDescription = (content: string): void => {
  document.querySelector('meta[name="description"]')?.setAttribute('content', content);
};

export const LanguageProvider = ({ children }: { readonly children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const t = getDictionary(language);

  // Keep the document in sync so screen readers pronounce text correctly.
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.meta.title;
    setMetaDescription(t.meta.description);
  }, [language, t]);

  const setLanguage = useCallback((next: Language) => {
    writeStorage('localStorage', STORAGE_KEY, next);
    setLanguageState(next);
  }, []);

  const value = useMemo(() => ({ language, t, setLanguage }), [language, t, setLanguage]);
  return <LanguageContext value={value}>{children}</LanguageContext>;
};

export const useLanguage = (): LanguageContextValue => {
  const value = use(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return value;
};

/** BCP 47 locale used for dates. Mexican Spanish for the ES audience. */
export const localeFor = (language: Language): string => (language === 'es' ? 'es-MX' : 'en-US');
