# Changes

All notable changes to this project are recorded here. Newest first.

## Unreleased

### Added
- Project scaffold: Vite 8 + React 19 + MUI 9 SPA served by a Cloudflare Worker with static assets
  (`@cloudflare/vite-plugin`), strict TypeScript, ESLint (bans classes, `eval`, and
  `dangerouslySetInnerHTML`), Vitest.
- `scripts/optimize-images.mjs`: converts the brand photos in `assets/images` to responsive
  AVIF/WebP/JPEG sets in `public/images` (hero drops from 754 KB to 33 KB AVIF at 960 px).
- Shared pure core (`src/shared`), used by both browser and Worker:
  - `result.ts` explicit `Result` type
  - `services.ts`, `cities.ts` allowlists (7 trades, 10 OKC-metro cities + "other")
  - `phone.ts` US phone normalize/format, `dates.ts` time-zone-safe calendar math
  - `appointment.ts` single validation schema with per-field error codes
  - `business.ts` placeholder business facts (empty values are never rendered)
  - `i18n/` English + Spanish (rural-Mexico register, "usted") with compile-time key parity
- Worker API (`src/worker`):
  - `POST /api/appointments`: rate limit → content-type/size → JSON → honeypot → Turnstile →
    validate → D1 insert (prepared statements) → owner email via `send_email`
  - `GET /api/config`: public Turnstile site key
  - RFC 9457 problem responses with no internals; strict API security headers
  - An email failure never loses a lead (`notified = 0` stays in D1)
- D1 migration `0001_appointments.sql` with CHECK constraints.
- Tests: validation, phone, dates, i18n parity, every API status path, header-injection safety.
