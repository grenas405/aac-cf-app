import { describe, expect, it } from 'vitest';
import type { Appointment } from '../../src/shared/appointment';
import { err, ok } from '../../src/shared/result';
import {
  handleCreateAppointment,
  MAX_BODY_BYTES,
  type AppointmentDeps,
} from '../../src/worker/appointments/handler';
import { appointmentRow, insertAppointment } from '../../src/worker/appointments/db';
import { buildRawEmail, headerSafe } from '../../src/worker/mime';
import { matchRoute } from '../../src/worker/router';
import { captchaCheck, verifyTurnstile } from '../../src/worker/turnstile';

const good = {
  services: ['paint'],
  date: '2026-12-18',
  timeSlot: 'any',
  city: 'okc',
  zip: '73102',
  street: '',
  name: 'María López',
  phone: '4055550123',
  contactMethod: 'call',
  language: 'es',
  notes: '',
  turnstileToken: 'token',
};

const makeDeps = (overrides: Partial<AppointmentDeps> = {}) => {
  const calls: string[] = [];
  const deps: AppointmentDeps = {
    maxDaysAhead: 14,
    now: () => new Date('2026-12-16T18:00:00Z'),
    newId: () => 'id-1',
    clientIp: () => '203.0.113.7',
    isRateLimited: async () => false,
    verifyCaptcha: async () => ok(true),
    save: async () => (calls.push('save'), ok(undefined)),
    notify: async () => (calls.push('notify'), ok(undefined)),
    markNotified: async () => (calls.push('mark'), ok(undefined)),
    log: () => undefined,
    ...overrides,
  };
  return { deps, calls };
};

const post = (
  body: unknown,
  headers: Record<string, string> = { 'Content-Type': 'application/json' },
): Request =>
  new Request('https://example.test/api/appointments', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

describe('POST /api/appointments', () => {
  it('201 and runs save → notify → mark on success', async () => {
    const { deps, calls } = makeDeps();
    const res = await handleCreateAppointment(post(good), deps);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ id: 'id-1' });
    expect(calls).toEqual(['save', 'notify', 'mark']);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('415 for a non-JSON content type', async () => {
    const res = await handleCreateAppointment(post('x', { 'Content-Type': 'text/plain' }), makeDeps().deps);
    expect(res.status).toBe(415);
    expect(res.headers.get('Content-Type')).toContain('application/problem+json');
  });

  it('413 for an oversized body', async () => {
    const res = await handleCreateAppointment(
      post({ ...good, notes: 'x'.repeat(MAX_BODY_BYTES) }),
      makeDeps().deps,
    );
    expect(res.status).toBe(413);
  });

  it('429 when rate limited', async () => {
    const res = await handleCreateAppointment(post(good), makeDeps({ isRateLimited: async () => true }).deps);
    expect(res.status).toBe(429);
    expect(res.headers.get('Retry-After')).toBe('60');
  });

  it('400 for malformed or non-object JSON', async () => {
    expect((await handleCreateAppointment(post('{nope'), makeDeps().deps)).status).toBe(400);
    expect((await handleCreateAppointment(post('[1,2]'), makeDeps().deps)).status).toBe(400);
  });

  it('fake 201 for the honeypot without saving anything', async () => {
    const { deps, calls } = makeDeps();
    const res = await handleCreateAppointment(post({ ...good, website: 'http://spam.test' }), deps);
    expect(res.status).toBe(201);
    expect(calls).toEqual([]);
  });

  it('403 when Turnstile rejects, 503 when it is unreachable', async () => {
    const rejected = makeDeps({ verifyCaptcha: async () => err('captcha_failed') });
    expect((await handleCreateAppointment(post(good), rejected.deps)).status).toBe(403);
    expect(rejected.calls).toEqual([]);
    const down = makeDeps({ verifyCaptcha: async () => err('captcha_unavailable') });
    expect((await handleCreateAppointment(post(good), down.deps)).status).toBe(503);
  });

  it('422 with field codes for invalid data', async () => {
    const res = await handleCreateAppointment(post({ ...good, phone: '12', services: [] }), makeDeps().deps);
    expect(res.status).toBe(422);
    const data = (await res.json()) as { fields: Record<string, string> };
    expect(data.fields).toEqual({ services: 'required', phone: 'phone_invalid' });
  });

  it('500 with a generic body when saving fails, and does not notify', async () => {
    const { deps, calls } = makeDeps({ save: async () => err('db_error') });
    const res = await handleCreateAppointment(post(good), deps);
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toMatch(/db_error|stack/i);
    expect(calls).toEqual([]);
  });

  it('still 201 (lead kept) when the email fails', async () => {
    const { deps, calls } = makeDeps({ notify: async () => err('mail_error') });
    const res = await handleCreateAppointment(post(good), deps);
    expect(res.status).toBe(201);
    expect(calls).toEqual(['save']);
  });

  it('never logs personal data', async () => {
    const logged: string[] = [];
    const { deps } = makeDeps({ log: (event, context) => logged.push(JSON.stringify({ event, context })) });
    await handleCreateAppointment(post(good), deps);
    expect(logged.join(' ')).not.toMatch(/María|4055550123|73102/);
  });
});

describe('router', () => {
  it('matches routes and reports wrong methods', () => {
    expect(matchRoute('POST', '/api/appointments')).toEqual({ kind: 'create_appointment' });
    expect(matchRoute('POST', '/api/appointments/')).toEqual({ kind: 'create_appointment' });
    expect(matchRoute('GET', '/api/config')).toEqual({ kind: 'config' });
    expect(matchRoute('GET', '/api/appointments')).toEqual({ kind: 'method_not_allowed', allow: 'POST' });
    expect(matchRoute('GET', '/api/secret')).toEqual({ kind: 'not_found' });
  });
});

describe('turnstile', () => {
  const fakeFetch = (body: unknown, status = 200) =>
    (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

  it('passes, fails and degrades explicitly', async () => {
    expect(await verifyTurnstile('s', 't', null, fakeFetch({ success: true }))).toEqual(ok(true));
    expect(await verifyTurnstile('s', 't', null, fakeFetch({ success: false }))).toEqual(err('captcha_failed'));
    expect(await verifyTurnstile('s', 't', null, fakeFetch({}, 500))).toEqual(err('captcha_unavailable'));
    expect(await verifyTurnstile('s', '', null, fakeFetch({ success: true }))).toEqual(err('captcha_failed'));
    const throwing = (async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    expect(await verifyTurnstile('s', 't', null, throwing)).toEqual(err('captcha_unavailable'));
  });
});

describe('owner email', () => {
  const appointment: Appointment = {
    services: ['paint', 'tile'],
    date: '2026-12-18',
    timeSlot: 'any',
    city: 'okc',
    zip: '73102',
    street: '',
    name: 'Eve\r\nBcc: victim@example.test',
    phone: '4055550123',
    contactMethod: 'call',
    language: 'es',
    notes: '',
  };

  it('cannot be used for header injection', () => {
    expect(headerSafe('a\r\nBcc: x')).toBe('a Bcc: x');
    const raw = buildRawEmail({ from: 'web@example.test', to: 'owner@example.test' }, 'id', appointment, new Date(0));
    const headerLines = (raw.split('\r\n\r\n')[0] ?? '').split('\r\n');
    expect(headerLines.some((line) => /^bcc:/i.test(line))).toBe(false);
    expect(headerLines).toContain('Message-ID: <id@example.test>');
  });

  it('encodes accented subjects as UTF-8', () => {
    const raw = buildRawEmail(
      { from: 'web@example.test', to: 'owner@example.test' },
      'id',
      { ...appointment, name: 'José Peña' },
      new Date(0),
    );
    expect(raw).toMatch(/^Subject: =\?UTF-8\?B\?/m);
  });
});

describe('Turnstile on/off switch', () => {
  const never: typeof fetch = async () => {
    throw new Error('should not call Cloudflare');
  };
  const passing: typeof fetch = async () => new Response(JSON.stringify({ success: true }));

  it('skips the check when no site key is configured', async () => {
    expect(await captchaCheck(undefined, undefined, never)('', null)).toEqual(ok(true));
    expect(await captchaCheck('', 'secret', never)('', null)).toEqual(ok(true));
  });

  it('checks every request when a site key is set, and fails closed without a token', async () => {
    expect(await captchaCheck('site', 'secret', passing)('token', null)).toEqual(ok(true));
    expect(await captchaCheck('site', undefined, passing)('', null)).toEqual(err('captcha_failed'));
  });
});

describe('appointmentRow', () => {
  it('binds the policy version last, after the 13 request values', () => {
    const appointment: Appointment = {
      services: ['paint', 'tile'],
      date: '2026-12-18',
      timeSlot: 'any',
      city: 'okc',
      zip: '73102',
      street: '',
      name: 'María López',
      phone: '4055550123',
      contactMethod: 'call',
      language: 'es',
      notes: '',
    };
    const values = appointmentRow('id-1', appointment, '2026-12-16T18:00:00.000Z', '2026-12-18');
    expect(values).toHaveLength(14);
    expect(values[2]).toBe('paint,tile');
    expect(values[13]).toBe('2026-12-18');
  });
});

describe('insertAppointment', () => {
  const appointment: Appointment = {
    services: ['paint'],
    date: '2026-12-18',
    timeSlot: 'any',
    city: 'okc',
    zip: '73102',
    street: '',
    name: 'María López',
    phone: '4055550123',
    contactMethod: 'call',
    language: 'es',
    notes: '',
  };

  /** A stand-in for D1: each run() takes the next outcome (an Error to throw, or nothing). */
  const fakeDb = (outcomes: Array<Error | null>) => {
    const runs: Array<{ sql: string; values: unknown[] }> = [];
    const db = {
      prepare: (sql: string) => ({
        bind: (...values: unknown[]) => ({
          run: async () => {
            runs.push({ sql, values });
            const outcome = outcomes.shift();
            if (outcome) throw outcome;
            return { success: true };
          },
        }),
      }),
    } as unknown as D1Database;
    return { db, runs };
  };
  const missingColumn = new Error('D1_ERROR: table appointments has no column named policy_version: SQLITE_ERROR');

  it('stores the policy version', async () => {
    const { db, runs } = fakeDb([null]);
    expect(await insertAppointment(db, 'id-1', appointment, '2026-12-16T18:00:00.000Z', '2026-12-18')).toEqual(ok('saved'));
    expect(runs).toHaveLength(1);
    expect(runs[0]?.sql).toContain('policy_version');
    expect(runs[0]?.values.at(-1)).toBe('2026-12-18');
  });

  it('still saves the request when migration 0003 has not run, without the version', async () => {
    const { db, runs } = fakeDb([missingColumn, null]);
    expect(await insertAppointment(db, 'id-1', appointment, '2026-12-16T18:00:00.000Z', '2026-12-18')).toEqual(ok('saved_without_version'));
    expect(runs).toHaveLength(2);
    expect(runs[1]?.sql).not.toContain('policy_version');
    expect(runs[1]?.values).toHaveLength(13);
    expect(runs[1]?.values[0]).toBe('id-1');
  });

  it('does not retry other errors, and reports a failed retry', async () => {
    const other = fakeDb([new Error('D1_ERROR: database is locked')]);
    expect(await insertAppointment(other.db, 'id-1', appointment, 'now', '2026-12-18')).toEqual(err('db_error'));
    expect(other.runs).toHaveLength(1);
    const retryFails = fakeDb([missingColumn, new Error('D1_ERROR: network')]);
    expect(await insertAppointment(retryFails.db, 'id-1', appointment, 'now', '2026-12-18')).toEqual(err('db_error'));
  });
});
