/** Pure construction of the owner-notification email. No I/O. */
import type { Appointment } from '../shared/appointment';
import { CITY_NAMES, isCityId } from '../shared/cities';
import { formatNational } from '../shared/phone';

export type MailAddresses = { readonly from: string; readonly to: string };

/** Collapse line breaks so a value can never start a new (injected) header line. */
export const headerSafe = (value: string): string => value.replace(/[\r\n]+/g, ' ').trim();

const utf8Base64 = (text: string): string => {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
};

/** RFC 2047 encoded-word so accented names (José, Peña) survive in the subject. */
const encodeHeaderText = (text: string): string => {
  const safe = headerSafe(text);
  return /^[\x20-\x7E]*$/.test(safe) ? safe : `=?UTF-8?B?${utf8Base64(safe)}?=`;
};

const cityLabel = (city: string): string =>
  isCityId(city) && city !== 'other' ? CITY_NAMES[city] : 'Other city';

const SLOT_LABEL = { morning: 'morning', afternoon: 'afternoon', any: 'any time' } as const;

export const buildBody = (id: string, a: Appointment): string =>
  [
    'New free-estimate request',
    '',
    `Name:      ${a.name}`,
    `Phone:     ${formatNational(a.phone)} (prefers: ${a.contactMethod})`,
    `Language:  ${a.language === 'es' ? 'Spanish — reply in Spanish' : 'English'}`,
    `Services:  ${a.services.join(', ')}`,
    `Visit:     ${a.date}, ${SLOT_LABEL[a.timeSlot]}`,
    `Where:     ${a.street ? `${a.street}, ` : ''}${cityLabel(a.city)} ${a.zip}`,
    `Notes:     ${a.notes || '(none)'}`,
    '',
    `Request ID: ${id}`,
  ].join('\r\n');

export const buildRawEmail = (
  addresses: MailAddresses,
  id: string,
  appointment: Appointment,
  now: Date,
): string => {
  const from = headerSafe(addresses.from);
  const domain = from.split('@')[1] ?? 'localhost';
  const subject = `New estimate request: ${appointment.name} (${appointment.services.join(', ')})`;
  const body = (utf8Base64(buildBody(id, appointment)).match(/.{1,76}/g) ?? []).join('\r\n');
  return [
    `From: All Around Construction <${from}>`,
    `To: ${headerSafe(addresses.to)}`,
    `Subject: ${encodeHeaderText(subject)}`,
    `Date: ${now.toUTCString()}`,
    `Message-ID: <${headerSafe(id)}@${domain}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    body,
    '',
  ].join('\r\n');
};
