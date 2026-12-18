-- Which version of the terms and privacy policy was live when each request was sent
-- (LEGAL_VERSION in src/shared/legal/docs.ts, a YYYY-MM-DD date).
-- Additive only, so the public form keeps working while this migration runs.
-- Requests sent before this column existed keep '' (unknown).
ALTER TABLE appointments ADD COLUMN policy_version TEXT NOT NULL DEFAULT '';
