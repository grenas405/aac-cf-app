/** Pure route table: (method, path) → what to do. No I/O. */
import { isUuid } from '../shared/admin';

export type AdminRouteKind =
  | 'admin_login'
  | 'admin_logout'
  | 'admin_session'
  | 'admin_list'
  | 'admin_get'
  | 'admin_update'
  | 'admin_notify';

type Handled = 'create_appointment' | 'config' | AdminRouteKind;

export type Route =
  | { readonly kind: Handled; readonly id?: string }
  /** /admin/* pages (not the API): the Worker serves the dashboard shell, which routes in the browser. */
  | { readonly kind: 'admin_page' }
  | { readonly kind: 'method_not_allowed'; readonly allow: string }
  | { readonly kind: 'not_found' };

/** `:id` matches one path segment, and only when it is a UUID. */
const TABLE: ReadonlyArray<{ readonly path: string; readonly method: string; readonly kind: Handled }> = [
  { path: '/api/appointments', method: 'POST', kind: 'create_appointment' },
  { path: '/api/config', method: 'GET', kind: 'config' },
  { path: '/api/admin/login', method: 'POST', kind: 'admin_login' },
  { path: '/api/admin/logout', method: 'POST', kind: 'admin_logout' },
  { path: '/api/admin/session', method: 'GET', kind: 'admin_session' },
  { path: '/api/admin/appointments', method: 'GET', kind: 'admin_list' },
  { path: '/api/admin/appointments/:id', method: 'GET', kind: 'admin_get' },
  { path: '/api/admin/appointments/:id', method: 'PATCH', kind: 'admin_update' },
  { path: '/api/admin/appointments/:id/notify', method: 'POST', kind: 'admin_notify' },
];

/** The id captured by `:id`, '' when the pattern has none, or null when the path does not match. */
const matchPath = (pattern: string, path: string): string | null => {
  const want = pattern.split('/');
  const got = path.split('/');
  if (want.length !== got.length) return null;
  let id = '';
  for (let i = 0; i < want.length; i += 1) {
    if (want[i] === ':id') {
      if (!isUuid(got[i])) return null;
      id = got[i] ?? '';
    } else if (want[i] !== got[i]) {
      return null;
    }
  }
  return id;
};

export const matchRoute = (method: string, pathname: string): Route => {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (pathname.startsWith('/admin/')) {
    return method === 'GET' || method === 'HEAD' ? { kind: 'admin_page' } : { kind: 'method_not_allowed', allow: 'GET, HEAD' };
  }
  const candidates = TABLE.flatMap((entry) => {
    const id = matchPath(entry.path, path);
    return id === null ? [] : [{ ...entry, id }];
  });
  if (candidates.length === 0) return { kind: 'not_found' };
  const hit = candidates.find((entry) => entry.method === method);
  if (hit) return hit.id ? { kind: hit.kind, id: hit.id } : { kind: hit.kind };
  return { kind: 'method_not_allowed', allow: candidates.map((entry) => entry.method).join(', ') };
};
