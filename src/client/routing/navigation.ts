import { useSyncExternalStore, type MouseEvent } from 'react';
import { parseRoute, type AppRoute } from './routes';

const NAVIGATE_EVENT = 'aac:navigate';

const subscribe = (onChange: () => void): (() => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(NAVIGATE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(NAVIGATE_EVENT, onChange);
  };
};

const snapshot = (): string => window.location.pathname + window.location.search;

/** Current route, re-rendering on back/forward and in-app navigation. */
export const useRoute = (): AppRoute => {
  const location = useSyncExternalStore(subscribe, snapshot);
  const url = new URL(location, window.location.origin);
  return parseRoute(url.pathname, url.search);
};

/** Same-origin, history-based navigation. Scrolls to an #anchor or to the top. */
export const navigate = (href: string): void => {
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin) return;
  const samePage = url.pathname === window.location.pathname && url.search === window.location.search;
  if (!samePage) {
    window.history.pushState(null, '', url.pathname + url.search + url.hash);
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  }
  // Wait for the new screen to render before scrolling.
  requestAnimationFrame(() => {
    const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
    if (target) target.scrollIntoView({ block: 'start' });
    else if (!samePage) window.scrollTo({ top: 0 });
  });
};

/** onClick for <a href> that keeps new-tab/modifier clicks working normally. */
export const linkHandler = (href: string) => (event: MouseEvent<HTMLElement>) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  navigate(href);
};
