import { use, useSyncExternalStore, type MouseEvent } from 'react';
import { ServerLocation } from '../ssr';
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

/**
 * Current route, re-rendering on back/forward and in-app navigation.
 * While hydrating, it uses the path alone, exactly as the page was prerendered; the query
 * (such as ?service=) applies on the render right after.
 */
export const useRoute = (): AppRoute => {
  const serverLocation = use(ServerLocation);
  const location = useSyncExternalStore(subscribe, snapshot, () => serverLocation ?? window.location.pathname);
  const queryAt = location.indexOf('?');
  return queryAt < 0 ? parseRoute(location, '') : parseRoute(location.slice(0, queryAt), location.slice(queryAt));
};

type NavigateOptions = {
  /** Replace the current history entry and keep the scroll position (used by the language switch). */
  readonly replace?: boolean;
};

/** Same-origin, history-based navigation. Scrolls to an #anchor or to the top. */
export const navigate = (href: string, options: NavigateOptions = {}): void => {
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin) return;
  const samePage = url.pathname === window.location.pathname && url.search === window.location.search;
  if (options.replace) {
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
    return;
  }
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
