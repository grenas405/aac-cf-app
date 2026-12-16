import { business } from '../shared/business';
import { insertAppointment, markNotified } from './db';
import type { Env } from './env';
import { handleCreateAppointment, type AppointmentDeps } from './handlers/appointments';
import { json, problem } from './http';
import { sendOwnerEmail } from './mailer';
import { matchRoute } from './router';
import { verifyTurnstile } from './turnstile';

const log = (event: string, context: Readonly<Record<string, string | number>> = {}): void =>
  console.log(JSON.stringify({ event, ...context }));

/** The one place real side effects are wired to the pure handler. */
const appointmentDeps = (env: Env): AppointmentDeps => ({
  maxDaysAhead: business.bookingDaysAhead,
  now: () => new Date(),
  newId: () => crypto.randomUUID(),
  clientIp: (request) => request.headers.get('CF-Connecting-IP'),
  isRateLimited: async (key) => {
    try {
      const { success } = await env.LIMITER.limit({ key });
      return !success;
    } catch {
      log('rate_limiter_unavailable');
      return false; // fail open: a limiter outage must not turn away real customers
    }
  },
  verifyCaptcha: (token, ip) => verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, ip),
  save: (id, appointment, createdAtIso) => insertAppointment(env.DB, id, appointment, createdAtIso),
  notify: (id, appointment) =>
    sendOwnerEmail(env.MAIL, { from: env.MAIL_FROM, to: env.MAIL_TO }, id, appointment, new Date()),
  markNotified: (id) => markNotified(env.DB, id),
  log,
});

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
      case 'config':
        return json(
          200,
          { turnstileSiteKey: env.TURNSTILE_SITE_KEY },
          { 'Cache-Control': 'public, max-age=300' },
        );
      case 'method_not_allowed':
        return problem(405, 'method_not_allowed', { headers: { Allow: route.allow } });
      case 'not_found':
        // Only /api/* reaches the Worker; everything else is served from static assets.
        return problem(404, 'not_found');
    }
  },
} satisfies ExportedHandler<Env>;
