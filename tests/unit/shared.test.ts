import { describe, expect, it } from 'vitest';
import { validateAppointment, type ValidationContext } from '../../src/shared/appointment';
import { addDays, isoDateInZone, isWithinBookingWindow, nextWorkDays, parseIsoDate } from '../../src/shared/dates';
import { formatPhoneAsTyped, normalizeUsPhone } from '../../src/shared/phone';
import { getDictionary, interpolate, pickLanguage } from '../../src/shared/i18n';
import { SERVICE_IDS } from '../../src/shared/services';

const ctx: ValidationContext = { todayIso: '2026-12-16', maxDaysAhead: 14 };
const good = {
  services: ['tile', 'concrete'],
  date: '2026-12-18',
  timeSlot: 'morning',
  city: 'edmond',
  zip: '73013',
  street: '',
  name: 'Juan Pérez',
  phone: '(405) 555-0123',
  contactMethod: 'whatsapp',
  language: 'es',
  notes: '',
};

describe('phone', () => {
  it('normalizes common formats', () => {
    for (const input of ['(405) 555-0123', '405.555.0123', '+1 405 555 0123', '14055550123']) {
      expect(normalizeUsPhone(input)).toEqual({ ok: true, value: '4055550123' });
    }
  });
  it('rejects bad numbers', () => {
    for (const input of ['', '555', '(105) 555-0123', '405-155-0123', '123456789012']) {
      expect(normalizeUsPhone(input).ok).toBe(false);
    }
  });
  it('formats while typing', () => {
    expect(formatPhoneAsTyped('4')).toBe('(4');
    expect(formatPhoneAsTyped('40555')).toBe('(405) 55');
    expect(formatPhoneAsTyped('40555501239999')).toBe('(405) 555-0123');
  });
});

describe('dates', () => {
  it('rejects impossible dates', () => {
    expect(parseIsoDate('2026-02-31').ok).toBe(false);
    expect(parseIsoDate('nope').ok).toBe(false);
    expect(parseIsoDate('2026-12-16').ok).toBe(true);
  });
  it('skips Sundays', () => {
    const days = nextWorkDays('2026-12-18', 4); // Fri → Sat, Mon, Tue, Wed
    expect(days).toEqual(['2026-12-19', '2026-12-21', '2026-12-22', '2026-12-23']);
  });
  it('checks the booking window', () => {
    expect(isWithinBookingWindow('2026-12-17', '2026-12-16', 14)).toBe(true);
    expect(isWithinBookingWindow('2026-12-15', '2026-12-16', 14)).toBe(false);
    expect(isWithinBookingWindow(addDays('2026-12-16', 40), '2026-12-16', 14)).toBe(false);
  });
  it('reads the date in the business time zone', () => {
    expect(isoDateInZone(new Date('2026-12-17T03:30:00Z'))).toBe('2026-12-16');
  });
});

describe('validateAppointment', () => {
  it('accepts a good request and normalizes it', () => {
    const result = validateAppointment(good, ctx);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.phone).toBe('4055550123');
      expect(result.value.services).toEqual(['concrete', 'tile']);
    }
  });
  it('reports every bad field at once', () => {
    const result = validateAppointment(
      { ...good, services: [], phone: '12', zip: 'abc', date: '2030-01-01', city: 'gotham', name: '  ' },
      ctx,
    );
    expect(result).toEqual({
      ok: false,
      error: {
        services: 'required',
        phone: 'phone_invalid',
        zip: 'zip_invalid',
        date: 'date_out_of_range',
        city: 'choice_invalid',
        name: 'required',
      },
    });
  });
  it('rejects non-object input and unknown services', () => {
    expect(validateAppointment(null, ctx).ok).toBe(false);
    expect(validateAppointment('x', ctx).ok).toBe(false);
    expect(validateAppointment({ ...good, services: ['roofing'] }, ctx).ok).toBe(false);
  });
  it('strips control characters and enforces length limits', () => {
    const cleaned = validateAppointment({ ...good, name: 'Ana\u0000\r\nLópez' }, ctx);
    expect(cleaned.ok && cleaned.value.name).toBe('Ana López');
    const long = validateAppointment({ ...good, notes: 'x'.repeat(1001) }, ctx);
    expect(long.ok).toBe(false);
  });
});

describe('i18n', () => {
  const flatKeys = (value: unknown, prefix = ''): string[] =>
    typeof value === 'object' && value !== null
      ? Object.entries(value).flatMap(([k, v]) => flatKeys(v, `${prefix}${prefix ? '.' : ''}${k}`))
      : [prefix];

  it('has identical keys in English and Spanish', () => {
    expect(flatKeys(getDictionary('es')).sort()).toEqual(flatKeys(getDictionary('en')).sort());
  });
  it('has no empty strings', () => {
    const empties = (lang: 'en' | 'es'): string[] => {
      const walk = (v: unknown, path: string): string[] =>
        typeof v === 'string' ? (v.trim() === '' ? [path] : []) : Object.entries(v as object).flatMap(([k, x]) => walk(x, `${path}.${k}`));
      return walk(getDictionary(lang), lang);
    };
    expect([...empties('en'), ...empties('es')]).toEqual([]);
  });
  it('describes all seven services in both languages', () => {
    for (const lang of ['en', 'es'] as const) {
      expect(Object.keys(getDictionary(lang).services.items).sort()).toEqual([...SERVICE_IDS].sort());
    }
  });
  it('interpolates and picks languages', () => {
    expect(interpolate('Paso {current} de {total}', { current: 2, total: 5 })).toBe('Paso 2 de 5');
    expect(interpolate('{missing}', {})).toBe('{missing}');
    expect(pickLanguage(['es-MX', 'en-US'])).toBe('es');
    expect(pickLanguage(['fr-FR'])).toBe('en');
  });
});
