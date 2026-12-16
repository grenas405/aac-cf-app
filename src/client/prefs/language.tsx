import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Language } from '../../shared/appointment';
import { getDictionary, type Dictionary } from '../../shared/i18n';
import { navigate, useRoute } from '../routing/navigation';
import { alternatePath, routeLanguage } from '../routing/routes';
import { resolveLanguage } from './resolveLanguage';
import { readStorage, writeStorage } from './storage';

/** The saved language choice. main.tsx also reads it before the first render. */
export const LANGUAGE_STORAGE_KEY = 'aac-lang';

type LanguageContextValue = {
  readonly language: Language;
  readonly t: Dictionary;
  readonly setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

/** Only the owner dashboard uses this: it has one URL for both languages. */
const dashboardLanguage = (): Language =>
  typeof window === 'undefined'
    ? 'en'
    : resolveLanguage({
        search: window.location.search,
        stored: readStorage('localStorage', LANGUAGE_STORAGE_KEY),
        browser: navigator.languages ?? [navigator.language],
      });

/**
 * On public pages the URL decides the language (/ is English, /es is Spanish), so search engines
 * and shared links always get the language in the address. Switching moves to the other URL.
 */
export const LanguageProvider = ({ children }: { readonly children: ReactNode }) => {
  const route = useRoute();
  const urlLanguage = routeLanguage(route);
  const [dashboard, setDashboard] = useState<Language>(dashboardLanguage);
  const language = urlLanguage ?? dashboard;
  const t = getDictionary(language);

  // Keep the document in sync so screen readers pronounce text correctly.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    (next: Language) => {
      writeStorage('localStorage', LANGUAGE_STORAGE_KEY, next);
      setDashboard(next);
      if (urlLanguage === null || next === urlLanguage) return;
      const path = alternatePath(route, window.location.pathname, next);
      if (path) navigate(`${path}${window.location.search}${window.location.hash}`, { replace: true });
    },
    [route, urlLanguage],
  );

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
