/**
 * /api/admin/* — the owner dashboard API. Every side effect is injected (same pattern as
 * handlers/appointments.ts), so this module is tested without the Workers runtime.
 */
import {
  isStatusFilter,
  isUuid,
  validateAdminUpdate,
  type AdminAppointment,
  type AdminPage,
  type AdminUpdate,
} from '../../shared/admin';
import type { Appointment } from '../../shared/appointment';
import type { Result } from '../../shared/result';
import { BODY_ERROR_STATUS, readJsonObject } from '../body';
import { API_HEADERS, json, problem } from '../http';
import type { AdminRouteKind } from '../router';
import type { ListQuery } from './db';
import {
  clearedSessionCookie,
  isAdminConfigured,
  passwordMatches,
  readCookie,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  sessionCookie,
  signSession,
  verifySession,
} from './session';

export const MAX_ADMIN_BODY_BYTES = 4 * 1024;
/** Extra wait after a wrong password, on top of the rate limit. */
export const WRONG_PASSWORD_DELAY_MS = 1000;

export type AdminDeps = {
  /** The ADMIN_PASSWORD secret; undefined when it has not been set. */
  readonly password: string | undefined;
  readonly now: () => Date;
  readonly clientIp: (request: Request) => string | null;
  readonly isRateLimited: (key: string) => Promise<boolean>;
  readonly sleep: (ms: number) => Promise<void>;
  readonly list: (query: ListQuery) => Promise<Result<AdminPage, 'db_error'>>;
  readonly get: (id: string) => Promise<Result<AdminAppointment | null, 'db_error'>>;
  readonly update: (
    id: string,
    change: AdminUpdate,
    updatedAtIso: string,
  ) => Promise<Result<AdminAppointment | null, 'db_error'>>;
  readonly notify: (id: string, appointment: Appointment) => Promise<Result<void, 'mail_error'>>;
  readonly markNotified: (id: string) => Promise<Result<void, 'db_error'>>;
  /** Event name plus non-personal context only. Never passwords, cookies or customer details. */
  readonly log: (event: string, context?: Readonly<Record<string, string | number>>) => void;
};

export type AdminRoute = { readonly kind: AdminRouteKind; readonly id?: string };

const noContent = (headers: Readonly<Record<string, string>> = {}): Response =>
  new Response(null, { status: 204, headers: { ...API_HEADERS, ...headers } });

/** Second CSRF layer behind SameSite=Strict: writes must come from this site's own pages. */
const isSameOrigin = (request: Request): boolean =>
  request.headers.get('Origin') === new URL(request.url).origin;

const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

const parseListQuery = (request: Request): ListQuery | null => {
  const params = new URL(request.url).searchParams;
  const status = params.get('status') ?? 'all';
  if (!isStatusFilter(status)) return null;
  const before = params.get('before');
  const beforeId = params.get('beforeId');
  if (before === null && beforeId === null) return { status: status === 'all' ? null : status, cursor: null };
  if (before === null || !ISO_TIMESTAMP.test(before) || !isUuid(beforeId)) return null;
  return { status: status === 'all' ? null : status, cursor: { before, beforeId } };
};

export const toAppointment = (a: AdminAppointment): Appointment => ({
  services: a.services,
  date: a.visitDate,
  timeSlot: a.timeSlot,
  city: a.city,
  zip: a.zip,
  street: a.street,
  name: a.name,
  phone: a.phone,
  contactMethod: a.contactMethod,
  language: a.language,
  notes: a.notes,
});

const login = async (request: Request, password: string, deps: AdminDeps): Promise<Response> => {
  if (!isSameOrigin(request)) return problem(403, 'forbidden');
  if (await deps.isRateLimited(`admin:${deps.clientIp(request) ?? 'unknown'}`)) {
    deps.log('admin_login_rate_limited');
    return problem(429, 'rate_limited', { headers: { 'Retry-After': '60' } });
  }
  const body = await readJsonObject(request, MAX_ADMIN_BODY_BYTES);
  if (!body.ok) return problem(BODY_ERROR_STATUS[body.error], body.error);
  const attempt = body.value['password'];
  if (typeof attempt !== 'string' || !(await passwordMatches(password, attempt))) {
    await deps.sleep(WRONG_PASSWORD_DELAY_MS);
    deps.log('admin_login_failed');
    return problem(401, 'unauthorized');
  }
  const token = await signSession(password, deps.now().getTime() + SESSION_TTL_MS);
  deps.log('admin_login_ok');
  return noContent({ 'Set-Cookie': sessionCookie(token) });
};

const withSession = async (request: Request, route: AdminRoute, password: string, deps: AdminDeps): Promise<Response> => {
  const token = readCookie(request.headers.get('Cookie'), SESSION_COOKIE);
  const expiresAt = await verifySession(password, token, deps.now().getTime());
  if (expiresAt === null) return problem(401, 'unauthorized');

  const isWrite = route.kind === 'admin_update' || route.kind === 'admin_notify';
  if (isWrite && !isSameOrigin(request)) return problem(403, 'forbidden');
  const id = route.id ?? '';

  switch (route.kind) {
    case 'admin_session':
      return json(200, { expiresAt: new Date(expiresAt).toISOString() });

    case 'admin_list': {
      const query = parseListQuery(request);
      if (!query) return problem(422, 'validation_failed');
      const page = await deps.list(query);
      if (!page.ok) {
        deps.log('admin_list_failed');
        return problem(500, 'server_error');
      }
      return json(200, page.value);
    }

    case 'admin_get': {
      const found = await deps.get(id);
      if (!found.ok) return problem(500, 'server_error');
      return found.value ? json(200, { appointment: found.value }) : problem(404, 'not_found');
    }

    case 'admin_update': {
      const body = await readJsonObject(request, MAX_ADMIN_BODY_BYTES);
      if (!body.ok) return problem(BODY_ERROR_STATUS[body.error], body.error);
      const change = validateAdminUpdate(body.value);
      if (!change.ok) return problem(422, 'validation_failed');
      const updated = await deps.update(id, change.value, deps.now().toISOString());
      if (!updated.ok) {
        deps.log('admin_update_failed', { id });
        return problem(500, 'server_error');
      }
      if (!updated.value) return problem(404, 'not_found');
      deps.log('admin_updated', { id, status: updated.value.status });
      return json(200, { appointment: updated.value });
    }

    case 'admin_notify': {
      const found = await deps.get(id);
      if (!found.ok) return problem(500, 'server_error');
      if (!found.value) return problem(404, 'not_found');
      const sent = await deps.notify(id, toAppointment(found.value));
      if (!sent.ok) {
        deps.log('admin_notify_failed', { id });
        return problem(502, 'mail_failed');
      }
      const marked = await deps.markNotified(id);
      if (!marked.ok) deps.log('mark_notified_failed', { id });
      deps.log('admin_notified', { id });
      return json(200, { appointment: { ...found.value, notified: true } });
    }

    case 'admin_login':
    case 'admin_logout':
      return problem(404, 'not_found'); // handled before the session check
  }
};

export const handleAdmin = async (request: Request, route: AdminRoute, deps: AdminDeps): Promise<Response> => {
  // Fail closed: with no real password set, the dashboard does not work at all.
  if (!isAdminConfigured(deps.password)) {
    deps.log('admin_disabled');
    return problem(503, 'not_configured');
  }
  if (route.kind === 'admin_login') return login(request, deps.password, deps);
  if (route.kind === 'admin_logout') {
    if (!isSameOrigin(request)) return problem(403, 'forbidden');
    return noContent({ 'Set-Cookie': clearedSessionCookie() });
  }
  return withSession(request, route, deps.password, deps);
};
