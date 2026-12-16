import { validateAppointment, type Appointment } from '../../shared/appointment';
import { isoDateInZone } from '../../shared/dates';
import { err, ok, type Result } from '../../shared/result';
import { json, problem, type ProblemCode } from '../http';

export const MAX_BODY_BYTES = 8 * 1024;

/** Everything with a side effect is injected, so this module stays pure and testable. */
export type AppointmentDeps = {
  readonly maxDaysAhead: number;
  readonly now: () => Date;
  readonly newId: () => string;
  readonly clientIp: (request: Request) => string | null;
  readonly isRateLimited: (key: string) => Promise<boolean>;
  readonly verifyCaptcha: (
    token: string,
    ip: string | null,
  ) => Promise<Result<true, 'captcha_failed' | 'captcha_unavailable'>>;
  readonly save: (
    id: string,
    appointment: Appointment,
    createdAtIso: string,
  ) => Promise<Result<void, 'db_error'>>;
  readonly notify: (id: string, appointment: Appointment) => Promise<Result<void, 'mail_error'>>;
  readonly markNotified: (id: string) => Promise<Result<void, 'db_error'>>;
  /** Event name plus non-personal context only. Never log names, phones or addresses. */
  readonly log: (event: string, context?: Readonly<Record<string, string | number>>) => void;
};

type BodyError = Extract<ProblemCode, 'unsupported_media_type' | 'payload_too_large' | 'bad_json'>;

const BODY_ERROR_STATUS: Readonly<Record<BodyError, number>> = {
  unsupported_media_type: 415,
  payload_too_large: 413,
  bad_json: 400,
};

const readJsonObject = async (
  request: Request,
): Promise<Result<Readonly<Record<string, unknown>>, BodyError>> => {
  const contentType = (request.headers.get('Content-Type') ?? '').toLowerCase();
  if (!contentType.startsWith('application/json')) return err('unsupported_media_type');

  const declared = Number(request.headers.get('Content-Length') ?? '0');
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return err('payload_too_large');

  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return err('payload_too_large');

  try {
    const data: unknown = JSON.parse(text);
    return typeof data === 'object' && data !== null && !Array.isArray(data)
      ? ok(data as Record<string, unknown>)
      : err('bad_json');
  } catch {
    return err('bad_json');
  }
};

const stringField = (fields: Readonly<Record<string, unknown>>, key: string): string => {
  const value = fields[key];
  return typeof value === 'string' ? value : '';
};

/**
 * POST /api/appointments
 * rate limit → content type/size → JSON → honeypot → Turnstile → validate → save → notify
 */
export const handleCreateAppointment = async (
  request: Request,
  deps: AppointmentDeps,
): Promise<Response> => {
  const ip = deps.clientIp(request);

  if (await deps.isRateLimited(ip ?? 'unknown')) {
    deps.log('rate_limited');
    return problem(429, 'rate_limited', { headers: { 'Retry-After': '60' } });
  }

  const body = await readJsonObject(request);
  if (!body.ok) return problem(BODY_ERROR_STATUS[body.error], body.error);
  const fields = body.value;

  // Honeypot: a hidden field people never fill. Pretend success so bots learn nothing.
  if (stringField(fields, 'website').length > 0) {
    deps.log('honeypot');
    return json(201, { id: deps.newId() });
  }

  const captcha = await deps.verifyCaptcha(stringField(fields, 'turnstileToken'), ip);
  if (!captcha.ok) {
    deps.log('captcha_rejected', { reason: captcha.error });
    return captcha.error === 'captcha_unavailable'
      ? problem(503, 'unavailable', { headers: { 'Retry-After': '30' } })
      : problem(403, 'captcha_failed');
  }

  const now = deps.now();
  const validated = validateAppointment(fields, {
    todayIso: isoDateInZone(now),
    maxDaysAhead: deps.maxDaysAhead,
  });
  if (!validated.ok) return problem(422, 'validation_failed', { fields: validated.error });

  const id = deps.newId();
  const saved = await deps.save(id, validated.value, now.toISOString());
  if (!saved.ok) {
    deps.log('save_failed');
    return problem(500, 'server_error');
  }

  // The lead is safe in the database. A mail failure must not lose it or fail the request;
  // rows with notified = 0 can be followed up from the D1 console.
  const notified = await deps.notify(id, validated.value);
  if (!notified.ok) {
    deps.log('notify_failed', { id });
  } else {
    const marked = await deps.markNotified(id);
    if (!marked.ok) deps.log('mark_notified_failed', { id });
  }

  deps.log('appointment_created', { id });
  return json(201, { id });
};
