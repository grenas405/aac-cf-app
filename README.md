# All Around Construction — Web App

Bilingual (English / Español) website and free-estimate booking app for **All Around Construction**,
a remodeling contractor serving the Oklahoma City metro: **Concrete · Stucco · Demo · Hauls · Paint ·
Sheetrock · Tile**.

Built for people who are not comfortable with technology: big text, big buttons, one question per
screen, photo choices instead of typing, and Spanish written for customers from rural Mexico.

- **Runs on** Cloudflare Workers (static assets + a small API), D1 database, Turnstile, Email Service
  (Email Sending)
- **UI** React 19 + Material UI 9, dark mode by default with a light toggle, EN/ES toggle
- **Search-friendly**: every public page is prerendered to static HTML at build time, in English
  (`/`) and Spanish (`/es`), with its own title, description and schema.org data
- **No classes, no globals**: small pure functions; side effects only at the edges; errors are values

---

## Before launch — fill in the real business details

Everything the site says about the business lives in **one file**: `src/shared/business.ts`.
Empty values are simply **not shown** (no fake phone numbers, reviews, licenses or years).

| Field | What happens when it is set |
| --- | --- |
| `phone` (10 digits) | "Call" buttons appear in the header, hero, mobile bar, wizard and footer |
| `whatsapp` (10 digits) | WhatsApp button appears in the mobile action bar |
| `email`, `hours` | Shown in the footer |
| `insured`, `yearsInBusiness`, `licenseNote` | Trust badges in "Why people call us" |
| `reviews` | A reviews section replaces the "See our latest work on Facebook" band. **Real reviews only.** |
| `siteUrl` | The site's own address, e.g. `https://example.com`. Turns on canonical URLs, hreflang links, `og:url`, link-preview images and `sitemap.xml` (plus its line in `robots.txt`). Until it is set, the build leaves those out rather than write relative URLs. |

Also review the marketing copy in `src/shared/i18n/en.ts` and `es.ts` for accuracy, and have a
**native Spanish speaker** read `es.ts` before launch.

**Legal pages** (`/privacy`, `/terms`, `/accessibility`, and `/es/privacidad`, `/es/terminos`,
`/es/accesibilidad`) are **drafts**. Each shows a draft notice and is kept out of search engines
until its status in `src/shared/legal/docs.ts` is `reviewed`. Before that: an Oklahoma attorney
reviews the privacy policy and terms, a native speaker reads the Spanish text, and the manual
accessibility check is done (see `docs/plans/legal-pages.md`). The text is in
`src/shared/legal/content/`. **When a change adds a form field, a third-party script, analytics, an
email or SMS service, or changes how long data is kept, update the privacy policy in both
languages and `LEGAL_VERSION` in the same change.** Any change to the legal text or the form's
consent line also needs a new `LEGAL_VERSION`: `tests/unit/legal-version.test.ts` fails until it
has one, and prints the line to add to its version history.

## Run it locally

```sh
npm install
npm run db:migrate:local      # create the local D1 table
npm run dev                   # http://localhost:5173 (Worker + site together)
```

`.dev.vars` (not committed) holds local values: Cloudflare's always-pass Turnstile test keys (they
override the real site key in `wrangler.jsonc`, which does not work on localhost) and a local
owner-dashboard password. Create it from the example:

```sh
cp .dev.vars.example .dev.vars
```

The owner dashboard is at http://localhost:5173/admin (password: `ADMIN_PASSWORD` in `.dev.vars`).

The dev server renders pages in the browser only. To see the prerendered HTML that search engines get,
with real 404s, run the production build locally: `npm run preview` (http://localhost:4173).

## Checks

```sh
npm run check       # typecheck + lint + unit tests + npm audit
npm run test:e2e    # Playwright: 4 devices × dark/light × EN/ES, a11y (axe), overflow,
                    # tap-target size, console errors, and a full Spanish booking into D1
```

Full-page screenshots for visual review land in `test-results/visual/`.
The first run needs the browser: `npx playwright install chromium`.

## Deploy (Cloudflare)

### How it deploys: every push to `main` goes live

Cloudflare **Workers Builds** is connected to this GitHub repository (the `aac-cf-app` Worker →
**Settings** → **Build configuration**). On every push to `main` it runs:

| Step | Command |
| --- | --- |
| Build | `npm run build` |
| Deploy | `npx wrangler d1 migrations apply aac-appointments --remote && npx wrangler deploy` |

What that means:

- **`main` is the live site.** Anything pushed to `main` is public about a minute later. Run
  `npm run check` and `npm run test:e2e` before pushing.
- **Database migrations run first, on their own.** Only migrations that have not run yet are
  applied. Because of `&&`, if a migration fails, the deploy is skipped and the site keeps running
  the previous version; the build log in the Worker's dashboard shows why. Pushes to other branches
  do not run the migrations.
- **Migrations must only add things** (new tables, or new columns with a default). They run while
  the previous version of the code is still answering visitors, so renaming or removing a column
  would break the live site until the deploy finishes. To rename or remove one: add the new column,
  deploy code that uses it, and remove the old one in a later migration.
- **Never edit a migration that has already run.** Wrangler records migrations by file name and
  will not run a changed file again. Add a new numbered file instead.

To deploy by hand instead (for example, if builds are switched off), run the same two steps:
`npm run db:migrate:remote && npm run deploy`. Code that needs a migration must never go live before
it. (For `0003_policy_version.sql` there is a safety net: requests are still saved, without the
policy version, and the Worker logs `policy_version_column_missing` until the migration runs.)

### First-time setup

1. **Database**: `npx wrangler d1 create aac-appointments`, put the printed `database_id` into
   `wrangler.jsonc`, then run `npm run db:migrate:remote`. After this, the deploy command keeps the
   database up to date.
2. **Turnstile** (bot check on the estimate form). **Currently switched off**: with no
   `TURNSTILE_SITE_KEY`, the form sends without a check; the rate limit and honeypot still apply.
   To switch it on:
   1. In the Cloudflare dashboard, create a Turnstile widget. Under **Hostnames**, add every
      address the site is opened at (for example `aac-cf-app.<subdomain>.workers.dev` and your
      own domain).
   2. Put the widget's **Site Key** in `wrangler.jsonc` as `"TURNSTILE_SITE_KEY"` (the line is
      there, commented out).
   3. Set the same widget's **Secret Key** as the `TURNSTILE_SECRET_KEY` secret (Worker →
      **Settings** → **Variables and Secrets**, Type **Secret**). The two keys must come from the
      same widget, or every request fails with "We could not confirm you are a person".
3. **Email** (Cloudflare dashboard). **Currently switched off**: `MAIL_FROM`, `MAIL_TO` and the
   `send_email` block are commented out in `wrangler.jsonc`. Requests are still saved, show as
   "Email not sent" in the owner dashboard, and can be sent from there once email is on. To switch
   it on, follow the steps below, then restore those three settings. The Worker only ever emails the owner's verified inbox, which
   works on the Workers Free plan at no cost. Your domain must use Cloudflare DNS.
   1. **Verify the owner's inbox**: **Compute** → **Email Service** → **Email Routing** →
      **Destination Addresses**. Add the inbox where new requests should arrive, then open the email
      Cloudflare sends there and click **Verify email address**. On the free plan, the Worker can
      send only to verified addresses.
   2. **Set the domain up to send**: **Compute** → **Email Service** → **Email Sending** →
      **Onboard Domain**. Pick your domain, review the DNS records, then click **Done**. Email
      Sending is separate from Email Routing; onboarding only Email Routing does not allow sending.
      Cloudflare adds these records itself:
      - `cf-bounce.<your-domain>`: MX and SPF records, for bounced mail.
      - `cf-bounce._domainkey.<your-domain>`: a DKIM key.
      - `_dmarc.<your-domain>`: `v=DMARC1; p=reject;`, only if you have no DMARC record yet. If
        something else sends mail as your domain (Google Workspace, a newsletter tool), check that it
        still works afterwards, because this policy can make receivers reject its mail.
   3. **Check the records**: **Email Sending** → **Settings** → **DNS records**. Each record should
      show **Locked** or **Unlocked**; either means it is set up. This usually takes 5–15 minutes, and
      can take up to 24 hours.
   4. **Fill in `wrangler.jsonc`**:
      - `MAIL_FROM`: the sender, for example `estimates@<your-domain>`. It must be on the domain from
        step 2, but it does not need to be a real mailbox.
      - `MAIL_TO`: the inbox you verified in step 1.
      - `destination_address` in the `send_email` block: the same verified inbox. This keeps the
        Worker from ever emailing anyone else.

   You only need **Onboard Domain** under **Email Routing** to *receive* mail at your domain (for
   example, forwarding `info@<your-domain>` to Gmail); the Worker does not need it. If your domain
   already gets its mail from another provider, skip it, because it replaces that provider's MX
   records.
4. **Deploy**: connect the repository in the Worker's **Settings** → **Build configuration**, with the build and
   deploy commands above, and push to `main`. (By hand: `npm run db:migrate:remote && npm run deploy`.)
5. **Owner dashboard** (Cloudflare dashboard). It stays switched off until its password is set.
   1. Open the **aac-cf-app** Worker, then **Settings** → **Variables and Secrets** → **Add**.
   2. **Type**: **Secret** (not Text). **Variable name**: `ADMIN_PASSWORD`. **Value**: a password of
      at least 16 characters; let a password manager generate and keep it. Save it; the Worker
      picks it up right away.

      Use **Secret**, not **Text**: a Text variable is shown in the dashboard, and the next
      deploy removes it because it is not in `wrangler.jsonc`.
   3. Open `https://<your-domain>/admin` and log in.

   To log out every device (for example, after losing a phone), change the secret's value.
   The database changes the dashboard needs are migrations, applied by the deploy command.

After deploying, submit a test estimate. Leads are always saved in D1 first. If an email fails,
the request is not lost: it stays with `notified = 0`, and the **Logs** tab of the `aac-cf-app` Worker in
the dashboard shows a `notify_failed` event (with the request ID only). Check these first:

- `MAIL_TO` is not a verified inbox (step 3.1), or does not match `destination_address`.
- Email Sending is not set up yet (step 3.2), or `MAIL_FROM` is not on that domain.
- The DNS records are not ready yet (step 3.3).

To see recent requests:

```sh
npx wrangler d1 execute aac-appointments --remote \
  --command "SELECT created_at, name, phone, services, visit_date, language, notified FROM appointments ORDER BY created_at DESC LIMIT 20"
```

## Pages and search engines

| Page | English | Spanish |
| --- | --- | --- |
| Home | `/` | `/es` |
| Estimate form | `/estimate` | `/es/cotizacion` |
| Each service | `/services/concrete`, `/services/stucco`, `/services/demolition`, `/services/hauling`, `/services/painting`, `/services/sheetrock`, `/services/tile` | `/es/servicios/concreto`, `/es/servicios/estuco`, `/es/servicios/demolicion`, `/es/servicios/acarreo`, `/es/servicios/pintura`, `/es/servicios/tablaroca`, `/es/servicios/azulejo` |
| Privacy policy, terms, accessibility (drafts, `noindex` until reviewed) | `/privacy`, `/terms`, `/accessibility` | `/es/privacidad`, `/es/terminos`, `/es/accesibilidad` |

- **The URL decides the language.** The EN/ES toggle moves to the same page in the other language
  and saves the choice; a returning visitor who chose Spanish is taken to the Spanish URL. Old
  `?lang=es` links still work. A phone set to Spanish that lands on an English page is *offered*
  "Ver en español", never redirected, so search engines and shared links keep the page they asked for.
- **Prerendering**: `npm run build` runs `vite build`, then a second build of
  `src/client/prerender.tsx` for Node, then `scripts/prerender.mjs`, which writes one HTML file per
  page into `dist/client` (plus `404.html`, `es/404.html`, the dashboard shell `admin.html` and
  `robots.txt`). The browser then *hydrates* that HTML. Rule for components: don't read `window`,
  storage or today's date while rendering; use an effect or `useHydrated()` (`src/client/ssr.ts`).
- **Real 404s**: `assets.not_found_handling` is `"404-page"`, so unknown URLs get the not-found page
  with a 404 status. `/admin/requests/<id>` has no file; the Worker serves the dashboard shell.
- **Head tags** come from one pure function, `pageHead()` in `src/shared/seo.ts`, used by the
  prerender step and by the app after in-app navigation.
- To add a public page: add it to `PUBLIC_PAGES` and `pagePath()` in `src/shared/pages.ts`, give
  it a title and description in `pageHead()`, and render it in `App.tsx`.

## How the code is organized

```
src/shared/   Pure logic used by both browser and Worker (single source of truth)
  appointment.ts   validation (allowlists, per-field error codes) — same rules client & server
  business.ts      business facts (placeholders)       i18n/      EN + ES dictionaries
  pages.ts         public page URLs in EN and ES       seo.ts     <head> tags, JSON-LD, sitemap
  phone.ts dates.ts services.ts cities.ts result.ts
src/worker/   Cloudflare Worker — only /api/* and /admin/* reach it
  index.ts         wires real side effects into the pure handler
  appointments/    public form API: handler.ts (rate limit → type/size → JSON → honeypot →
                   Turnstile → validate → D1 → email), db.ts
  admin/           owner dashboard API: session.ts (signed cookie), handlers.ts, db.ts
  http.ts router.ts body.ts turnstile.ts mime.ts mailer.ts
src/client/   React + MUI app
  sections/ (landing page)   pages/ (service and not-found pages)   estimate/ (wizard + pure reducer)
  layout/   theme/   prefs/   routing/   Root.tsx (whole app)   ssr.ts (prerender helpers)
  prerender.tsx    build-time entry that renders every public page to HTML
  admin/           owner dashboard at /admin (separate chunk, loaded only there)
  estimate/success/  "request sent" cartoon: SVG + anime.js (separate chunk, fetched on the
                   review step); timings in storyboard.ts (see docs/plans/success-animation.md)
scripts/      prerender.mjs (writes the HTML files)   optimize-images.mjs
migrations/   D1 schema       public/_headers   security headers (CSP, HSTS, …)
tests/unit, tests/worker (Vitest)   tests/e2e (Playwright)
```

## Security notes (OWASP)

- **Input validation**: allowlists for every choice, plus length limits, control-character
  stripping, and US phone and ZIP rules. The same validator runs in the browser and on the server.
- **Injection**:
  - SQL uses D1 prepared statements only.
  - Email header values are stripped of line breaks, and the email body is plain text.
  - JSON-LD is escaped.
  - Raw HTML is banned by lint (`dangerouslySetInnerHTML`, `eval`).
- **Abuse**: Turnstile is verified server-side, plus a per-IP rate limit (5 per minute), a honeypot
  field, and an 8 KB body limit.
- **Headers**:
  - Strict CSP with no inline scripts. `style-src 'unsafe-inline'` is required by MUI/Emotion — a
    documented trade-off.
  - HSTS, `frame-ancestors 'none'`, `nosniff`, a restrictive Permissions-Policy, and COOP.
- **Errors**: API responses are generic RFC 9457 problem JSON. Logs contain event names and IDs
  only, never names, phones or addresses.
- **Secrets**: only public values are in `wrangler.jsonc`. The Turnstile secret and
  `ADMIN_PASSWORD` are Worker secrets, and the email binding is locked to one recipient.
- **Owner dashboard** (`/admin`, `/api/admin/*`):
  - Off (503) unless `ADMIN_PASSWORD` is set and at least 16 characters long.
  - The password is checked in constant time. Wrong passwords wait 1 second, and login is limited
    to 5 tries per minute per IP (`ADMIN_LIMITER`).
  - The session is a signed cookie (HMAC-SHA256 keyed by the password, 12 hours):
    `__Host-` prefix, `HttpOnly`, `Secure`, `SameSite=Strict`. There is no session table; changing
    the password ends every session.
  - Writes also require an `Origin` header matching the site (a second CSRF layer).
  - Customer details are returned only with a valid session, always `Cache-Control: no-store`.
    Pages under `/admin` send `X-Robots-Tag: noindex`.
  - Optional extra layer: put `/admin*` and `/api/admin/*` behind Cloudflare Access (Zero Trust)
    with an email one-time code. It needs no code change.
