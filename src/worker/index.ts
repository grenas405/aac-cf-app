import type { Appointment } from '../shared/appointment';
import { business } from '../shared/business';
import { LEGAL_VERSION } from '../shared/legal/docs';
import { err, ok, type Result } from '../shared/result';
import { getAppointment, listAppointments, updateAppointment } from './admin/db';
import { handleAdmin, type AdminDeps } from './admin/handlers';
import { insertAppointment, markNotified } from './appointments/db';
import type { Env } from './env';
import { handleCreateAppointment, type AppointmentDeps } from './appointments/handler';
import { json, problem } from './http';
import { sendOwnerEmail } from './mailer';
import { matchRoute } from './router';
import { captchaCheck } from './turnstile';

const log = (event: string, context: Readonly<Record<string, string | number>> = {}): void =>
  console.log(JSON.stringify({ event, ...context }));

/** Fails open: a limiter outage must not turn away real customers (or lock out the owner). */
const limited = async (limiter: RateLimit, key: string): Promise<boolean> => {
  try {
    const { success } = await limiter.limit({ key });
    return !success;
  } catch {
    log('rate_limiter_unavailable');
    return false;
  }
};

/**
 * Email is optional. Until the send_email binding and both addresses are configured, requests are
 * still saved; they stay notified = 0 ("Email not sent") and can be sent later from the dashboard.
 */
const notifyOwner =
  (env: Env) =>
  async (id: string, appointment: Appointment): Promise<Result<void, 'mail_error'>> => {
    if (!env.MAIL || !env.MAIL_FROM || !env.MAIL_TO) {
      log('mail_disabled', { id });
      return err('mail_error');
    }
    return sendOwnerEmail(env.MAIL, { from: env.MAIL_FROM, to: env.MAIL_TO }, id, appointment, new Date());
  };

/** The one place real side effects are wired to the pure handlers. */
const appointmentDeps = (env: Env): AppointmentDeps => ({
  maxDaysAhead: business.bookingDaysAhead,
  now: () => new Date(),
  newId: () => crypto.randomUUID(),
  clientIp: (request) => request.headers.get('CF-Connecting-IP'),
  isRateLimited: (key) => limited(env.LIMITER, key),
  verifyCaptcha: captchaCheck(env.TURNSTILE_SITE_KEY, env.TURNSTILE_SECRET_KEY),
  // The consent line on the form points to the terms and privacy policy live now.
  save: async (id, appointment, createdAtIso) => {
    const saved = await insertAppointment(env.DB, id, appointment, createdAtIso, LEGAL_VERSION);
    if (!saved.ok) return saved;
    // Saved, but the database is missing migration 0003: run `npm run db:migrate:remote`.
    if (saved.value === 'saved_without_version') log('policy_version_column_missing', { id });
    return ok(undefined);
  },
  notify: notifyOwner(env),
  markNotified: (id) => markNotified(env.DB, id),
  log,
});

const adminDeps = (env: Env): AdminDeps => ({
  password: env.ADMIN_PASSWORD,
  now: () => new Date(),
  clientIp: (request) => request.headers.get('CF-Connecting-IP'),
  isRateLimited: (key) => limited(env.ADMIN_LIMITER, key),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  list: (query) => listAppointments(env.DB, query),
  get: (id) => getAppointment(env.DB, id),
  update: (id, change, updatedAtIso) => updateAppointment(env.DB, id, change, updatedAtIso),
  notify: notifyOwner(env),
  markNotified: (id) => markNotified(env.DB, id),
  log,
});

/**
 * /admin/requests/<id> has no file of its own. Serve the dashboard shell (dist/client/admin.html),
 * keeping it out of search engines and out of shared caches.
 */
const adminShell = async (request: Request, env: Env): Promise<Response> => {
  const shell = await env.ASSETS.fetch(new Request(new URL('/admin', request.url), { method: request.method, headers: request.headers }));
  const response = new Response(shell.body, shell);
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Cache-Control', 'no-store');
  return response;
};

export default {
  async fetch(request, env): Promise<Response> {
    const route = matchRoute(request.method, new URL(request.url).pathname);
    switch (route.kind) {
      case 'create_appointment':
        try {
          return await handleCreateAppointment(request, appointmentDeps(env));
        } catch {
          log('unhandled_error');
          return problem(500, 'server_error');
        }
      case 'admin_login':
      case 'admin_logout':
      case 'admin_session':
      case 'admin_list':
      case 'admin_get':
      case 'admin_update':
      case 'admin_notify':
        try {
          return await handleAdmin(request, { kind: route.kind, ...(route.id ? { id: route.id } : {}) }, adminDeps(env));
        } catch {
          log('unhandled_error');
          return problem(500, 'server_error');
        }
      case 'admin_page':
        return adminShell(request, env);
      case 'config':
        return json(
          200,
          // null tells the form Turnstile is switched off.
          { turnstileSiteKey: env.TURNSTILE_SITE_KEY || null },
          { 'Cache-Control': 'public, max-age=300' },
        );
      case 'method_not_allowed':
        return problem(405, 'method_not_allowed', { headers: { Allow: route.allow } });
      case 'not_found':
        // Only /api/* and /admin/* reach the Worker; everything else is served from static assets.
        return problem(404, 'not_found');
    }
  },
} satisfies ExportedHandler<Env>;
