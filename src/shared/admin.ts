/** Owner-dashboard types and rules shared by the browser and the Worker. Pure. */
import {
  cleanText,
  CONTACT_METHODS,
  LANGUAGES,
  TIME_SLOTS,
  type ContactMethod,
  type Language,
  type TimeSlot,
} from './appointment';
import { CITY_IDS, type CityId } from './cities';
import { err, ok, type Result } from './result';
import { isServiceId, type ServiceId } from './services';

export const APPOINTMENT_STATUSES = ['new', 'contacted', 'scheduled', 'done', 'cancelled'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/** Tabs in the dashboard: every status, plus everything. */
export const STATUS_FILTERS = [...APPOINTMENT_STATUSES, 'all'] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export const ADMIN_NOTES_MAX = 2000;
export const ADMIN_PAGE_SIZE = 25;
/** A shorter password is treated as "not set up": the dashboard refuses to work. */
export const ADMIN_PASSWORD_MIN_LENGTH = 16;

export type AdminAppointment = {
  readonly id: string;
  readonly createdAt: string;
  readonly services: readonly ServiceId[];
  readonly visitDate: string;
  readonly timeSlot: TimeSlot;
  readonly city: CityId;
  readonly zip: string;
  readonly street: string;
  readonly name: string;
  readonly phone: string;
  readonly contactMethod: ContactMethod;
  readonly language: Language;
  readonly notes: string;
  readonly notified: boolean;
  readonly status: AppointmentStatus;
  readonly adminNotes: string;
  readonly updatedAt: string | null;
  /** Terms and privacy policy version (YYYY-MM-DD) live when the request arrived; null if unknown. */
  readonly policyVersion: string | null;
};

export type StatusCounts = Readonly<Record<AppointmentStatus, number>>;

/** Keyset cursor: the last row of the previous page. */
export type PageCursor = { readonly before: string; readonly beforeId: string };

export type AdminPage = {
  readonly items: readonly AdminAppointment[];
  readonly counts: StatusCounts;
  readonly unsent: number;
  readonly next: PageCursor | null;
};

export type AdminUpdate = {
  readonly status?: AppointmentStatus;
  readonly adminNotes?: string;
};

export type AdminUpdateError = 'empty' | 'status_invalid' | 'notes_too_long';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string => typeof value === 'string' && UUID.test(value);

const oneOf = <T extends string>(allowed: readonly T[]) =>
  (value: unknown): value is T => typeof value === 'string' && (allowed as readonly string[]).includes(value);

export const isAppointmentStatus = oneOf(APPOINTMENT_STATUSES);
export const isStatusFilter = oneOf(STATUS_FILTERS);
const isTimeSlot = oneOf(TIME_SLOTS);
const isContactMethod = oneOf(CONTACT_METHODS);
const isLanguage = oneOf(LANGUAGES);
const isCity = oneOf(CITY_IDS);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Untrusted PATCH body → a change to apply. Unknown keys are ignored. */
export const validateAdminUpdate = (input: unknown): Result<AdminUpdate, AdminUpdateError> => {
  const raw = isRecord(input) ? input : {};
  const hasStatus = 'status' in raw;
  const hasNotes = 'adminNotes' in raw;
  if (!hasStatus && !hasNotes) return err('empty');
  if (hasStatus && !isAppointmentStatus(raw['status'])) return err('status_invalid');
  const notes = hasNotes ? cleanText(raw['adminNotes']) : '';
  if (notes.length > ADMIN_NOTES_MAX) return err('notes_too_long');
  return ok({
    ...(hasStatus ? { status: raw['status'] as AppointmentStatus } : {}),
    ...(hasNotes ? { adminNotes: notes } : {}),
  });
};

const str = (value: unknown): string => (typeof value === 'string' ? value : '');

const parseServices = (value: unknown): readonly ServiceId[] => {
  const list = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : [];
  return list.filter(isServiceId);
};

/** A D1 row (snake_case) → AdminAppointment. Unknown values fall back to safe defaults. */
const isIsoDay = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

export const rowToAdminAppointment = (row: Readonly<Record<string, unknown>>): AdminAppointment => ({
  id: str(row['id']),
  createdAt: str(row['created_at']),
  services: parseServices(row['services']),
  visitDate: str(row['visit_date']),
  timeSlot: isTimeSlot(row['time_slot']) ? row['time_slot'] : 'any',
  city: isCity(row['city']) ? row['city'] : 'other',
  zip: str(row['zip']),
  street: str(row['street']),
  name: str(row['name']),
  phone: str(row['phone']),
  contactMethod: isContactMethod(row['contact_method']) ? row['contact_method'] : 'call',
  language: isLanguage(row['language']) ? row['language'] : 'en',
  notes: str(row['notes']),
  notified: row['notified'] === 1 || row['notified'] === true,
  status: isAppointmentStatus(row['status']) ? row['status'] : 'new',
  adminNotes: str(row['admin_notes']),
  updatedAt: typeof row['updated_at'] === 'string' ? row['updated_at'] : null,
  policyVersion: isIsoDay(row['policy_version']) ? row['policy_version'] : null,
});

/** JSON from the API (camelCase) → AdminAppointment, or null when the shape is wrong. */
export const parseAdminAppointment = (value: unknown): AdminAppointment | null => {
  if (!isRecord(value) || !isUuid(value['id']) || typeof value['name'] !== 'string') return null;
  return rowToAdminAppointment({
    id: value['id'],
    created_at: value['createdAt'],
    services: value['services'],
    visit_date: value['visitDate'],
    time_slot: value['timeSlot'],
    city: value['city'],
    zip: value['zip'],
    street: value['street'],
    name: value['name'],
    phone: value['phone'],
    contact_method: value['contactMethod'],
    language: value['language'],
    notes: value['notes'],
    notified: value['notified'],
    status: value['status'],
    admin_notes: value['adminNotes'],
    updated_at: value['updatedAt'],
    policy_version: value['policyVersion'],
  });
};

export const emptyCounts = (): Record<AppointmentStatus, number> => ({
  new: 0,
  contacted: 0,
  scheduled: 0,
  done: 0,
  cancelled: 0,
});

const countOf = (value: unknown): number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : 0;

export const parseAdminPage = (value: unknown): AdminPage | null => {
  if (!isRecord(value) || !Array.isArray(value['items'])) return null;
  const items = value['items'].map(parseAdminAppointment);
  if (items.some((item) => item === null)) return null;
  const rawCounts = isRecord(value['counts']) ? value['counts'] : {};
  const counts = emptyCounts();
  for (const status of APPOINTMENT_STATUSES) counts[status] = countOf(rawCounts[status]);
  const next = value['next'];
  return {
    items: items as AdminAppointment[],
    counts,
    unsent: countOf(value['unsent']),
    next:
      isRecord(next) && typeof next['before'] === 'string' && isUuid(next['beforeId'])
        ? { before: next['before'], beforeId: next['beforeId'] }
        : null,
  };
};
