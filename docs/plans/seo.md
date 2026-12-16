# Plan: make the site easier to find in search

Status: **phases 1, 2 and 4 built** (see CHANGES.md and the README's "Pages and search engines").
Phase 3's pages exist with the current copy and are waiting for the owner's text and photos.
Phase 0 and the parts that need a domain (canonical URLs, sitemap, turning off `workers.dev`) wait
for the custom domain.

Decisions made while building:
- Spanish service URLs use Spanish words (`/es/servicios/concreto`), and the Spanish form is
  `/es/cotizacion`.
- `/estimate` is indexed.
- A visitor who saved a language choice is taken to that language's URL (in the browser, before the
  page starts). A phone that is only *set* to Spanish is offered "Ver en español" and never moved.
- The estimate form renders only after hydration: it depends on a saved draft, today's date and
  `?service=`. Its prerendered page carries the title and progress bar.

## Where the site stands today

These were checked on the live site (`aac-cf-app.grenas405.workers.dev`) and in the code.

| Finding | Effect on search |
| --- | --- |
| The HTML the server sends has an empty `<div id="root"></div>`. All text comes from JavaScript. | Google renders JavaScript, but later and less reliably. Bing, link previews and AI search crawlers mostly read only the raw HTML, so to them the page is close to empty apart from the `<head>`. |
| Every unknown path returns **200** with the home page (`/does-not-exist`, and even `/sitemap.xml`). | Search engines see "soft 404s" and duplicate copies of the home page. |
| There is no sitemap. `robots.txt` has no `Sitemap:` line. | Search engines have to find pages on their own. |
| `business.siteUrl` is `null`, so there is no canonical URL, and `og:image` is the relative `/images/og-social-card.jpg`. | Open Graph needs a full URL, so link previews (Facebook, WhatsApp, iMessage) can show no picture. Without a canonical, the `workers.dev` address competes with the future real domain. |
| Spanish has no address of its own. It is chosen by `?lang=es`, a saved choice or the browser language, all on the same URL. | Google indexes one language per URL, so in practice only the English page. Spanish searches ("remodelación Oklahoma City", "contratista OKC") cannot find the Spanish page. |
| `/estimate` has the same title and description as the home page. | Two pages compete for the same query, and the form page shows a weak snippet. |
| All services live on one page, with details in pop-up dialogs. | There is no page that can rank for "stucco repair Oklahoma City" or "concrete driveway Edmond". |
| The business phone, hours and email are `null`, and there is no Google Business Profile link. | For local search, the Business Profile and consistent name, phone and area count for more than anything on the site. |
| The main JavaScript file is 632 KB before compression, and the build warns about its size. | It slows the first visit on phones (Core Web Vitals), especially with no prerendered HTML. |

What is already good: descriptive image file names and alt text, a preloaded hero image in AVIF,
schema.org `HomeAndConstructionBusiness` data, an `<h1>` on each screen, `lang` on the `<html>`
element, `noindex` on `/admin`, and HTTPS with HSTS.

## Phase 0: owner and setup tasks (no code)

These come first because the later phases need their answers.

1. **Custom domain.** Add it to the Worker in Cloudflare (Workers → the Worker → Settings →
   Domains & Routes), then set `business.siteUrl`. Canonical URLs, the sitemap and preview images
   all depend on it.
2. **Fill in `src/shared/business.ts`** with real facts only: phone, email, hours, WhatsApp. The
   site and the structured data then show them automatically.
3. **Google Business Profile** as a service-area business (no street address shown). Use the same
   name, phone and website, list the service cities, choose categories such as "Contractor" and
   "Concrete contractor", and post photos of real jobs. Ask happy customers for reviews there.
   Never post fake or paid reviews.
4. **Google Search Console** and **Bing Webmaster Tools**. Verify the domain with a DNS TXT record
   in Cloudflare, then submit the sitemap once Phase 1 is live.
5. Link the website from the **Facebook page**, and keep the name, phone and city the same
   everywhere the business is listed.

## Phase 1: technical foundation

Goal: every real page arrives as finished HTML with its own title, description and canonical URL.
Unknown paths return a real 404, and search engines get a sitemap.

### Decisions

| Topic | Decision | Why |
| --- | --- | --- |
| Rendering | **Prerender at build time (static HTML)**, not render on every request. A Node script runs after `vite build`. It renders each public route with `react-dom/server`, collects the MUI/Emotion CSS, and writes one HTML file per route into `dist/client/`. `main.tsx` switches from `createRoot` to `hydrateRoot`. | The pages are the same for every visitor, so build once and serve them as static assets. This costs no Worker time and keeps the fastest first paint. |
| Light and dark | No change. The theme already uses CSS variables keyed on `data-color-scheme`, which `theme-init.js` sets before paint. | The prerendered HTML is the same for both modes, so hydration can't mismatch. |
| Browser-only code | Make sure nothing reads `window`, `localStorage` or `matchMedia` while rendering. Today two places do: `Reveal.tsx` decides in its first render whether to hide content, and the language provider reads the URL, storage and browser language. Move those reads into effects. `Reveal` must leave content visible in the prerendered HTML and start the fade only after hydration. The Oklahoma weather widget renders its loading state at build time. | Hydration must produce the same HTML as the prerender, and crawlers must never get text hidden with `opacity: 0`. |
| 404s | Set `assets.not_found_handling` to `"404-page"` and prerender a `404.html`. The Worker serves `/admin` and `/admin/*` from the app shell (add `"/admin*"` to `run_worker_first` and an `ASSETS` binding). | Unknown URLs get a real 404 status, and the dashboard's own routes keep working. |
| Head tags | One pure function, `pageHead(route, language)`, in `src/shared/seo.ts`. It returns the title, description, canonical, `hreflang` alternates, `og:url`, `og:locale` and the JSON-LD for the page. The prerender script and the client both use it, so a navigation inside the app also updates the title. | One source of truth, tested in Vitest like the rest of `src/shared`. |
| Sitemap and robots | Generate `sitemap.xml` (with `xhtml:link` hreflang alternates) and `robots.txt` at build time from the same route list and `business.siteUrl`. `robots.txt` gets `Sitemap: https://<domain>/sitemap.xml`. | Both stay correct whenever a page is added. |
| `workers.dev` | Once the custom domain works, set `"workers_dev": false` and `"preview_urls": false` in `wrangler.jsonc`. Until then, every page's canonical points to the domain. | Keeps one copy of the site in the index. |
| No domain yet | If `business.siteUrl` is `null`, the build skips canonical, `og:url` and the sitemap, and logs a warning. It never writes relative URLs into them. | Better to have no tag than a wrong one. |

### Per-page titles and descriptions (drafts for the owner to approve)

| Page | Title | Description |
| --- | --- | --- |
| `/` | All Around Construction · Remodeling in Oklahoma City | Concrete, stucco, demo, hauling, paint, sheetrock and tile across the OKC metro. Free estimates. Se habla español. |
| `/estimate` | Free Remodeling Estimate in OKC · All Around Construction | Pick your services, city and a visit time in about a minute. We confirm by phone or text. |
| `/es/` | All Around Construction · Remodelación en Oklahoma City | Concreto, estuco, demolición, acarreo, pintura, sheetrock y azulejo en el área de OKC. Cotización gratis. |
| `/es/estimate` | Cotización gratis de remodelación en OKC · All Around Construction | Elija sus servicios, ciudad y horario de visita en un minuto. Le confirmamos por teléfono o texto. |

## Phase 2: a Spanish address

| Topic | Decision | Why |
| --- | --- | --- |
| URLs | Spanish pages live under `/es/` (`/es/`, `/es/estimate`, and later `/es/servicios/...`). English stays at the root. | Each language gets its own indexable URL. A path prefix is the simplest form Google supports, and it needs no second domain. |
| Which language wins | The URL decides the language. The toggle moves between `/` and `/es/` (same page, other language) and still saves the choice. | Search engines and shared links always get the language in the URL. |
| Old links | `?lang=es` is replaced in the browser with the matching `/es/` URL. The canonical already points there. | Old links keep working. |
| No automatic redirect | The server never redirects by browser language. A Spanish-speaking visitor who lands on `/` sees a small "Ver en español" link, and nothing moves on its own. | Automatic redirects can hide one language from crawlers and confuse users. |
| hreflang | Each page lists `en`, `es` and `x-default` (English) alternates, in the `<head>` and in the sitemap. | This tells Google which page to show to which searcher. |
| Admin | Unchanged: `/admin` keeps its toggle and stays `noindex`. | It isn't public. |

## Phase 3: a page for each service

The current pop-up dialogs become real pages, each with its own URL, prerendered in both languages:
`/services/concrete`, `/services/stucco`, … and `/es/servicios/concreto`, …
The "See what is included" buttons become ordinary links to those pages.

Each page has:

- An `<h1>` naming the service and the area, such as "Concrete work in the Oklahoma City metro".
- 200 to 400 words of **real** detail from the owner:
  - typical jobs
  - what is included
  - how the estimate works
  - the cities served
- Photos of the crew's own work, with alt text. The current pictures stay until real ones arrive.
- A button that opens the estimate form with that service already chosen. `estimateHref` already
  supports this.
- `Service` and `BreadcrumbList` structured data.
- Links to two or three related services.

Not planned: a separate page for every city ("Concrete in Moore", "Concrete in Yukon", …). Pages
that differ only by city name count as doorway pages and can hurt the whole site. The service-area
section and the Business Profile cover the cities instead.

This phase needs text and photos from the owner. The pages can go live one service at a time.

## Phase 4: speed

1. Load the estimate wizard with `React.lazy`, like the admin dashboard, so the home page doesn't
   download it until it is needed.
2. Check icon imports and the largest dependencies in the main chunk, using `vite build` with a
   bundle report. Aim to bring the home page's JavaScript under about 250 KB before compression.
3. Measure with Lighthouse here in the container (Chromium is installed), phone profile, before and
   after Phases 1 and 4. Record LCP, CLS, INP (as Total Blocking Time) and the SEO score in this
   file.

### Measured (Lighthouse 12, phone profile, devtools network throttling, local `vite preview`)

`vite preview` serves files uncompressed; Cloudflare compresses them, so real numbers are better.

| Page | Before: first paint · largest paint · TBT · CLS | After: first paint · largest paint · TBT · CLS | SEO |
| --- | --- | --- | --- |
| `/` | 5.7 s · 5.7 s · 0 ms · 0.044 | 1.3 s · 1.8 s · 660 ms · 0.044 | 100 → 100 |
| `/services/tile` | (no such page) | 1.4 s · 1.4 s · 490 ms · 0.03 | 100 |
| `/estimate` | 5.5 s · 8.1 s · 0 ms · 0.029 | 1.4 s · 7.2 s · 460 ms · 0 | 100 → 100 |

The goal of under 250 KB of JavaScript was not reached: the main chunk went from 632 KB to 553 KB.
Most of it is MUI and Emotion. Total Blocking Time rose because the browser now hydrates the
prerendered page. Next steps if speed needs more work: lazy-load sections below the fold, and check
the bundle for unused MUI components.

## Structured data changes

- Add `@id`, `logo`, `telephone`, `openingHoursSpecification` and `priceRange`. Each one is filled
  only from facts in `business.ts`; an empty fact means no field.
- Add `inLanguage` on each page, plus `WebSite` and `WebPage` nodes that point to the business by
  `@id`.
- Don't add `aggregateRating` or `Review` markup for the business's own reviews. Google doesn't
  show stars for reviews a business publishes about itself, and invented ratings break its rules.
- `FAQPage` markup is optional. Google now shows FAQ rich results only for government and health
  sites, so it adds little here.

## Tests

- **Unit (Vitest)**
  - `pageHead` for every route and language: title, description, canonical, hreflang set and
    `og:url`. With no `siteUrl`, it produces no canonical and no `og:url`.
  - Sitemap generation: absolute URLs, hreflang pairs, no `/admin` and no `/api`.
  - Route parsing: `/es/...`, service slugs in both languages, and that `?lang=es` maps to the
    right `/es/` URL.
- **E2E (Playwright)**
  - Fetch each public page **without JavaScript** and check it contains:
    - the `<h1>` text
    - one canonical link
    - hreflang links
    - JSON-LD that parses
    - the right `<html lang>`
  - With JavaScript on, the console shows no hydration warnings.
  - `/does-not-exist` returns 404 with the not-found page. `/admin` and an admin request URL still
    load.
  - `/sitemap.xml` returns XML, and `robots.txt` has the `Sitemap:` line.
  - The language toggle moves between `/` and `/es/` and keeps the user on the same page.
  - The existing axe, overflow, tap-target and visual tests all pass in both languages.

## Order of work

1. Phase 0 tasks (owner). The domain is needed before canonical URLs and the sitemap can go live.
2. `pageHead` and the route list in `src/shared`, with unit tests.
3. Make rendering safe on the server (browser APIs moved into effects), the prerender script, and
   switching to `hydrateRoot`.
4. Real 404s and the admin route through the Worker.
5. Generate the sitemap and robots.txt.
6. `/es/` URLs and the language toggle change.
7. Phase 4 speed work and Lighthouse numbers.
8. Service pages, one at a time as the owner's text and photos arrive.
9. README and CHANGES, then submit the sitemap in Search Console and Bing.

Steps 2 to 7 need no owner input apart from the domain, and can ship before the service pages.

## Open questions

- What is the domain name, and is it already in this Cloudflare account?
- Should the Spanish service URLs use Spanish words (`/es/servicios/concreto`) or the English
  slugs (`/es/services/concrete`)? Spanish words read better to Spanish searchers; English slugs
  are simpler to keep in step.
- Should `/estimate` be indexed? The plan says yes, because "free estimate OKC" is a real search,
  but it can be `noindex` if the owner prefers only the home and service pages to show.
- Can the owner supply photos of finished jobs and a few sentences per service?
