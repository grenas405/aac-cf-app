import { CITY_IDS, type CityId } from './cities';
import { isWithinBookingWindow, parseIsoDate } from './dates';
import { normalizeUsPhone } from './phone';
import { err, ok, type Result } from './result';
import { isServiceId, SERVICE_IDS, type ServiceId } from './services';

export const TIME_SLOTS = ['morning', 'afternoon', 'any'] as const;
export type TimeSlot = (typeof TIME_SLOTS)[number];

export const CONTACT_METHODS = ['call', 'text', 'whatsapp'] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const LANGUAGES = ['en', 'es'] as const;
export type Language = (typeof LANGUAGES)[number];

export type Appointment = {
  readonly services: readonly ServiceId[];
  readonly date: string; // YYYY-MM-DD
  readonly timeSlot: TimeSlot;
  readonly city: CityId;
  readonly zip: string;
  readonly street: string;
  readonly name: string;
  readonly phone: string; // 10 digits
  readonly contactMethod: ContactMethod;
  readonly language: Language;
  readonly notes: string;
};

export type FieldName = keyof Appointment;

export type FieldErrorCode =
  | 'required'
  | 'too_long'
  | 'choice_invalid'
  | 'phone_invalid'
  | 'zip_invalid'
  | 'date_invalid'
  | 'date_out_of_range';

export type FieldErrors = Partial<Record<FieldName, FieldErrorCode>>;

export const LIMITS = { name: 80, street: 120, notes: 1000, zip: 5 } as const;

export type ValidationContext = { readonly todayIso: string; readonly maxDaysAhead: number };

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Strip control characters, normalize newlines, trim. Keeps line breaks (used for notes). */
export const cleanText = (value: unknown): string =>
  typeof value === 'string' ? value.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS, '').trim() : '';

/** Single-line variant: all whitespace runs collapse to one space. */
export const cleanLine = (value: unknown): string => cleanText(value).replace(/\s+/g, ' ');

const asRecord = (input: unknown): Record<string, unknown> =>
  typeof input === 'object' && input !== null && !Array.isArray(input)
    ? (input as Record<string, unknown>)
    : {};

const pickOne = <T extends string>(value: unknown, allowed: readonly T[]): T | null =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : null;

const checkServices = (value: unknown): Result<readonly ServiceId[], FieldErrorCode> => {
  if (!Array.isArray(value) || value.length === 0) return err('required');
  if (value.length > SERVICE_IDS.length || !value.every(isServiceId)) return err('choice_invalid');
  // De-duplicate while keeping the canonical display order.
  return ok(SERVICE_IDS.filter((id) => value.includes(id)));
};

const checkDate = (value: unknown, ctx: ValidationContext): Result<string, FieldErrorCode> => {
  if (value === undefined || value === '') return err('required');
  const parsed = parseIsoDate(value);
  if (!parsed.ok) return err('date_invalid');
  return isWithinBookingWindow(parsed.value, ctx.todayIso, ctx.maxDaysAhead)
    ? ok(parsed.value)
    : err('date_out_of_range');
};

const checkText = (value: unknown, max: number, required: boolean, multiline = false): Result<string, FieldErrorCode> => {
  const text = multiline ? cleanText(value) : cleanLine(value);
  if (text.length === 0) return required ? err('required') : ok('');
  return text.length > max ? err('too_long') : ok(text);
};

const checkZip = (value: unknown): Result<string, FieldErrorCode> => {
  const zip = cleanLine(value);
  if (zip.length === 0) return err('required');
  return /^\d{5}$/.test(zip) ? ok(zip) : err('zip_invalid');
};

const checkPhone = (value: unknown): Result<string, FieldErrorCode> => {
  const text = cleanLine(value);
  if (text.length === 0) return err('required');
  const normalized = normalizeUsPhone(text);
  return normalized.ok ? ok(normalized.value) : err('phone_invalid');
};

const checkChoice = <T extends string>(value: unknown, allowed: readonly T[]): Result<T, FieldErrorCode> => {
  if (value === undefined || value === '') return err('required');
  const choice = pickOne(value, allowed);
  return choice === null ? err('choice_invalid') : ok(choice);
};

/**
 * Validate untrusted input (client draft or request body) with allowlists.
 * Returns every field problem at once so the UI can show them together.
 * Shared by the browser and the Worker so both enforce identical rules.
 */
export const validateAppointment = (
  input: unknown,
  ctx: ValidationContext,
): Result<Appointment, FieldErrors> => {
  const raw = asRecord(input);

  const services = checkServices(raw['services']);
  const date = checkDate(raw['date'], ctx);
  const timeSlot = checkChoice(raw['timeSlot'], TIME_SLOTS);
  const city = checkChoice(raw['city'], CITY_IDS);
  const zip = checkZip(raw['zip']);
  const street = checkText(raw['street'], LIMITS.street, false);
  const name = checkText(raw['name'], LIMITS.name, true);
  const phone = checkPhone(raw['phone']);
  const contactMethod = checkChoice(raw['contactMethod'], CONTACT_METHODS);
  const language = checkChoice(raw['language'], LANGUAGES);
  const notes = checkText(raw['notes'], LIMITS.notes, false, true);

  const errors: FieldErrors = {
    ...(services.ok ? {} : { services: services.error }),
    ...(date.ok ? {} : { date: date.error }),
    ...(timeSlot.ok ? {} : { timeSlot: timeSlot.error }),
    ...(city.ok ? {} : { city: city.error }),
    ...(zip.ok ? {} : { zip: zip.error }),
    ...(street.ok ? {} : { street: street.error }),
    ...(name.ok ? {} : { name: name.error }),
    ...(phone.ok ? {} : { phone: phone.error }),
    ...(contactMethod.ok ? {} : { contactMethod: contactMethod.error }),
    ...(language.ok ? {} : { language: language.error }),
    ...(notes.ok ? {} : { notes: notes.error }),
  };

  if (
    !services.ok || !date.ok || !timeSlot.ok || !city.ok || !zip.ok || !street.ok ||
    !name.ok || !phone.ok || !contactMethod.ok || !language.ok || !notes.ok
  ) {
    return err(errors);
  }

  return ok({
    services: services.value,
    date: date.value,
    timeSlot: timeSlot.value,
    city: city.value,
    zip: zip.value,
    street: street.value,
    name: name.value,
    phone: phone.value,
    contactMethod: contactMethod.value,
    language: language.value,
    notes: notes.value,
  });
};
