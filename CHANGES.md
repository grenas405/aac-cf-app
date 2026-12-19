# Changes

All notable changes to this project are recorded here. Newest first.

## Unreleased

### Added — "request sent" cartoon
- After a customer sends the estimate form, a short cartoon plays above the thank-you text: the
  company truck, logo on the side, drives up; a worker hops out, paints the wall of a house,
  gives a thumbs up; and a check mark draws itself. About 4.6 seconds, then it stays still.
- Drawn as SVG in code and animated with anime.js (new dependency, MIT). It is its own download
  (about 23 KB gzipped), fetched on the review step, so it is ready by Send and no other page
  loads it. If it cannot load, the old check icon shows.
- The thank-you heading and text show at once and get focus, as before. The cartoon is hidden
  from screen readers; with "reduce motion" on, it shows its last frame without moving.

### Changed — README deploy section
- Describes how the site really deploys: Cloudflare Workers Builds deploys every push to `main`,
  applying D1 migrations before `wrangler deploy`. Adds the rules that follow: `main` is live,
  migrations must only add things, and an applied migration is never edited.

### Added — guards for the policy version
- `tests/unit/legal-version.test.ts` keeps a fingerprint of every published version of the legal
  text (both languages of all three documents, plus the consent line). It fails if the text
  changes without a new `LEGAL_VERSION`, and prints the line to add. So a version date always
  means one exact text.
- If the code is deployed before migration `0003` has run, a request is still saved, without the
  policy version, instead of failing. The Worker logs `policy_version_column_missing` so the
  missed migration shows up in the Logs tab. The deploy order (migrate, then deploy) still applies.

### Added — policy version on each request
- Migration `0003_policy_version.sql` adds `policy_version` to `appointments`. Each new request
  stores `LEGAL_VERSION`, the version of the terms and privacy policy live on the server when it
  arrived (the server's value, never the browser's). Older requests keep `''` (unknown).
- The owner dashboard's request page shows "Terms and privacy policy shown: version of …".
- **Deploy order: run `npm run db:migrate:remote` before `npm run deploy`.** Until the migration
  runs, requests are saved without the policy version (see "guards for the policy version").

### Fixed — photo caching
- Content-hashed photos (`/images/v/*`) also matched the `/images/*` rule, and Cloudflare joined
  both `Cache-Control` values into one header with two `max-age`s. Browsers may then use the first
  (7 days) or treat the photo as expired, instead of caching it for a year. The `/images/v/*` rule
  now drops the inherited header first. An e2e test checks the cache header of each kind of file.

### Added — consent line on the estimate form
- The review step says, above Send, that sending means agreeing to the Terms and the Privacy
  Policy, and that the business will contact the customer only about this request, the way they
  chose. Both documents are linked.
- The links open in a new tab, and say so: the form always reopens at step 1, so leaving the tab
  would lose the customer's place (their answers are kept either way).

### Added — Spanish legal pages, drafts
- Spanish text for the privacy policy, terms and accessibility statement at `/es/privacidad`,
  `/es/terminos` and `/es/accesibilidad`, in the site's plain "usted" style. Marked as drafts and
  `noindex` until a native speaker and the attorney have read them.
- Same section anchors as the English text, so the EN/ES toggle lands on the same section.
- A unit test checks that both languages have the same structure (sections, lists, links).

### Added — legal pages, drafts (docs/plans/legal-pages.md, steps 2 and 3)
- Privacy policy, terms and conditions and accessibility statement at `/privacy`, `/terms` and
  `/accessibility`, with Spanish URLs `/es/privacidad`, `/es/terminos` and `/es/accesibilidad`.
  Linked from the footer on every page.
- English text is written and marked as a draft on the page. Spanish pages say the translation is
  on its way and link to the English version.
- Drafts and untranslated pages are `noindex` and left out of the sitemap; a page is indexed once
  its status in `src/shared/legal/docs.ts` is `reviewed`.
- The text is in its own chunk (17 KB before compression), preloaded only on the legal pages and
  prerendered into their HTML, so the other pages don't download it.
- The ways to reach the business on these pages come from `business.ts`. While the phone and email
  are both empty, the build prints a warning, and the pages offer Facebook and the estimate form.
- Tests: legal URLs, head tags and sitemap rules; content checks (section anchors, placeholders, a
  contact on every page, and a CSP check that fails if a new third-party script host is allowed
  without updating the privacy policy); raw-HTML, footer and language-toggle e2e checks; and the
  privacy page in the axe/visual suite.

### Added — search-friendly pages (docs/plans/seo.md, phases 1, 2 and 4)
- Every public page is prerendered to static HTML at build time and hydrated in the browser, so
  search engines, link previews and visitors without JavaScript get the full text.
- Spanish has its own URLs: `/es`, `/es/cotizacion` and `/es/servicios/<servicio>`. The URL decides
  the language; the toggle moves to the same page in the other language. Old `?lang=` links and
  saved choices still lead to the right page. Phones set to Spanish are offered "Ver en español".
- A page per service in both languages (`/services/concrete`, `/es/servicios/concreto`, …). These
  replace the service pop-ups; the copy is the same, ready for the owner's own text and photos.
- Each page has its own title, description, `lang`, and schema.org data (business, page, and for
  services `Service` and breadcrumbs). Canonical URLs, hreflang links, `og:url`, link-preview images
  and `sitemap.xml` are generated once `business.siteUrl` is set.
- Unknown URLs return a real 404 page (English or Spanish) instead of the home page with 200.

### Changed — speed
- The estimate form is its own chunk, preloaded only on the estimate pages; the main script is
  632 KB → 553 KB before compression.
- The header logo is a 160 px, 11 KB PNG instead of the 512 px, 218 KB original.
- Lighthouse, phone profile with network throttling, local production build: home page first paint
  5.7 s → 1.3 s, largest paint 5.7 s → 1.8 s; estimate page largest paint 8.1 s → 7.2 s. SEO 100.

### Changed — file layout cleanup (no behavior change)
- The public form API now lives in `src/worker/appointments/` (`handler.ts`, `db.ts`), next to
  `src/worker/admin/`.
- `FieldMessage` moved to `src/client/components/`, since the wizard and the admin login share it.
- `parseSiteKey` moved to `estimate/submit.ts` with the other API response parsers.
- `tsconfig.node.json` type-checks all of `src/client`, so unit tests can import any client file.
- Removed the unused `public/images/logo-transparent.png` (the original stays in `assets/images/`)
  and the unused `cf-typegen` script.
- `docs/plans/admin-dashboard.md` is now a short design record.

### Changed — Turnstile temporarily off
- Turnstile is optional. With no `TURNSTILE_SITE_KEY`, `/api/config` returns
  `turnstileSiteKey: null`, the form enables Send without a check, and the server skips
  verification. With a site key set, every request must pass (a missing secret fails closed).
  The site key is commented out in `wrangler.jsonc` for now; `.dev.vars` keeps the test keys, so
  local runs and the e2e suite still exercise Turnstile.

### Changed — email temporarily off
- Email to the owner is optional. With no `send_email` binding or no `MAIL_FROM`/`MAIL_TO`, a
  request is saved, the Worker logs `mail_disabled`, and the request stays "Email not sent" so it
  can be sent from the dashboard later. All three are commented out in `wrangler.jsonc` for now.

### Added — owner dashboard
- `/admin`: a phone-first, EN/ES dashboard for the owner, loaded as a separate chunk.
  - Login with the `ADMIN_PASSWORD` Worker secret (set in the Cloudflare dashboard).
  - Requests by status (New, Contacted, Scheduled, Done, Cancelled, All) with counts, and a
    warning when emails were not sent.
  - One-tap Call, plus Text or WhatsApp to match the customer's choice.
  - Request page: status buttons, private notes, a map link, and "send the email again".
- API under `/api/admin/*`: login, logout, session, list (keyset paging), get, update, resend email.
  Signed `__Host-` session cookie, constant-time password check, `ADMIN_LIMITER` rate limit,
  Origin check on writes, and fail-closed when the secret is missing or short.
- Migration `0002_admin.sql`: `status`, `admin_notes`, `updated_at` and a status index.
- `X-Robots-Tag: noindex` for `/admin`.
- Tests: session tokens, routes, every admin API path, shared admin rules, and an e2e owner flow.

### Changed
- README: Email setup now follows Cloudflare's current Email Service dashboard (Email Sending is
  separate from Email Routing).
- The JSON body reader moved to `src/worker/body.ts`, shared by the public and admin APIs.

### Added — website and estimate wizard
- Landing page:
  - hero with the brand scrim
  - 7 service photo cards with detail dialogs, plus a "not sure what you need?" card
  - how it works
  - why us (credentials shown only when real values are configured)
  - Oklahoma weather know-how (red clay, freeze–thaw, hail, heat)
  - service-area cities
  - Facebook / real-reviews band
  - FAQ, final call to action, footer
- Five-step estimate wizard at `/estimate`, one question per screen:
  - photo choices for the work
  - big day buttons instead of a calendar
  - city buttons and ZIP
  - name, auto-formatting phone, and call / text / WhatsApp preference
  - review screen with "Change" buttons
  - sticky Back/Next bar, plain-language errors that scroll into view
  - draft kept for the browser tab, Turnstile, honeypot, and a success screen
- `?service=` pre-selects a trade from its service card.
- EN/ES toggle:
  - order of choice: `?lang=` link → saved choice → browser language
  - Spanish uses "usted" and everyday Mexican terms (tablaroca, banquetas, cocheras, regadera)
  - weekdays are always named, so "Mañana" (tomorrow) is never confused with "En la mañana" (morning)
- Dark/light toggle, dark by default. It is applied before first paint by `public/theme-init.js`
  (an external file, so the CSP needs no inline scripts).
- Mobile: a sticky bottom action bar (Call / Free Estimate), every tap target at least 44 px, root
  text around 19 px, and Atkinson Hyperlegible Next for readability.
- SEO and sharing:
  - JSON-LD `HomeAndConstructionBusiness` generated from `business.ts` at build time
  - Open Graph card, manifest, robots.txt, security.txt
- `public/_headers`: strict CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP,
  and long caching for hashed assets.
- Playwright suite (50 checks):
  - 4 device profiles (320 px iPhone SE, Pixel 7, iPad, 1440 px desktop) × dark/light × EN/ES
  - checks: axe (serious/critical), horizontal overflow, tap-target size, console errors
  - preferences, service-card flow, not-found page
  - a full Spanish booking verified in D1
- Unit tests for the wizard reducer, untrusted draft parsing, response classification, routes,
  language resolution and JSON-LD escaping (46 unit tests total).
- `npm run check` now includes `npm audit` (production dependencies, high severity).

### Changed
- Pinned `@cloudflare/vite-plugin` to 1.x. Version 2.x requires the new `cloudflare.config.ts` and
  no longer reads `wrangler.jsonc`.
- Replaced the deprecated `@cloudflare/vitest-pool-workers`. Handlers take injected dependencies,
  so they are tested in plain Vitest; real D1 is exercised by the e2e booking test.
- The `send_email` binding is locked to a single destination address.

### Fixed (found in the Playwright visual review)
- Header wordmark wrapped and clipped at 320 px. It is now visually hidden there, but kept for
  screen readers.
- The mobile action bar could cover the hero's main button. The hero now has padding for it.
- Floating labels cut off long Spanish text. All fields now use large labels above the box.
- On selected photo cards, the checkmark collided with the label. It is now a badge on the photo.
- The service dialog on short phones left no room for its details. The photo now scrolls with the
  content, and on phones a single main action is shown.
- Numeric `borderRadius` values were multiplied by the theme (pills instead of cards).
- Label-in-name (WCAG 2.5.3) issues on the logo link and EN/ES buttons.
- Spanish nav labels wrapped on desktop. The tablet hero was too dark and bottom-heavy.
- Low-contrast crimson outline text on navy. Outlined buttons now use the steel color.

### Added — foundation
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
