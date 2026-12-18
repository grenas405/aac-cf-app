/** I/O edge for the owner dashboard. Prepared statements only; every value is bound. */
import {
  ADMIN_PAGE_SIZE,
  emptyCounts,
  isAppointmentStatus,
  rowToAdminAppointment,
  type AdminAppointment,
  type AdminPage,
  type AdminUpdate,
  type AppointmentStatus,
  type PageCursor,
} from '../../shared/admin';
import { err, ok, type Result } from '../../shared/result';
import type { DbError } from '../appointments/db';

const COLUMNS = `id, created_at, services, visit_date, time_slot, city, zip, street, name, phone,
  contact_method, language, notes, notified, status, admin_notes, updated_at, policy_version`;

const LIST_SQL = `SELECT ${COLUMNS} FROM appointments
  WHERE (?1 IS NULL OR status = ?1)
    AND (?2 IS NULL OR created_at < ?2 OR (created_at = ?2 AND id < ?3))
  ORDER BY created_at DESC, id DESC
  LIMIT ?4`;

const COUNTS_SQL = 'SELECT status, COUNT(*) AS n FROM appointments GROUP BY status';
const UNSENT_SQL = 'SELECT COUNT(*) AS n FROM appointments WHERE notified = 0';
const GET_SQL = `SELECT ${COLUMNS} FROM appointments WHERE id = ?1`;
const UPDATE_SQL = `UPDATE appointments
  SET status = COALESCE(?2, status), admin_notes = COALESCE(?3, admin_notes), updated_at = ?4
  WHERE id = ?1
  RETURNING ${COLUMNS}`;

export type ListQuery = {
  readonly status: AppointmentStatus | null;
  readonly cursor: PageCursor | null;
};

type Row = Record<string, unknown>;

export const listAppointments = async (db: D1Database, query: ListQuery): Promise<Result<AdminPage, DbError>> => {
  try {
    const [list, counts, unsent] = await db.batch<Row>([
      db
        .prepare(LIST_SQL)
        .bind(query.status, query.cursor?.before ?? null, query.cursor?.beforeId ?? '', ADMIN_PAGE_SIZE + 1),
      db.prepare(COUNTS_SQL),
      db.prepare(UNSENT_SQL),
    ]);
    const rows = (list?.results ?? []).map(rowToAdminAppointment);
    const items = rows.slice(0, ADMIN_PAGE_SIZE);
    const last = items[items.length - 1];
    const tally = emptyCounts();
    for (const row of counts?.results ?? []) {
      const status = row['status'];
      if (isAppointmentStatus(status)) tally[status] = Number(row['n']) || 0;
    }
    return ok({
      items,
      counts: tally,
      unsent: Number(unsent?.results?.[0]?.['n']) || 0,
      next: rows.length > ADMIN_PAGE_SIZE && last ? { before: last.createdAt, beforeId: last.id } : null,
    });
  } catch {
    return err('db_error');
  }
};

export const getAppointment = async (db: D1Database, id: string): Promise<Result<AdminAppointment | null, DbError>> => {
  try {
    const row = await db.prepare(GET_SQL).bind(id).first<Row>();
    return ok(row ? rowToAdminAppointment(row) : null);
  } catch {
    return err('db_error');
  }
};

export const updateAppointment = async (
  db: D1Database,
  id: string,
  change: AdminUpdate,
  updatedAtIso: string,
): Promise<Result<AdminAppointment | null, DbError>> => {
  try {
    const row = await db
      .prepare(UPDATE_SQL)
      .bind(id, change.status ?? null, change.adminNotes ?? null, updatedAtIso)
      .first<Row>();
    return ok(row ? rowToAdminAppointment(row) : null);
  } catch {
    return err('db_error');
  }
};
