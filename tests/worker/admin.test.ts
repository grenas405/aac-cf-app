import { describe, expect, it } from 'vitest';
import type { AdminAppointment, AdminPage } from '../../src/shared/admin';
import { emptyCounts } from '../../src/shared/admin';
import { err, ok } from '../../src/shared/result';
import { handleAdmin, type AdminDeps, type AdminRoute } from '../../src/worker/admin/handlers';
import {
  passwordMatches,
  readCookie,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  sessionCookie,
  signSession,
  verifySession,
} from '../../src/worker/admin/session';
import { matchRoute } from '../../src/worker/router';

const PASSWORD = 'correct-horse-battery-staple';
const NOW = new Date('2026-12-16T18:00:00Z');
const ORIGIN = 'https://example.test';
const ID = '3b241101-e2bb-4255-8caf-4136c566a962';

const sample: AdminAppointment = {
  id: ID,
  createdAt: '2026-12-15T15:00:00.000Z',
  services: ['paint', 'tile'],
  visitDate: '2026-12-18',
  timeSlot: 'morning',
  city: 'moore',
  zip: '73160',
  street: '',
  name: 'María López',
  phone: '4055550123',
  contactMethod: 'whatsapp',
  language: 'es',
  notes: '',
  notified: false,
  status: 'new',
  adminNotes: '',
  updatedAt: null,
  policyVersion: '2026-12-18',
};

const page: AdminPage = { items: [sample], counts: { ...emptyCounts(), new: 1 }, unsent: 1, next: null };

const makeDeps = (overrides: Partial<AdminDeps> = {}) => {
  const calls: string[] = [];
  const deps: AdminDeps = {
    password: PASSWORD,
    now: () => NOW,
    clientIp: () => '203.0.113.7',
    isRateLimited: async () => false,
    sleep: async (ms) => void calls.push(`sleep:${ms}`),
    list: async (query) => (calls.push(`list:${query.status ?? 'all'}`), ok(page)),
    get: async (id) => ok(id === ID ? sample : null),
    update: async (id, change) => (calls.push('update'), ok(id === ID ? { ...sample, ...change } : null)),
    notify: async () => (calls.push('notify'), ok(undefined)),
    markNotified: async () => (calls.push('mark'), ok(undefined)),
    log: (event) => void calls.push(`log:${event}`),
    ...overrides,
  };
  return { deps, calls };
};

const route = (method: string, path: string): AdminRoute => {
  const match = matchRoute(method, new URL(path, ORIGIN).pathname);
  if (!match.kind.startsWith('admin_')) throw new Error(`not an admin route: ${method} ${path}`);
  return match as AdminRoute;
};

const validCookie = async (): Promise<string> =>
  `${SESSION_COOKIE}=${await signSession(PASSWORD, NOW.getTime() + 60_000)}`;

const call = async (
  method: string,
  path: string,
  options: { body?: unknown; cookie?: string; origin?: string | null; deps?: AdminDeps } = {},
) => {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.cookie) headers['Cookie'] = options.cookie;
  if (options.origin !== null) headers['Origin'] = options.origin ?? ORIGIN;
  const request = new Request(`${ORIGIN}${path}`, {
    method,
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });
  return handleAdmin(request, route(method, path), options.deps ?? makeDeps().deps);
};

describe('admin session tokens', () => {
  it('accepts its own token until it expires', async () => {
    const token = await signSession(PASSWORD, NOW.getTime() + 1000);
    expect(await verifySession(PASSWORD, token, NOW.getTime())).toBe(NOW.getTime() + 1000);
    expect(await verifySession(PASSWORD, token, NOW.getTime() + 1000)).toBeNull();
  });

  it('rejects a token signed with another password (password change logs everyone out)', async () => {
    const token = await signSession('another-password-entirely', NOW.getTime() + 1000);
    expect(await verifySession(PASSWORD, token, NOW.getTime())).toBeNull();
  });

  it('rejects tampered, malformed and overlong-lived tokens', async () => {
    const token = await signSession(PASSWORD, NOW.getTime() + 1000);
    const [, signature] = token.split('.');
    expect(await verifySession(PASSWORD, `${NOW.getTime() + 5000}.${signature}`, NOW.getTime())).toBeNull();
    for (const bad of [null, '', 'abc', '1.2.3', `${NOW.getTime() + 1000}.`, `${NOW.getTime() + 1000}.***`]) {
      expect(await verifySession(PASSWORD, bad, NOW.getTime())).toBeNull();
    }
    const tooLong = await signSession(PASSWORD, NOW.getTime() + SESSION_TTL_MS + 60_000);
    expect(await verifySession(PASSWORD, tooLong, NOW.getTime())).toBeNull();
  });

  it('compares passwords exactly', async () => {
    expect(await passwordMatches(PASSWORD, PASSWORD)).toBe(true);
    expect(await passwordMatches(PASSWORD, `${PASSWORD} `)).toBe(false);
    expect(await passwordMatches(PASSWORD, '')).toBe(false);
  });

  it('reads one cookie and sets a locked-down one', () => {
    expect(readCookie(`a=1; ${SESSION_COOKIE}=tok.en; b=2`, SESSION_COOKIE)).toBe('tok.en');
    expect(readCookie('a=1', SESSION_COOKIE)).toBeNull();
    expect(readCookie(null, SESSION_COOKIE)).toBeNull();
    const cookie = sessionCookie('x.y');
    for (const part of ['__Host-', 'HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) expect(cookie).toContain(part);
    expect(cookie).not.toContain('Domain');
  });
});

describe('admin routes', () => {
  it('matches admin paths and only accepts UUID ids', () => {
    expect(matchRoute('POST', '/api/admin/login')).toEqual({ kind: 'admin_login' });
    expect(matchRoute('GET', `/admin/requests/${ID}`)).toEqual({ kind: 'admin_page' });
    expect(matchRoute('HEAD', '/admin/anything')).toEqual({ kind: 'admin_page' });
    expect(matchRoute('POST', '/admin/requests/x')).toEqual({ kind: 'method_not_allowed', allow: 'GET, HEAD' });
    expect(matchRoute('GET', '/administrator')).toEqual({ kind: 'not_found' });
    expect(matchRoute('GET', '/api/admin/appointments')).toEqual({ kind: 'admin_list' });
    expect(matchRoute('GET', `/api/admin/appointments/${ID}`)).toEqual({ kind: 'admin_get', id: ID });
    expect(matchRoute('PATCH', `/api/admin/appointments/${ID}/`)).toEqual({ kind: 'admin_update', id: ID });
    expect(matchRoute('POST', `/api/admin/appointments/${ID}/notify`)).toEqual({ kind: 'admin_notify', id: ID });
    expect(matchRoute('DELETE', `/api/admin/appointments/${ID}`)).toEqual({ kind: 'method_not_allowed', allow: 'GET, PATCH' });
    expect(matchRoute('GET', '/api/admin/appointments/not-a-uuid')).toEqual({ kind: 'not_found' });
    expect(matchRoute('GET', "/api/admin/appointments/1' OR '1'='1")).toEqual({ kind: 'not_found' });
  });
});

describe('admin API', () => {
  it('stays off (503) when ADMIN_PASSWORD is missing or too short', async () => {
    for (const password of [undefined, '', 'short-password']) {
      const { deps, calls } = makeDeps({ password });
      const res = await call('POST', '/api/admin/login', { body: { password: password ?? '' }, deps });
      expect(res.status).toBe(503);
      expect(await res.json()).toMatchObject({ code: 'not_configured' });
      expect(calls).toContain('log:admin_disabled');
    }
  });

  it('logs in with the right password and sets the session cookie', async () => {
    const res = await call('POST', '/api/admin/login', { body: { password: PASSWORD } });
    expect(res.status).toBe(204);
    const cookie = res.headers.get('Set-Cookie') ?? '';
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie).toContain('HttpOnly');
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('refuses a wrong password after a delay, without a cookie', async () => {
    const { deps, calls } = makeDeps();
    const res = await call('POST', '/api/admin/login', { body: { password: 'guess' }, deps });
    expect(res.status).toBe(401);
    expect(res.headers.get('Set-Cookie')).toBeNull();
    expect(calls).toContain('sleep:1000');
    expect(calls).toContain('log:admin_login_failed');
  });

  it('rate-limits login attempts per IP', async () => {
    let key = '';
    const { deps } = makeDeps({ isRateLimited: async (k) => ((key = k), true) });
    const res = await call('POST', '/api/admin/login', { body: { password: PASSWORD }, deps });
    expect(res.status).toBe(429);
    expect(key).toBe('admin:203.0.113.7');
  });

  it('refuses login and writes from another origin (CSRF)', async () => {
    const cookie = await validCookie();
    expect((await call('POST', '/api/admin/login', { body: { password: PASSWORD }, origin: 'https://evil.test' })).status).toBe(403);
    expect((await call('POST', '/api/admin/login', { body: { password: PASSWORD }, origin: null })).status).toBe(403);
    expect((await call('PATCH', `/api/admin/appointments/${ID}`, { body: { status: 'done' }, cookie, origin: 'https://evil.test' })).status).toBe(403);
    expect((await call('POST', `/api/admin/appointments/${ID}/notify`, { cookie, origin: null })).status).toBe(403);
  });

  it('requires a session for everything else', async () => {
    const forged = `${SESSION_COOKIE}=${await signSession('not-the-password-at-all', NOW.getTime() + 60_000)}`;
    for (const cookie of [undefined, forged]) {
      const options = cookie ? { cookie } : {};
      expect((await call('GET', '/api/admin/session', options)).status).toBe(401);
      expect((await call('GET', '/api/admin/appointments', options)).status).toBe(401);
      expect((await call('GET', `/api/admin/appointments/${ID}`, options)).status).toBe(401);
      expect((await call('PATCH', `/api/admin/appointments/${ID}`, { ...options, body: { status: 'done' } })).status).toBe(401);
    }
  });

  it('logout clears the cookie', async () => {
    const res = await call('POST', '/api/admin/logout', { body: {} });
    expect(res.status).toBe(204);
    expect(res.headers.get('Set-Cookie')).toContain('Max-Age=0');
  });

  it('lists requests with a status filter and validates the cursor', async () => {
    const cookie = await validCookie();
    const { deps, calls } = makeDeps();
    const res = await call('GET', '/api/admin/appointments?status=new', { cookie, deps });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ unsent: 1, counts: { new: 1 }, items: [{ id: ID }] });
    expect(calls).toContain('list:new');
    await call('GET', '/api/admin/appointments?status=all', { cookie, deps });
    expect(calls).toContain('list:all');
    expect((await call('GET', '/api/admin/appointments?status=bogus', { cookie })).status).toBe(422);
    expect((await call('GET', '/api/admin/appointments?before=yesterday', { cookie })).status).toBe(422);
    const cursor = `before=2026-12-15T15:00:00.000Z&beforeId=${ID}`;
    expect((await call('GET', `/api/admin/appointments?${cursor}`, { cookie })).status).toBe(200);
  });

  it('gets one request, or 404', async () => {
    const cookie = await validCookie();
    expect((await call('GET', `/api/admin/appointments/${ID}`, { cookie })).status).toBe(200);
    const missing = '00000000-0000-4000-8000-000000000000';
    expect((await call('GET', `/api/admin/appointments/${missing}`, { cookie })).status).toBe(404);
  });

  it('updates status and notes, rejecting bad values', async () => {
    const cookie = await validCookie();
    const res = await call('PATCH', `/api/admin/appointments/${ID}`, { cookie, body: { status: 'contacted', adminNotes: ' Called \u0007back ' } });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ appointment: { status: 'contacted', adminNotes: 'Called back' } });
    expect((await call('PATCH', `/api/admin/appointments/${ID}`, { cookie, body: { status: 'paid' } })).status).toBe(422);
    expect((await call('PATCH', `/api/admin/appointments/${ID}`, { cookie, body: {} })).status).toBe(422);
    expect((await call('PATCH', `/api/admin/appointments/${ID}`, { cookie, body: { adminNotes: 'x'.repeat(2001) } })).status).toBe(422);
  });

  it('resends the owner email and marks it sent; a mail failure is a 502', async () => {
    const cookie = await validCookie();
    const { deps, calls } = makeDeps();
    const res = await call('POST', `/api/admin/appointments/${ID}/notify`, { cookie, deps });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ appointment: { notified: true } });
    expect(calls).toEqual(expect.arrayContaining(['notify', 'mark']));

    const failing = makeDeps({ notify: async () => err('mail_error') });
    const bad = await call('POST', `/api/admin/appointments/${ID}/notify`, { cookie, deps: failing.deps });
    expect(bad.status).toBe(502);
    expect(failing.calls).not.toContain('mark');
  });

  it('never logs the password or customer details', async () => {
    const events: string[] = [];
    const { deps } = makeDeps({ log: (event, context) => void events.push(JSON.stringify({ event, ...context })) });
    await call('POST', '/api/admin/login', { body: { password: 'wrong-guess' }, deps });
    await call('POST', '/api/admin/login', { body: { password: PASSWORD }, deps });
    const cookie = await validCookie();
    await call('PATCH', `/api/admin/appointments/${ID}`, { cookie, body: { status: 'done' }, deps });
    const logged = events.join('\n');
    for (const secret of [PASSWORD, 'wrong-guess', sample.name, sample.phone]) expect(logged).not.toContain(secret);
  });
});
