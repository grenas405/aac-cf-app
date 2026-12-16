-- Free-estimate requests from the website form.
CREATE TABLE appointments (
  id             TEXT PRIMARY KEY,
  created_at     TEXT NOT NULL,
  services       TEXT NOT NULL,
  visit_date     TEXT NOT NULL,
  time_slot      TEXT NOT NULL CHECK (time_slot IN ('morning', 'afternoon', 'any')),
  city           TEXT NOT NULL,
  zip            TEXT NOT NULL CHECK (length(zip) = 5),
  street         TEXT NOT NULL DEFAULT '',
  name           TEXT NOT NULL,
  phone          TEXT NOT NULL CHECK (length(phone) = 10),
  contact_method TEXT NOT NULL CHECK (contact_method IN ('call', 'text', 'whatsapp')),
  language       TEXT NOT NULL CHECK (language IN ('en', 'es')),
  notes          TEXT NOT NULL DEFAULT '',
  notified       INTEGER NOT NULL DEFAULT 0 CHECK (notified IN (0, 1))
);

CREATE INDEX idx_appointments_created ON appointments (created_at DESC);
