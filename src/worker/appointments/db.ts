import type { Appointment } from '../../shared/appointment';
import { err, ok, type Result } from '../../shared/result';

export type DbError = 'db_error';

const INSERT_SQL = `INSERT INTO appointments
  (id, created_at, services, visit_date, time_slot, city, zip, street,
   name, phone, contact_method, language, notes, notified, policy_version)
  VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, 0, ?14)`;

/** The same insert without policy_version, for a database that has not run migration 0003 yet. */
const INSERT_SQL_WITHOUT_VERSION = `INSERT INTO appointments
  (id, created_at, services, visit_date, time_slot, city, zip, street,
   name, phone, contact_method, language, notes, notified)
  VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, 0)`;

/** Pure: D1's error when the column does not exist ("table appointments has no column named policy_version"). */
export const isMissingVersionColumn = (error: unknown): boolean =>
  error instanceof Error && /no column named policy_version/.test(error.message);

/** Whether the policy version was stored, or the request was saved without it (migration 0003 not run). */
export type SaveOutcome = 'saved' | 'saved_without_version';

/**
 * Pure: the ordered values bound to INSERT_SQL. `policyVersion` is the terms and privacy policy
 * version live on the server when the request arrived (LEGAL_VERSION), never a value from the browser.
 */
export const appointmentRow = (
  id: string,
  a: Appointment,
  createdAtIso: string,
  policyVersion: string,
): readonly (string | number)[] => [
  id,
  createdAtIso,
  a.services.join(','),
  a.date,
  a.timeSlot,
  a.city,
  a.zip,
  a.street,
  a.name,
  a.phone,
  a.contactMethod,
  a.language,
  a.notes,
  policyVersion,
];

/**
 * I/O edge. Prepared statements only: user data is always bound, never concatenated.
 * If the code is deployed before migration 0003 has run, a customer's request is still saved,
 * without the policy version, rather than lost.
 */
export const insertAppointment = async (
  db: D1Database,
  id: string,
  appointment: Appointment,
  createdAtIso: string,
  policyVersion: string,
): Promise<Result<SaveOutcome, DbError>> => {
  const row = appointmentRow(id, appointment, createdAtIso, policyVersion);
  try {
    await db.prepare(INSERT_SQL).bind(...row).run();
    return ok('saved');
  } catch (error) {
    if (!isMissingVersionColumn(error)) return err('db_error');
  }
  try {
    await db.prepare(INSERT_SQL_WITHOUT_VERSION).bind(...row.slice(0, -1)).run();
    return ok('saved_without_version');
  } catch {
    return err('db_error');
  }
};

export const markNotified = async (db: D1Database, id: string): Promise<Result<void, DbError>> => {
  try {
    await db.prepare('UPDATE appointments SET notified = 1 WHERE id = ?1').bind(id).run();
    return ok(undefined);
  } catch {
    return err('db_error');
  }
};
