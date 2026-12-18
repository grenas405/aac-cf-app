import { describe, expect, it } from 'vitest';
import {
  parseAdminAppointment,
  parseAdminPage,
  rowToAdminAppointment,
  validateAdminUpdate,
  type AdminAppointment,
} from '../../src/shared/admin';
import { getDictionary } from '../../src/shared/i18n';
import { classifyAdminError, pageUrl } from '../../src/client/admin/api';
import { mapHref, placeLabel, serviceNames, visitLabel } from '../../src/client/admin/format';
import { adminRequestHref, parseRoute } from '../../src/client/routing/routes';

const ID = '3b241101-e2bb-4255-8caf-4136c566a962';

const row = {
  id: ID,
  created_at: '2026-12-15T15:00:00.000Z',
  services: 'paint,tile,bogus',
  visit_date: '2026-12-18',
  time_slot: 'morning',
  city: 'moore',
  zip: '73160',
  street: '12 Elm St',
  name: 'María López',
  phone: '4055550123',
  contact_method: 'text',
  language: 'es',
  notes: '',
  notified: 0,
  status: 'scheduled',
  admin_notes: 'Gate code 1234',
  updated_at: null,
  policy_version: '2026-12-18',
};

describe('admin shared rules', () => {
  it('maps a D1 row, dropping unknown values', () => {
    const a = rowToAdminAppointment(row);
    expect(a.services).toEqual(['paint', 'tile']);
    expect(a).toMatchObject({ status: 'scheduled', notified: false, adminNotes: 'Gate code 1234', updatedAt: null });
    expect(rowToAdminAppointment({ ...row, status: 'weird', city: 'paris', time_slot: 'midnight' })).toMatchObject({
      status: 'new',
      city: 'other',
      timeSlot: 'any',
    });
  });

  it('reads the policy version, and treats older requests (empty) or junk as unknown', () => {
    expect(rowToAdminAppointment(row).policyVersion).toBe('2026-12-18');
    expect(rowToAdminAppointment({ ...row, policy_version: '' }).policyVersion).toBeNull();
    expect(rowToAdminAppointment({ ...row, policy_version: undefined }).policyVersion).toBeNull();
    expect(rowToAdminAppointment({ ...row, policy_version: '<b>x</b>' }).policyVersion).toBeNull();
  });

  it('round-trips through JSON and rejects bad shapes', () => {
    const a = rowToAdminAppointment(row);
    expect(parseAdminAppointment(JSON.parse(JSON.stringify(a)))).toEqual(a);
    expect(parseAdminAppointment({ ...a, id: 'nope' })).toBeNull();
    expect(parseAdminAppointment(null)).toBeNull();
    expect(parseAdminPage({ items: [a], counts: { new: 2, done: -1 }, unsent: 1, next: null })).toMatchObject({
      counts: { new: 2, done: 0 },
      unsent: 1,
      next: null,
    });
    expect(parseAdminPage({ items: [{ id: 'x' }] })).toBeNull();
  });

  it('validates updates with allowlists', () => {
    expect(validateAdminUpdate({ status: 'done' })).toEqual({ ok: true, value: { status: 'done' } });
    expect(validateAdminUpdate({ adminNotes: '  hi \r\n there ' })).toEqual({ ok: true, value: { adminNotes: 'hi \n there' } });
    expect(validateAdminUpdate({ adminNotes: '' })).toEqual({ ok: true, value: { adminNotes: '' } });
    expect(validateAdminUpdate({})).toEqual({ ok: false, error: 'empty' });
    expect(validateAdminUpdate({ status: 'DONE' })).toEqual({ ok: false, error: 'status_invalid' });
    expect(validateAdminUpdate({ adminNotes: 'x'.repeat(2001) })).toEqual({ ok: false, error: 'notes_too_long' });
  });
});

describe('admin client helpers', () => {
  it('routes /admin and request pages', () => {
    expect(parseRoute('/admin', '')).toEqual({ name: 'admin' });
    expect(parseRoute('/admin/', '')).toEqual({ name: 'admin' });
    expect(parseRoute(adminRequestHref(ID), '')).toEqual({ name: 'admin_request', id: ID });
    expect(parseRoute('/admin/requests/123', '')).toEqual({ name: 'not_found', language: 'en' });
  });

  it('classifies API errors', () => {
    expect(classifyAdminError(401, null)).toBe('unauthorized');
    expect(classifyAdminError(503, { code: 'not_configured' })).toBe('not_configured');
    expect(classifyAdminError(503, { code: 'unavailable' })).toBe('server');
    expect(classifyAdminError(429, null)).toBe('rate_limited');
    expect(classifyAdminError(502, null)).toBe('mail_failed');
  });

  it('builds page URLs', () => {
    expect(pageUrl('new', null)).toBe('/api/admin/appointments?status=new');
    expect(pageUrl('all', { before: '2026-12-15T15:00:00.000Z', beforeId: ID })).toContain(`beforeId=${ID}`);
  });

  it('formats a request in both languages', () => {
    const a: AdminAppointment = rowToAdminAppointment(row);
    const en = getDictionary('en');
    const es = getDictionary('es');
    expect(serviceNames(en, a)).toBe('Paint, Tile');
    expect(placeLabel(en, a)).toBe('12 Elm St, Moore 73160');
    expect(visitLabel(en, 'en-US', a)).toBe('Friday, December 18 · Morning');
    expect(visitLabel(es, 'es-MX', a)).toMatch(/^viernes/);
    expect(mapHref(en, a)).toBe('https://www.google.com/maps/search/?api=1&query=12%20Elm%20St%2C%20Moore%2073160%2C%20OK');
  });
});
