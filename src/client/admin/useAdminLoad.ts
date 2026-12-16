import { useCallback, useEffect, useState } from 'react';
import type { Result } from '../../shared/result';
import type { AdminApiError } from './api';

type Loaded<T> = { readonly key: string; readonly result: Result<T, AdminApiError> };

/**
 * Load data for `key`. State is tagged with the key it belongs to, so a new key reads as
 * "loading" (null) without resetting state inside the effect. `load` must depend only on `key`.
 */
export const useAdminLoad = <T>(
  key: string,
  load: () => Promise<Result<T, AdminApiError>>,
  onUnauthorized: () => void,
) => {
  const [attempt, setAttempt] = useState(0);
  const fullKey = `${key}|${attempt}`;
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);

  useEffect(() => {
    let cancelled = false;
    void load().then((result) => {
      if (cancelled) return;
      if (!result.ok && result.error === 'unauthorized') onUnauthorized();
      else setLoaded({ key: fullKey, result });
    });
    return () => {
      cancelled = true;
    };
    // `load` and `onUnauthorized` are recreated each render; `fullKey` is what changes the data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  const replace = useCallback((value: T) => setLoaded({ key: fullKey, result: { ok: true, value } }), [fullKey]);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { result: loaded?.key === fullKey ? loaded.result : null, replace, reload };
};
