# Plan: owner admin dashboard

Status: **built** (see CHANGES.md). The password is set in the Cloudflare dashboard (README, Deploy step 5), not with `wrangler secret put`.

## Goal

The owner can open `/admin` on a phone, enter one password, and work through estimate requests.
They can see new requests, call or text the customer with one tap, mark a request's progress, keep
private notes, and resend an email that failed. Today that work needs `wrangler d1 execute`.

The password is a Cloudflare secret named `ADMIN_PASSWORD`. It is never in the repo, the bundle or
`wrangler.jsonc`.

## Decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Login | `POST /api/admin/login` with `{ password }`. The Worker compares it with `ADMIN_PASSWORD` in constant time. | One shared owner password is what was asked for, and it needs no user table. |
| Session | A stateless signed cookie: `<expiresAt>.<HMAC-SHA256(expiresAt)>`, signed with a key derived from `ADMIN_PASSWORD`. Lifetime 12 hours. | There is no session table to clean up. Changing the password logs out every device at once. |
| Cookie | `__Host-aac_admin`, `HttpOnly; Secure; SameSite=Strict; Path=/`. | JavaScript can't read it, and other sites can't send it (blocks CSRF). The `__Host-` prefix pins it to this exact origin. |
| CSRF (extra layer) | Admin writes require `Content-Type: application/json` and an `Origin` header equal to the site's origin. | This is a second check behind `SameSite=Strict`. |
| Brute force | A new `ADMIN_LIMITER` rate-limit binding allows 5 login attempts per minute per IP. Each wrong password also waits 1 second before the Worker answers. | A long random password, a limit per IP and the extra wait make guessing hopeless. |
| Fail closed | If `ADMIN_PASSWORD` is missing or shorter than 16 characters, every admin endpoint returns 503 and the Worker logs `admin_disabled`. | A missing secret must never mean "no password". |
| UI | A `/admin` route in the same React app, loaded with `React.lazy` so visitors never download admin code. | It reuses the theme, components, i18n and the build, with no second app to deploy. |
| Language | EN/ES, using the existing toggle and a new `admin` part of the dictionaries. | The project already checks at compile time that both languages have the same keys; the owner can choose either. |
| Search engines | Add `X-Robots-Tag: noindex` for `/admin` in `public/_headers`. Don't list `/admin` in `robots.txt`, because that would advertise it. | |

Optional later layer: put `/admin*` and `/api/admin/*` behind **Cloudflare Access** (Zero Trust,
free for small teams) with an email one-time code. This sits in front of the password and needs no
code change.

## Database: `migrations/0002_admin.sql`

```sql
ALTER TABLE appointments ADD COLUMN status TEXT NOT NULL DEFAULT 'new'
  CHECK (status IN ('new', 'contacted', 'scheduled', 'done', 'cancelled'));
ALTER TABLE appointments ADD COLUMN admin_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE appointments ADD COLUMN updated_at TEXT;

CREATE INDEX idx_appointments_status_created ON appointments (status, created_at DESC);
```

Existing rows become `new`. The migration is additive, so the public booking form keeps working
during the deploy.

## Worker API

All endpoints are under `/api/admin/`, so they already run in the Worker (`run_worker_first`). Each
one except `login` checks the session first and returns 401 problem JSON without it. Responses keep
`Cache-Control: no-store` from `API_HEADERS`.

| Method and path | Does |
| --- | --- |
| `POST /api/admin/login` | Rate limit, then check the password and set the cookie. Returns 204, 401 or 429. |
| `POST /api/admin/logout` | Clears the cookie. Returns 204. |
| `GET /api/admin/session` | Returns 200 `{ expiresAt }` or 401. The UI uses it to choose between the login screen and the list. |
| `GET /api/admin/appointments?status=&before=&limit=` | Lists requests, newest first. Uses keyset paging on `(created_at, id)`, at most 50 per page, with an optional status filter. |
| `GET /api/admin/appointments/:id` | Returns one request. |
| `PATCH /api/admin/appointments/:id` | Changes `{ status?, adminNotes? }`. Validated with allowlists; notes are limited to 2,000 characters and control characters are stripped. Sets `updated_at`. |
| `POST /api/admin/appointments/:id/notify` | Resends the owner email and sets `notified = 1` on success. Uses the existing `sendOwnerEmail`. |

### Code changes

- `src/worker/router.ts`: support one `:id` path parameter. The id is accepted only if it is a
  UUID, otherwise the route is `not_found`. Add the admin routes to `TABLE`.
- `src/worker/admin/session.ts` (pure apart from Web Crypto): `signSession(secret, expiresAt)`,
  `verifySession(secret, cookie, now)` and `passwordMatches(secret, attempt)`.
  `passwordMatches` hashes both strings with SHA-256, then compares them with
  `crypto.subtle.timingSafeEqual`.
- `src/worker/admin/handlers.ts`: one handler per endpoint, taking injected `AdminDeps` (clock,
  session check, DB functions, mailer, limiter, log). It follows the same pattern as
  `handlers/appointments.ts`, so tests need no Workers runtime.
- `src/worker/db.ts`: add `listAppointments`, `getAppointment` and `updateAppointment`, with
  prepared statements only. Add a pure row → `AdminAppointment` mapper.
- `src/shared/admin.ts`: the `AppointmentStatus` allowlist, the `AdminAppointment` type and
  `validateAdminUpdate`, shared by the UI and the Worker.
- `src/worker/env.ts`: add `ADMIN_PASSWORD: string` and `ADMIN_LIMITER: RateLimit`.
- `wrangler.jsonc`: add
  `{ "name": "ADMIN_LIMITER", "namespace_id": "1002", "simple": { "limit": 5, "period": 60 } }`.
- `src/worker/http.ts`: add the problem codes `unauthorized` (401) and `forbidden` (403, for a
  failed Origin check).
- Logs: event names and request IDs only (`admin_login_ok`, `admin_login_failed`,
  `admin_status_changed`). Never passwords, cookies or customer details.

## Admin UI (`src/client/admin/`)

Phone first: the owner will mostly use it between jobs.

- **Login screen**: one large password field with a show/hide button, and a plain error message
  for a wrong password or too many tries.
- **Request list**: tabs for New · Contacted · Scheduled · Done · All. Each card shows:
  - the name and services
  - the visit day and time slot, with the weekday spelled out (as the wizard does)
  - the city
  - a **Spanish** badge when `language = 'es'`
  - a status chip
  - a warning when the email was not sent
  - big buttons for **Call**, plus **Text** or **WhatsApp** to match the customer's preferred
    contact method
- **Request detail**: everything above, plus:
  - the full address with a map link
  - the customer's notes
  - status buttons
  - private admin notes, saved explicitly with a button
  - **Resend email** when `notified = 0`
- **Header**: a **Log out** button. The public section links, footer and mobile action bar are
  hidden on `/admin`.
- `routes.ts` gets `{ name: 'admin' }` and `{ name: 'admin_request', id }`. `App.tsx` renders
  `<AdminApp>` through `React.lazy` and `Suspense`.
- Data fetching: small `fetch` wrappers that return `Result`, and the same response handling as
  `estimate/submit.ts`. A 401 from any call sends the owner back to the login screen.

## Tests

- **Unit**
  - Sessions: sign and verify, expiry, tampered signature, wrong secret, malformed cookie.
  - `passwordMatches`.
  - Router: `:id` parameter, non-UUID rejected, 405s.
  - `validateAdminUpdate`.
  - Admin route parsing.
- **Worker handlers** (injected deps):
  - Every endpoint without a session gets 401.
  - A missing or short `ADMIN_PASSWORD` gets 503.
  - A login over the rate limit gets 429.
  - A bad Origin gets 403.
  - Paging, PATCH validation (422), notify success and failure.
- **E2E (Playwright)**
  - A wrong password shows the error.
  - Log in, then see the booking made by the existing Spanish booking test.
  - Change its status and confirm it persists after a reload.
  - Log out, then `/api/admin/appointments` returns 401.
  - The cookie has `HttpOnly`, `Secure` and `SameSite=Strict`.
  - Axe, overflow and tap-target checks on the admin screens.
  - On the home page, no admin bundle chunk is requested.
- **Local secret**: add `ADMIN_PASSWORD=local-dev-password-1234` to `.dev.vars.example` for local
  runs and e2e.

## Docs

- README, "Deploy": a new step that generates a password and stores it as a secret:

  ```sh
  openssl rand -base64 24                 # save this in a password manager
  npx wrangler secret put ADMIN_PASSWORD  # paste it when asked
  ```

  To log everyone out, set a new one.
- README, "Security notes": document the auth design (above) and the optional Cloudflare Access
  layer.
- `CHANGES.md` entry.

## Order of work

1. Migration, `src/shared/admin.ts`, DB functions and their unit tests.
2. Session module, login/logout/session endpoints and `ADMIN_LIMITER`, with tests.
3. List, detail, update and notify endpoints, with tests.
4. Admin UI: login, list, detail, lazy loading, EN/ES strings.
5. E2E tests, README, CHANGES, and a `npm run check` and `npm run test:e2e` pass.
6. Deploy: `npm run db:migrate:remote`, `wrangler secret put ADMIN_PASSWORD`, `npm run deploy`.

## Open questions for the owner

- Are the five statuses right (new, contacted, scheduled, done, cancelled)?
- Is 12 hours a good session length, or should the phone stay logged in longer (for example, 7
  days)?
- Should old requests ever be deleted, for example after 2 years, to limit stored personal data?
