import type { Appointment } from '../../shared/appointment';
import { err, ok, type Result } from '../../shared/result';

export type DbError = 'db_error';

const INSERT_SQL = `INSERT INTO appointments
  (id, created_at, services, visit_date, time_slot, city, zip, street,
   name, phone, contact_method, language, notes, notified, policy_version)
  VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, 0, ?14)`;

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

/** I/O edge. Prepared statements only: user data is always bound, never concatenated. */
export const insertAppointment = async (
  db: D1Database,
  id: string,
  appointment: Appointment,
  createdAtIso: string,
  policyVersion: string,
): Promise<Result<void, DbError>> => {
  try {
    await db
      .prepare(INSERT_SQL)
      .bind(...appointmentRow(id, appointment, createdAtIso, policyVersion))
      .run();
    return ok(undefined);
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
