/** I/O edge for the owner dashboard. Every failure becomes a Result; nothing throws. */
import {
  parseAdminAppointment,
  parseAdminPage,
  type AdminAppointment,
  type AdminPage,
  type AdminUpdate,
  type PageCursor,
  type StatusFilter,
} from '../../shared/admin';
import { err, ok, type Result } from '../../shared/result';

export type AdminApiError =
  | 'unauthorized'
  | 'not_configured'
  | 'rate_limited'
  | 'not_found'
  | 'invalid'
  | 'mail_failed'
  | 'network'
  | 'server';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Pure: an error response → what the screen should say. */
export const classifyAdminError = (status: number, body: unknown): AdminApiError => {
  if (status === 401) return 'unauthorized';
  if (status === 503 && isRecord(body) && body['code'] === 'not_configured') return 'not_configured';
  if (status === 429) return 'rate_limited';
  if (status === 404) return 'not_found';
  if (status === 422) return 'invalid';
  if (status === 502) return 'mail_failed';
  return 'server';
};

const request = async <T>(
  path: string,
  init: RequestInit,
  parse: (body: unknown) => T | null,
  fetcher: typeof fetch,
): Promise<Result<T, AdminApiError>> => {
  try {
    const response = await fetcher(path, { ...init, credentials: 'same-origin', cache: 'no-store' });
    const body: unknown = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) return err(classifyAdminError(response.status, body));
    const value = parse(body);
    return value === null ? err('server') : ok(value);
  } catch {
    return err('network');
  }
};

const sendJson = (method: 'POST' | 'PATCH', body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const done = (): true => true;

const appointmentIn = (body: unknown): AdminAppointment | null =>
  isRecord(body) ? parseAdminAppointment(body['appointment']) : null;

export const login = (password: string, fetcher: typeof fetch = fetch) =>
  request('/api/admin/login', sendJson('POST', { password }), done, fetcher);

export const logout = (fetcher: typeof fetch = fetch) =>
  request('/api/admin/logout', sendJson('POST', {}), done, fetcher);

export const checkSession = (fetcher: typeof fetch = fetch) =>
  request('/api/admin/session', { method: 'GET' }, done, fetcher);

export const pageUrl = (status: StatusFilter, cursor: PageCursor | null): string => {
  const params = new URLSearchParams({ status });
  if (cursor) {
    params.set('before', cursor.before);
    params.set('beforeId', cursor.beforeId);
  }
  return `/api/admin/appointments?${params.toString()}`;
};

export const fetchPage = (
  status: StatusFilter,
  cursor: PageCursor | null,
  fetcher: typeof fetch = fetch,
): Promise<Result<AdminPage, AdminApiError>> => request(pageUrl(status, cursor), { method: 'GET' }, parseAdminPage, fetcher);

export const fetchRequest = (id: string, fetcher: typeof fetch = fetch) =>
  request(`/api/admin/appointments/${encodeURIComponent(id)}`, { method: 'GET' }, appointmentIn, fetcher);

export const updateRequest = (id: string, change: AdminUpdate, fetcher: typeof fetch = fetch) =>
  request(`/api/admin/appointments/${encodeURIComponent(id)}`, sendJson('PATCH', change), appointmentIn, fetcher);

export const resendEmail = (id: string, fetcher: typeof fetch = fetch) =>
  request(`/api/admin/appointments/${encodeURIComponent(id)}/notify`, sendJson('POST', {}), appointmentIn, fetcher);
