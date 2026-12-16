import type { FieldErrors } from '../../shared/appointment';
import { err, ok, type Result } from '../../shared/result';
import type { SubmitError } from './wizard';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Pure: HTTP status + parsed body → outcome the UI understands. */
export const classifyResponse = (status: number, body: unknown): Result<{ readonly id: string }, SubmitError> => {
  if (status === 201 && isRecord(body) && typeof body['id'] === 'string') return ok({ id: body['id'] });
  if (status === 422 && isRecord(body) && isRecord(body['fields'])) {
    return err({ kind: 'validation', fields: body['fields'] as FieldErrors });
  }
  if (status === 429) return err({ kind: 'rate_limited' });
  if (status === 403) return err({ kind: 'captcha' });
  return err({ kind: 'server' });
};

/** I/O edge: sends the request; network failures become a Result, never an exception. */
export const postAppointment = async (
  payload: Readonly<Record<string, unknown>>,
  fetcher: typeof fetch = fetch,
): Promise<Result<{ readonly id: string }, SubmitError>> => {
  try {
    const response = await fetcher('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'same-origin',
    });
    const body: unknown = await response.json().catch(() => null);
    return classifyResponse(response.status, body);
  } catch {
    return err({ kind: 'network' });
  }
};

/** Pure: the /api/config body → a site key, 'disabled' (no key configured), or null (bad response). */
export const parseSiteKey = (data: unknown): string | 'disabled' | null => {
  if (typeof data !== 'object' || data === null || !('turnstileSiteKey' in data)) return null;
  const key = (data as { turnstileSiteKey?: unknown }).turnstileSiteKey;
  if (key === null || key === '') return 'disabled';
  return typeof key === 'string' ? key : null;
};
