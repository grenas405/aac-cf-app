import { isServiceId, type ServiceId } from '../../shared/services';

export type AppRoute =
  | { readonly name: 'home' }
  | { readonly name: 'estimate'; readonly service: ServiceId | null }
  | { readonly name: 'not_found' };

export const ESTIMATE_PATH = '/estimate';

/** Pure: URL → screen. */
export const parseRoute = (pathname: string, search: string): AppRoute => {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (path === '/' || path === '') return { name: 'home' };
  if (path === ESTIMATE_PATH) {
    const service = new URLSearchParams(search).get('service');
    return { name: 'estimate', service: isServiceId(service) ? service : null };
  }
  return { name: 'not_found' };
};

export const estimateHref = (service?: ServiceId): string =>
  service ? `${ESTIMATE_PATH}?service=${service}` : ESTIMATE_PATH;
