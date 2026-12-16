import { isUuid } from '../../shared/admin';
import { isServiceId, type ServiceId } from '../../shared/services';

export type AppRoute =
  | { readonly name: 'home' }
  | { readonly name: 'estimate'; readonly service: ServiceId | null }
  | { readonly name: 'admin' }
  | { readonly name: 'admin_request'; readonly id: string }
  | { readonly name: 'not_found' };

export const ESTIMATE_PATH = '/estimate';
export const ADMIN_PATH = '/admin';
const ADMIN_REQUEST_PREFIX = `${ADMIN_PATH}/requests/`;

/** Pure: URL → screen. */
export const parseRoute = (pathname: string, search: string): AppRoute => {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (path === '/' || path === '') return { name: 'home' };
  if (path === ESTIMATE_PATH) {
    const service = new URLSearchParams(search).get('service');
    return { name: 'estimate', service: isServiceId(service) ? service : null };
  }
  if (path === ADMIN_PATH) return { name: 'admin' };
  if (path.startsWith(ADMIN_REQUEST_PREFIX)) {
    const id = path.slice(ADMIN_REQUEST_PREFIX.length);
    if (isUuid(id)) return { name: 'admin_request', id };
  }
  return { name: 'not_found' };
};

export const adminRequestHref = (id: string): string => `${ADMIN_REQUEST_PREFIX}${id}`;

export const estimateHref = (service?: ServiceId): string =>
  service ? `${ESTIMATE_PATH}?service=${service}` : ESTIMATE_PATH;
