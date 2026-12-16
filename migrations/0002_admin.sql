-- Owner dashboard: progress tracking and private notes for each request.
-- Additive only, so the public form keeps working while this migration runs.
ALTER TABLE appointments ADD COLUMN status TEXT NOT NULL DEFAULT 'new'
  CHECK (status IN ('new', 'contacted', 'scheduled', 'done', 'cancelled'));
ALTER TABLE appointments ADD COLUMN admin_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE appointments ADD COLUMN updated_at TEXT;

CREATE INDEX idx_appointments_status_created ON appointments (status, created_at DESC);
