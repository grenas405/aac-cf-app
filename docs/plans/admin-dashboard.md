# Owner admin dashboard: design record

Status: **built and live** (see CHANGES.md). How to set the password and use the dashboard is in the
README (Deploy, step 5) and its security notes. This file keeps only the decisions and why they
were made.

## What was built

The owner opens `/admin` on a phone and enters one password. They can then work through estimate
requests: see new ones, call or text the customer with one tap, set the request's status, keep
private notes, and resend an owner email that failed.

- Database: `migrations/0002_admin.sql` adds `status` (`new`, `contacted`, `scheduled`, `done`,
  `cancelled`), `admin_notes` and `updated_at`, plus an index on `(status, created_at)`. The change
  is additive, so the public form kept working during the deploy.
- Worker API: `src/worker/admin/`, with `session.ts`, `handlers.ts` and `db.ts`, under
  `/api/admin/*`. It covers login, logout, session, list, detail, update and resend email.
- Shared rules: `src/shared/admin.ts` holds the status allowlist, the `AdminAppointment` type and
  `validateAdminUpdate`.
- UI: `src/client/admin/`, loaded with `React.lazy` so visitors never download it. It works in
  English and Spanish.
- Tests:
  - `tests/worker/admin.test.ts`, `tests/unit/admin.test.ts`
  - `tests/e2e/admin.spec.ts`: phone and desktop, axe, the cookie flags, and that `/` loads no admin chunk

## Decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Login | `POST /api/admin/login` with `{ password }`. The Worker compares it with the `ADMIN_PASSWORD` secret in constant time. | One shared owner password is what was asked for, and it needs no user table. |
| Session | A stateless signed cookie: `<expiresAt>.<HMAC-SHA256(expiresAt)>`, signed with a key derived from `ADMIN_PASSWORD`. Lifetime 12 hours. | There is no session table to clean up. Changing the password logs out every device at once. |
| Cookie | `__Host-aac_admin`, `HttpOnly; Secure; SameSite=Strict; Path=/`. | JavaScript can't read it, and other sites can't send it (blocks CSRF). The `__Host-` prefix pins it to this exact origin. |
| CSRF (extra layer) | Admin writes require a JSON body and an `Origin` header equal to the site's origin. | This is a second check behind `SameSite=Strict`. |
| Brute force | The `ADMIN_LIMITER` rate-limit binding allows 5 login attempts per minute per IP. Each wrong password also waits 1 second before the Worker answers. | A long random password, a limit per IP and the extra wait make guessing hopeless. |
| Fail closed | If `ADMIN_PASSWORD` is missing or shorter than 16 characters, every admin endpoint returns 503 and the Worker logs `admin_disabled`. | A missing secret must never mean "no password". |
| UI | A `/admin` route in the same React app, in its own lazy-loaded chunk. | It reuses the theme, components, i18n and the build, with no second app to deploy. |
| Language | EN/ES through the existing toggle and an `admin` part of the dictionaries. | The compiler already checks that both languages have the same keys. |
| Search engines | `X-Robots-Tag: noindex` for `/admin` in `public/_headers`. `/admin` is not listed in `robots.txt`, because that would advertise it. | |
| Logs | Event names and request IDs only, such as `admin_login_failed` and `admin_updated`. | Passwords, cookies and customer details never reach the logs. |

## Possible later steps

- Put `/admin*` and `/api/admin/*` behind **Cloudflare Access** (Zero Trust, free for small teams)
  with an email one-time code. It sits in front of the password and needs no code change.
- Delete old requests after a set time, such as 2 years, to limit the personal data kept.
