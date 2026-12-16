/** Pure display helpers for the owner dashboard. */
import type { AdminAppointment } from '../../shared/admin';
import { CITY_NAMES } from '../../shared/cities';
import { BUSINESS_TIME_ZONE, formatDay } from '../../shared/dates';
import type { Dictionary } from '../../shared/i18n';

export const serviceNames = (t: Dictionary, a: AdminAppointment): string =>
  a.services.map((id) => t.services.items[id].title).join(', ');

export const cityName = (t: Dictionary, a: AdminAppointment): string =>
  a.city === 'other' ? t.wizard.steps.where.other : CITY_NAMES[a.city];

export const placeLabel = (t: Dictionary, a: AdminAppointment): string =>
  `${a.street ? `${a.street}, ` : ''}${cityName(t, a)} ${a.zip}`;

/** "Friday, December 18 · Morning". The weekday is always spelled out, as in the wizard. */
export const visitLabel = (t: Dictionary, locale: string, a: AdminAppointment): string => {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(a.visitDate)
    ? formatDay(a.visitDate, locale, { weekday: 'long', month: 'long', day: 'numeric' })
    : a.visitDate;
  return `${day} · ${t.wizard.steps.when[a.timeSlot]}`;
};

/** When the request arrived, in Oklahoma time. */
export const receivedLabel = (locale: string, iso: string): string => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : new Intl.DateTimeFormat(locale, {
        timeZone: BUSINESS_TIME_ZONE,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(date);
};

export const mapHref = (t: Dictionary, a: AdminAppointment): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${placeLabel(t, a)}, OK`)}`;
