import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Language } from '../../shared/appointment';

type TurnstileApi = {
  readonly render: (container: HTMLElement, options: Record<string, unknown>) => string;
  readonly reset: (widgetId: string) => void;
  readonly remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptPromise: Promise<TurnstileApi> | null = null;

/** Load Cloudflare's script once per page. Rejects (not throws) on network/CSP failure. */
const loadTurnstile = (): Promise<TurnstileApi> => {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile missing')));
    script.onerror = () => {
      scriptPromise = null; // allow a retry later
      reject(new Error('turnstile load failed'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
};

/** Pure: the /api/config body → a site key, 'disabled' (no key configured), or null (bad response). */
export const parseSiteKey = (data: unknown): string | 'disabled' | null => {
  if (typeof data !== 'object' || data === null || !('turnstileSiteKey' in data)) return null;
  const key = (data as { turnstileSiteKey?: unknown }).turnstileSiteKey;
  if (key === null || key === '') return 'disabled';
  return typeof key === 'string' ? key : null;
};

const fetchSiteKey = async (): Promise<string | 'disabled' | null> => {
  try {
    const response = await fetch('/api/config');
    if (!response.ok) return null;
    return parseSiteKey(await response.json());
  } catch {
    return null;
  }
};

/** 'disabled': the site has no Turnstile key configured, so no check is needed to send. */
export type TurnstileStatus = 'loading' | 'ready' | 'error' | 'disabled';

/** Renders the Turnstile widget into `container` and exposes the latest token. */
export const useTurnstile = (
  container: RefObject<HTMLDivElement | null>,
  options: { readonly language: Language; readonly theme: 'light' | 'dark'; readonly enabled: boolean },
) => {
  const [attempt, setAttempt] = useState(0);
  // State is tagged with the configuration it belongs to; a new configuration reads as "loading"
  // without resetting state inside the effect.
  const configKey = `${options.enabled}|${options.language}|${options.theme}|${attempt}`;
  const [widgetState, setWidgetState] = useState<{
    readonly key: string;
    readonly token: string | null;
    readonly status: TurnstileStatus;
  }>({ key: '', token: null, status: 'loading' });
  const widget = useRef<{ api: TurnstileApi; id: string } | null>(null);

  useEffect(() => {
    if (!options.enabled) return undefined;
    let cancelled = false;
    const update = (token: string | null, status: TurnstileStatus) => {
      if (!cancelled) setWidgetState({ key: configKey, token, status });
    };

    const mount = async () => {
      const siteKey = await fetchSiteKey();
      if (siteKey === 'disabled') {
        update(null, 'disabled');
        return;
      }
      const api = siteKey ? await loadTurnstile().catch(() => null) : null;
      const node = container.current;
      if (cancelled) return;
      if (!siteKey || !api || !node) {
        update(null, 'error');
        return;
      }
      const id = api.render(node, {
        sitekey: siteKey,
        theme: options.theme,
        language: options.language,
        size: 'flexible',
        callback: (value: string) => update(value, 'ready'),
        'expired-callback': () => update(null, 'loading'),
        'error-callback': () => update(null, 'error'),
      });
      widget.current = { api, id };
    };

    void mount();
    return () => {
      cancelled = true;
      if (widget.current) {
        widget.current.api.remove(widget.current.id);
        widget.current = null;
      }
    };
  }, [container, configKey, options.enabled, options.language, options.theme]);

  /** Tokens are single-use: get a fresh one after any failed submission. */
  const reset = useCallback(() => {
    if (widget.current) {
      setWidgetState((previous) => ({ ...previous, token: null, status: 'loading' }));
      widget.current.api.reset(widget.current.id);
    } else {
      setAttempt((n) => n + 1);
    }
  }, []);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const current = widgetState.key === configKey ? widgetState : { token: null, status: 'loading' as const };
  return { token: current.token, status: current.status, reset, retry };
};
