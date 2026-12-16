/**
 * Calendar-date helpers working on ISO "YYYY-MM-DD" strings so that time zones
 * and daylight-saving shifts never move a chosen day.
 */
import { err, ok, type Result } from './result';

export const BUSINESS_TIME_ZONE = 'America/Chicago';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const toUtcDate = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const fromUtcDate = (date: Date): string => date.toISOString().slice(0, 10);

/** The calendar date it is right now in the given IANA time zone. */
export const isoDateInZone = (now: Date, timeZone: string = BUSINESS_TIME_ZONE): string => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string): string => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
};

export const parseIsoDate = (value: unknown): Result<string, 'date_invalid'> => {
  if (typeof value !== 'string') return err('date_invalid');
  const match = ISO_DATE.exec(value);
  if (!match) return err('date_invalid');
  // Reject impossible dates such as 2026-02-31 by round-tripping.
  return fromUtcDate(toUtcDate(value)) === value ? ok(value) : err('date_invalid');
};

export const addDays = (iso: string, days: number): string => {
  const date = toUtcDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return fromUtcDate(date);
};

/** 0 = Sunday … 6 = Saturday */
export const dayOfWeek = (iso: string): number => toUtcDate(iso).getUTCDay();

export const daysBetween = (fromIso: string, toIso: string): number =>
  Math.round((toUtcDate(toIso).getTime() - toUtcDate(fromIso).getTime()) / 86_400_000);

/** The next `count` work days (Monday–Saturday) after `todayIso`. */
export const nextWorkDays = (todayIso: string, count: number): readonly string[] => {
  const days: string[] = [];
  for (let offset = 1; days.length < count && offset <= count * 2 + 7; offset += 1) {
    const candidate = addDays(todayIso, offset);
    if (dayOfWeek(candidate) !== 0) days.push(candidate);
  }
  return days;
};

/** Days we accept from clients: tomorrow up to `maxDaysAhead`, with one day of slack for clock/zone skew. */
export const isWithinBookingWindow = (iso: string, todayIso: string, maxDaysAhead: number): boolean => {
  const distance = daysBetween(todayIso, iso);
  return distance >= 0 && distance <= maxDaysAhead + 1;
};

export const formatDay = (
  iso: string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(toUtcDate(iso));
