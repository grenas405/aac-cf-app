import { createContext, useSyncExternalStore } from 'react';

/**
 * The path being prerendered at build time. Null in the browser.
 * Components must not touch `window` while rendering; this is how they learn the URL on the server.
 */
export const ServerLocation = createContext<string | null>(null);

const noSubscribe = () => () => {};

/**
 * False while the server renders and while the browser hydrates that HTML; true after.
 * Use it for anything that depends on the browser (saved drafts, today's date, storage).
 */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
