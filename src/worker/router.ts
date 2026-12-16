/** Pure route table: (method, path) → what to do. No I/O. */
type Handled = 'create_appointment' | 'config';

export type Route =
  | { readonly kind: Handled }
  | { readonly kind: 'method_not_allowed'; readonly allow: string }
  | { readonly kind: 'not_found' };

const TABLE: ReadonlyArray<{ readonly path: string; readonly method: string; readonly kind: Handled }> = [
  { path: '/api/appointments', method: 'POST', kind: 'create_appointment' },
  { path: '/api/config', method: 'GET', kind: 'config' },
];

export const matchRoute = (method: string, pathname: string): Route => {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const candidates = TABLE.filter((entry) => entry.path === path);
  if (candidates.length === 0) return { kind: 'not_found' };
  const hit = candidates.find((entry) => entry.method === method);
  if (hit) return { kind: hit.kind };
  return { kind: 'method_not_allowed', allow: candidates.map((entry) => entry.method).join(', ') };
};
