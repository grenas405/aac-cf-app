# Plan: privacy policy, terms and conditions, accessibility statement

Status: **steps 2 and 3 built** (see CHANGES.md): routing, page, footer links, head tags and
tests, and drafts of all three documents in English and Spanish, shown as drafts and kept out of
search engines. Not done yet: native-speaker review of the Spanish, the manual accessibility audit,
attorney review and data retention. `policy_version` is built (migration `0003`).

The Review-step consent line is built. It went in before the attorney review, at the owner's
request; its wording should be part of that review.

Decisions made while building:
- Each document has a status per language in `src/shared/legal/docs.ts`: `not_written`, `draft`
  or `reviewed`. Only `reviewed` pages are indexed and in the sitemap. A `not_written` page says
  the translation is coming and links to the other language.
- `LEGAL_VERSION` (the "last updated" date) is one date for all three documents.
- The prerender step renders the legal page directly, and the browser loads it lazily
  (`src/client/pages/legalSlot.ts`): `renderToString` cannot wait for a lazy chunk.
- The language toggle keeps the `#section` in the URL, so the Spanish text must reuse the English
  section ids. A unit test checks this once Spanish text exists.
- The consent line's links open in a new tab and say so. The wizard keeps its answers in
  `sessionStorage` but always reopens at step 1, so a same-tab link would lose the customer's place.
- `policy_version` stores the server's `LEGAL_VERSION` when the request arrives, not a value sent
  by the browser. A visitor who kept the form open across a deploy that changed the text would be
  recorded with the new version; that window is short and rare, and the browser's value could not
  be trusted.
- The draft retention section does not promise a period: nothing deletes requests yet, so it says
  one is being chosen.

Three new public pages, in English and Spanish, linked from the footer and from the estimate form:

| Page | English | Spanish |
| --- | --- | --- |
| Privacy policy | `/privacy` | `/es/privacidad` |
| Terms and conditions | `/terms` | `/es/terminos` |
| Accessibility statement | `/accessibility` | `/es/accesibilidad` |

> **These pages are legal text.** The drafts in this plan describe what the code really does, but
> they are not legal advice. An Oklahoma attorney should read the privacy policy and the terms before
> launch, and a native Spanish speaker should read the Spanish versions (as for `es.ts`).

## What the site actually does with personal data

Each page must describe the site as it is, and nothing more. This is the list the privacy policy is
written from. Checked in the code on 2026-12-18.

| What | Where | Who sees it | Kept for |
| --- | --- | --- | --- |
| Estimate request: services, visit date and time, city, ZIP, street (optional), name, phone, how to reach them (call/text/WhatsApp), language, notes | D1 table `appointments` (`migrations/0001`), Cloudflare | The owner, in `/admin` | **No limit today.** Nothing ever deletes a row. |
| The owner's status and private notes on each request | D1 (`migrations/0002`) | The owner | Same as the request |
| The same request, by email to the owner | Cloudflare Email Sending (`src/worker/mailer.ts`). **Switched off for now.** | The owner's inbox | Up to the owner's mailbox |
| Visitor IP address | Rate limiter keys (`LIMITER`, `ADMIN_LIMITER`), and Cloudflare's own request logs | Cloudflare | Rate-limit window (60 s); Cloudflare's log retention |
| Worker logs | `observability.enabled`. Logs hold event names and request IDs, **no names, phones or addresses** (`src/worker/index.ts`, `appointments/handler.ts`) | The owner, in the Cloudflare dashboard | Cloudflare's log retention |
| Bot check | Cloudflare Turnstile (`src/worker/turnstile.ts`). **Switched off for now.** When on, Cloudflare reads browser signals to tell people from bots | Cloudflare | Cloudflare's terms |
| Language choice | `localStorage` `aac-lang` | Only the visitor's browser | Until cleared |
| Light/dark choice | `localStorage` `aac-mode` | Only the visitor's browser | Until cleared |
| Unsent form draft | `sessionStorage` (`EstimateWizard.tsx`), removed after sending | Only the visitor's browser | Until the tab closes |
| Owner login | `__Host-` session cookie, `HttpOnly; Secure; SameSite=Strict` | Only `/admin` | Session length |

What the site does **not** do, and the policy can say so plainly:

- No analytics, no ad trackers, no Facebook pixel, no third-party fonts (fonts are self-hosted with
  `@fontsource`), no third-party scripts apart from Turnstile when it is on. The CSP in
  `public/_headers` enforces this.
- No cookies for public visitors. **So no cookie banner is needed.** Browser storage holds only
  preferences and the draft, and never leaves the browser.
- No selling or sharing of data for advertising.
- The Facebook link is an ordinary link. Nothing from Facebook loads on the site.

Keep this table in step with the code. If a feature changes it (analytics, Turnstile on, email on,
photo uploads, a new form field), the privacy policy changes in the same pull request. Add this rule
to the README's "Before launch" and to the checklist at the end of this file.

## Decisions

| Topic | Decision | Why |
| --- | --- | --- |
| URLs | One page per document per language, with Spanish slugs, like the service pages. | Same pattern as `/es/servicios/concreto`. The EN/ES toggle and hreflang work with no extra code. |
| Routing | A new `PublicPage` kind: `{ kind: 'legal'; doc: 'privacy' \| 'terms' \| 'accessibility' }` in `src/shared/pages.ts`, added to `PUBLIC_PAGES`. | The prerender step, the sitemap, `parseRoute`, `alternatePath` and the language toggle all read that list, so the pages come with them. |
| Indexing | Indexed and in the sitemap. | Search engines, and people checking the business, expect to find them. They cost nothing. |
| Where the text lives | Not in `en.ts` / `es.ts`. A new folder `src/shared/legal/` with one file per language (`en.ts`, `es.ts`), typed the same way (`Widen<typeof en>`), as structured content: a title, a "last updated" date, and sections of headings, paragraphs and lists. | The dictionaries go into the main chunk. Three long documents in two languages would add roughly 40–60 KB to every page. Structured data (not HTML strings) keeps the rendering accessible and safe. |
| Loading | `LegalPage` is a lazy chunk, like the estimate form. The prerendered legal pages get `<link rel="modulepreload">` for it, the same way `estimateModules` works in `scripts/prerender.mjs`. | The text is in the prerendered HTML, so it shows at once and without JavaScript. React keeps the server HTML until the chunk arrives, then hydrates it. Visitors who never open a legal page never download it. |
| Business facts | The pages read the name, email, phone and `siteUrl` from `src/shared/business.ts`, never hard-coded. | One source of truth, like the rest of the site. |
| A way to contact the business | The privacy policy and the accessibility statement both need one. While `phone` and `email` are `null`, the pages show the Facebook page and the estimate form as the ways to reach the business. The build logs a warning while both are `null`. | Without a contact, a visitor cannot ask about their data or report an accessibility problem. A warning, not a failure, so the site can still be built and tested. |
| Link from the form | The Review step gets one line above Send: "By sending, you agree to our Terms and our Privacy Policy" with both links. No checkbox. | Shows people what happens to their data at the moment they give it. A checkbox adds a step for users who find forms hard, and is not required for this kind of form. The draft is in `sessionStorage`, so following the link and coming back keeps their answers. |
| Text messages | The same line says the business may contact them by the method they chose (call, text or WhatsApp) about this request only. | They pick that method themselves in the Contact step. The owner texts by hand, one customer at a time; this is not a marketing list. If automated or marketing texts are ever added, they need their own consent and an opt-out, and this plan must be revisited. |
| Which version wins | Open question for the owner and the attorney (see below). Default in the drafts: both versions are equally valid. | Most customers read Spanish first. Saying "the English version controls" is common but would undercut the Spanish page. |
| Policy version | A constant `LEGAL_VERSION` (the "last updated" date, e.g. `2027-01-15`). The server stores it with each request in a new column `policy_version` (migration `0003`, additive). The dashboard shows it on the request page. | Shows later which terms and policy a customer saw when they sent a request. Costs one column. |
| Footer | A new row under the divider: Privacy · Terms · Accessibility, next to the copyright line. Links are 48 px tall like the other footer links. | The usual place people look. The estimate page has no footer, so the Review-step line covers it. |
| Head tags | `pageHead()` gets titles and descriptions for the three pages. JSON-LD: `WebPage` only (no `Service`, no `BreadcrumbList` needed). | Same as the other pages. |

## Content outlines

Plain language, short sentences, the same reading level as the rest of the site. Each page starts
with a two- or three-line summary in large text, then the details. "Last updated" at the top.

### Privacy policy

1. **Summary.** We use your information only to answer your estimate request. We don't sell it. The
   site has no ads and no tracking.
2. **Who we are** and how to reach us (from `business.ts`).
3. **What we collect** when you ask for an estimate: the list from the table above, in plain words.
   Why each one is needed (for example, the ZIP to know if we serve your area).
4. **What we don't collect:** no analytics, no tracking cookies, no ad networks.
5. **How we use it:** to contact you about your request by the method you chose, to schedule and
   do the visit, and to keep a record of the job. Not for marketing lists.
6. **Who else handles it:** Cloudflare (hosting, database, email when on, bot check when on), as our
   service provider. Nobody else, unless the law requires it.
7. **Stored in your browser:** language, light/dark and an unsent draft. What they are, that they
   stay on the device, and how to clear them.
8. **How long we keep it:** the period the owner chooses (see open questions). Then it is deleted.
9. **Your choices:** ask what we have about you, ask us to correct or delete it. How to ask, and
   that we answer within 30 days.
10. **Security:** HTTPS everywhere, access limited to the owner with a password, no card or payment
    data collected on the site.
11. **Children:** the site is for adults arranging work on their home; we don't knowingly collect
    data from children under 13.
12. **Changes:** we update the date at the top; big changes are noted on the page.

Oklahoma's consumer data privacy law (SB 546, in force from 1 January 2026) applies to businesses
that handle the data of 100,000 or more Oklahomans a year, or 25,000 and earn most of their income
from selling data. A local contractor is very likely below that, but the attorney should confirm it.
The policy above already gives the rights that law grants, so nothing changes if it does apply.

### Terms and conditions

1. **Summary.** The estimate is free and has no obligation. Any work is agreed in a separate written
   contract.
2. **Using the site:** for arranging estimates; don't misuse the form (spam, false requests).
3. **Estimate requests:** a request is not a booking until we confirm it by phone or message. The
   visit date and time are a preference. We may decline work outside the service area.
4. **Estimates are not contracts:** prices, scope, schedule, permits, warranty and payment are set in
   the written agreement signed before work starts. That agreement wins over anything on the site.
5. **Information on the site:** descriptions and photos are examples. Promotional images are
   illustrations, not photos of finished jobs (true today: see `CHANGES.md`, image commits).
6. **Your information:** give accurate details; see the Privacy Policy.
7. **Contact by your chosen method,** about your request only. You can ask us to stop.
8. **Links to other sites** (Facebook): not ours, their terms apply.
9. **Our content:** the logo, text and images belong to the business.
10. **No warranty for the website itself,** limit of liability for the site (not for the work, which
    the contract covers). Wording from the attorney.
11. **Oklahoma law** governs; courts in Oklahoma County. Wording from the attorney.
12. **Changes** and contact.

Not included on purpose: license numbers, insurance claims or years in business. Those show only
when `business.ts` has them, and the terms page can reuse `licenseNote` and `insured` the same way.

### Accessibility statement

This must only claim what has been checked. Until the manual audit (below) is done, the statement
says the site **aims for** WCAG 2.2 level AA and **partly conforms**.

1. **Our goal:** everyone can ask for an estimate, including people who use a screen reader, a
   keyboard, large text or a phone. Target: WCAG 2.2 level AA.
2. **What we have done** (all true today):
   - Large text (Atkinson Hyperlegible, a font made for low vision), big buttons with at least
     48 px tap targets, one question per screen, pictures for choices instead of typing.
   - English and Spanish on every page, with the right `lang` so screen readers use the right voice.
   - Dark and light modes, with contrast checked in both.
   - A "skip to content" link, headings in order, labelled form fields and error messages.
   - Pages work without JavaScript for reading (the form needs it).
   - Automated checks (axe) on every page, on 4 screen sizes, both modes and both languages, run
     before each release. Checks that pages don't scroll sideways and that tap targets are big enough.
3. **Known limits:**
   - When the bot check (Cloudflare Turnstile) is switched on, it is run by Cloudflare. If it
     blocks you, call or message us instead.
   - Our Facebook page is run by Facebook.
   - Anything the manual audit finds and we haven't fixed yet, listed with a target date.
4. **Other ways to reach us:** phone, text, WhatsApp or email (whatever is set in `business.ts`),
   so nobody has to use the form.
5. **Feedback:** how to report a problem, and that we reply within 5 business days.
6. **How we checked:** automated tests, plus the manual audit and its date.

## Manual accessibility audit (before publishing the statement)

The automated tests catch maybe a third of problems. Before the statement claims anything, do one
pass by hand and record the results in this file:

- Keyboard only: every page and the full estimate form, in both languages. Visible focus, no traps,
  logical order, the "Change" buttons on the Review step return to the right step.
- Screen readers: VoiceOver on iPhone (Safari) and NVDA on Windows (Firefox or Chrome), in English
  and Spanish. Choice buttons, the date picker, the progress bar, error messages and the success
  screen.
- Zoom to 200% and reflow at 320 px wide (400%): no lost content, no sideways scroll.
- Text spacing override (WCAG 1.4.12) and Windows high contrast / forced colors.
- Reduced motion: `Reveal` and other animations respect `prefers-reduced-motion`.
- The owner dashboard is not public, but run the same keyboard and screen reader pass on it.

## Code changes

1. **`src/shared/pages.ts`**: the `legal` page kind, its slugs in both languages, `pagePath` and
   `parsePagePath` cases, and the three pages in `PUBLIC_PAGES` (after the services).
2. **`src/client/routing/routes.ts`**: a `legal` route, and its case in `routePage`.
3. **`src/shared/legal/`**: `types.ts` (section structure), `en.ts`, `es.ts`, `version.ts`
   (`LEGAL_VERSION`). Business facts filled in with `interpolate` or small functions of `business`.
4. **`src/client/pages/LegalPage.tsx`** (lazy): `<h1>`, "last updated" as a `<time>`, sections as
   `<h2>` + paragraphs and real `<ul>` lists, a short table of contents with in-page links for the
   longer documents. Same width and type scale as the service pages.
5. **`src/client/App.tsx`**: render the lazy page, with the footer and the mobile action bar.
6. **`src/shared/seo.ts`** and **`src/shared/i18n/{en,es}.ts`**: titles, descriptions, footer link
   labels, the Review-step line.
7. **`src/client/layout/Footer.tsx`**: the legal links row.
8. **`src/client/estimate/steps/ReviewStep.tsx`**: the consent line with both links.
9. **`scripts/prerender.mjs`** and **`src/client/prerender.tsx`**: preload the legal chunk on the
   legal pages, like `estimateModules`. Log a warning when `business.phone` and `business.email` are
   both `null`.
10. **Request version** (optional but recommended): `migrations/0003_policy_version.sql` adds
    `policy_version TEXT NOT NULL DEFAULT ''`; `insertAppointment` writes `LEGAL_VERSION`; the admin
    request page shows it.
11. **Retention** (once the owner picks a period): a daily Cron Trigger in `wrangler.jsonc` and a
    `scheduled()` handler in `src/worker/index.ts` that deletes requests older than the period.
    Pure function for the cutoff date, tested in Vitest. Plus a "Delete this request" button in the
    dashboard (with a confirm step), so the owner can act on deletion requests without SQL.
12. **README** ("Pages and search engines" table, "Before launch") and **CHANGES.md**.

## Tests

- **Unit (Vitest)**
  - `parsePagePath` / `pagePath` round-trip for the three pages in both languages, and the toggle
    path (`/privacy` ↔ `/es/privacidad`).
  - `pageHead` for each legal page: title, description, canonical and hreflang when `siteUrl` is set.
  - The sitemap includes the six new URLs.
  - `en` and `es` legal content have the same structure (same section count), enforced by the type
    and by a test.
  - The retention cutoff function, if built.
- **Worker**: a new request stores `policy_version`; the scheduled purge deletes only old rows.
- **E2E (Playwright)**
  - Each legal page fetched **without JavaScript** has its `<h1>`, the right `<html lang>`, the
    "last updated" date and its full text.
  - Footer links reach all three pages in both languages; the language toggle keeps the same document.
  - The Review step shows the consent line; following a link and coming back keeps the draft.
  - Add the legal pages to `visual.spec.ts`, so axe, overflow, tap-target and screenshot checks run
    on them on every device, mode and language.
  - No hydration warnings in the console on the legal pages.

## Order of work

1. Owner answers the open questions below (retention period, contact details, which version wins).
2. Routing, content structure, `LegalPage`, footer and head tags, with tests. Placeholder text
   clearly marked "DRAFT – not yet reviewed" on the page, so nothing unreviewed ships by accident.
3. Write the three drafts in English from the outlines above, then Spanish.
4. Manual accessibility audit; fix what it finds; fill in the accessibility statement's "known
   limits" and audit date.
5. Attorney reviews privacy policy and terms; native speaker reviews Spanish.
6. Remove the DRAFT marker, set `LEGAL_VERSION`, add the Review-step line, and the `policy_version`
   migration.
7. Retention purge and dashboard delete button.
8. README and CHANGES.

Steps 2 and 3 need no owner input and can start now.

## Checklist for future changes

When a change touches any of these, update the privacy policy (and `LEGAL_VERSION`) in the same pull
request:

- A new form field, or a new kind of upload (photos).
- Turning on Turnstile or email.
- Any analytics, chat widget, map embed, social embed or other third-party script.
- A new place data is sent (CRM, SMS service, spreadsheet export).
- A change to how long data is kept.

## Open questions

- **How long should requests be kept?** Suggestion: 2 years after the last update, which covers a
  job's warranty period for most small work. Jobs that become contracts are kept with the business's
  own records, outside the site.
- **Which contact details go on the pages?** The privacy policy and accessibility statement need a
  phone or email. Is there a business email to use for privacy and accessibility requests?
- **Which version wins** if English and Spanish differ: both equal (draft default), or English?
- Does the business use any **other service that sees customer data** (a CRM, a scheduling app,
  QuickBooks, a shared spreadsheet)? If requests are copied there, the policy must say so.
- Is there an **attorney** the business already works with for contracts? The terms should match
  the wording in the written contract customers sign.
- Should the **owner dashboard** get a "Delete this request" button now, or only once a customer
  asks?
