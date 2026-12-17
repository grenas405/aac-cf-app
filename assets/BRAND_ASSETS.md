# All Around Construction — Brand & Visual Asset Guide

Prepared for Cloudflare web app implementation (Claude Code handoff). All image assets live in `assets/images/` and are unified around the brand logo (`logo-1.jpg`), Oklahoma City metro architecture, and high-trust residential remodeling craftsmanship.

---

## Brand Profile

- **Business Name:** All Around Construction
- **Tagline:** Remodeling • Building Dreams
- **Service Area:** Oklahoma City Metro Area (Oklahoma City, Edmond, Norman, Moore, Yukon, Mustang, Midwest City, Nichols Hills, Del City, Bethany)
- **Facebook Page:** https://www.facebook.com/profile.php?id=61557798959721
- **Core Specialties (7):**
  1. **Concrete** — Driveways, patios, walkways, flatwork & steps
  2. **Stucco** — Exterior stucco installation, resurfacing & repair
  3. **Demo** — Clean, controlled interior & structural residential demolition
  4. **Hauls** — Debris removal, renovation haul-off & material hauling
  5. **Paint** — Precision interior & exterior residential painting
  6. **Sheetrock** — Drywall installation, tape-and-bed, texture & smooth finishing
  7. **Tile** — Custom bathroom, shower, kitchen backsplash & porcelain floor tile

---

## Brand Color Palette (Sampled from `logo-1.jpg`)

| Token | Hex | RGB | Recommended Usage |
| :--- | :--- | :--- | :--- |
| `--brand-navy` | `#12202D` | `18, 32, 45` | Primary dark background, navbar, footer, hero gradient scrims, primary headings on light surfaces |
| `--brand-navy-deep` | `#0C1B28` | `12, 27, 40` | Deep footer/header accents, subtle borders on dark surfaces |
| `--brand-steel` | `#5D82A3` | `93, 130, 163` | Secondary brand accents, badges, section eyebrows, subtle borders |
| `--brand-crimson` | `#D81929` | `216, 25, 41` | Primary CTA buttons ("Get a Free Estimate", "Call Now"), trust highlights |
| `--brand-crimson-hover` | `#B51422` | `181, 20, 34` | CTA hover/active state |
| `--brand-gold` | `#EBA029` | `235, 160, 41` | Star ratings, accent dividers, subtle icon highlights |
| `--brand-white` | `#FFFFFF` | `255, 255, 255` | Primary text on dark surfaces, clean card backgrounds |
| `--surface-warm` | `#F7F8FA` | `247, 248, 250` | Alternating light section backgrounds |

---

## Image Asset Inventory (`assets/images/`)

### 1. Hero & Page Banners (16:9 Widescreen)

| File | Dimensions | Placement & Composition Notes | Suggested `alt` Text |
| :--- | :--- | :--- | :--- |
| `hero-okc-home.jpg` | `1344×756` (16:9) | **Primary Homepage Hero.** Candid late-afternoon editorial photo of two crew members finishing a concrete walkway and wood forms outside a classic Oklahoma City red-brick & stucco bungalow on the **right two-thirds**, with Oklahoma red clay soil, oak shade on the **left third** for white hero copy + crimson CTA over `heroScrim`, and the downtown OKC skyline (Devon Energy Center) rising on the distant horizon. Use `object-position: 65% center` on mobile. | `Local Oklahoma City remodeling crew finishing a concrete walkway and wood forms outside a red-brick bungalow with the downtown OKC skyline and Devon Energy Center on the horizon` |
| `okc-metro-banner.jpg` | `1344×756` (16:9) | **Service Area / Bottom CTA Banner.** Wide blue-hour Oklahoma City skyline featuring the Devon Energy Center tower, Scissortail Park greenery, and OKC metro neighborhoods beneath a deep midnight-navy sky. Spacious dark upper-left area ideal for `"Proudly Serving the Oklahoma City Metro"` headline + free estimate CTA. | `Oklahoma City skyline at twilight with Devon Energy Center and surrounding metro residential neighborhoods` |

### 2. Trust & About Section (4:3)

| File | Dimensions | Placement & Composition Notes | Suggested `alt` Text |
| :--- | :--- | :--- | :--- |
| `about-team-trust.jpg` | `1152×864` (4:3) | **Why People Call Us (`WhyUs.tsx`).** Candid documentary shot of four local crew members in practical unbranded workwear actively measuring wood formwork, checking a post with a spirit level, and carrying lumber on an OKC residential job site with red-brick homes and the downtown OKC skyline (Devon Energy Center) clearly visible in the sunlit background. | `Four local All Around Construction crew members building wood framing and checking levels together on a residential job site with the Oklahoma City skyline and Devon Energy Center in the background` |

### 3. Specialty Services Grid (All 7 Specialties — Uniform 4:3)

| Specialty | File | Dimensions | Visual Focus | Suggested `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **Concrete** | `service-concrete.jpg` | `1152×864` | Two concrete finishers in rubber boots hand-troweling and bull-floating freshly poured wet concrete inside staked wood forms with rebar ahead of the pour, Oklahoma red clay soil, red-brick OKC home & distant Devon Tower skyline | `Two concrete finishers hand-troweling and bull-floating freshly poured wet concrete inside wooden forms with rebar at an Oklahoma City brick home with the downtown skyline behind` |
| **Stucco** | `service-stucco.jpg` | `1152×864` | Craftsman on scaffolding hand-troweling fresh sandstone-beige exterior stucco from a steel hawk over raw gray base coat beside a plastic-and-blue-tape masked window, with OKC roofs & distant Devon Tower skyline behind | `Stucco craftsman on scaffolding hand-troweling fresh textured exterior stucco over a base coat beside a masked window, with Oklahoma City roofs and the downtown skyline in the background` |
| **Demo** | `service-demo.jpg` | `1152×864` | Gloved, masked tradesperson in safety glasses using a pry bar to strip interior drywall exposing wood studs, with taped clear plastic dust-containment zip barrier, rolling debris bin, stacked lumber & sunny OKC brick neighborhood outside | `Tradesperson in safety glasses, gloves, and dust mask using a pry bar during controlled interior demolition with a taped plastic dust barrier and rolling debris bin in an Oklahoma City home` |
| **Hauls** | `service-hauls.jpg` | `1152×864` | Crew member in work gloves loading framing lumber and sorted debris into a weathered unbranded dark navy dump trailer on protective plywood driveway pads, hitched to a pickup in an OKC brick neighborhood with the OKC skyline behind | `Crew member loading sorted remodel lumber and debris into a dark navy dump trailer resting on protective plywood driveway pads in an Oklahoma City brick neighborhood with the skyline behind` |
| **Paint** | `service-paint.jpg` | `1152×864` | Sunlit newly painted OKC living & dining space featuring matte midnight-navy millwork accent wall, crisp satin-white trim & tidy drop cloth *(pending active-work swap after image quota reset)* | `Freshly painted Oklahoma City living room featuring crisp white trim and a matte navy paneled accent wall` |
| **Sheetrock** | `service-sheetrock.jpg` | `1152×864` | Precision residential sheetrock hanging and smooth tape-and-bed finishing across tall walls and recessed tray ceiling with clean sawhorse & mud pan *(pending active-work swap after image quota reset)* | `Expert residential sheetrock installation and smooth tape-and-bed drywall finishing in an Oklahoma City home renovation` |
| **Tile** | `service-tile.jpg` | `1152×864` | Tile setter kneeling on a drop cloth pressing a large-format porcelain tile into freshly combed notched-trowel thin-set mortar with plastic tile spacers, leveling clips, notched trowel, blank 5-gallon bucket & yellow grout sponge | `Tile installer kneeling and setting a large porcelain tile into freshly combed thin-set mortar with plastic tile spacers and leveling clips inside an Oklahoma City shower remodel` |

### 4. Logo, Favicons & Social Sharing Assets

| File | Dimensions | Format | Usage |
| :--- | :--- | :--- | :--- |
| `logo-1.jpg` | `2048×2048` | JPEG (`#12202D` bg) | Original master logo file |
| `logo-transparent.png` | `1024×1024` | PNG (RGBA) | High-res transparent cutout (including clean transparent letter counters) — ideal for dark navbars (`#12202D`), footers, and hero/modal headers |
| `logo-512.png` | `512×512` | PNG (RGBA) | Web-optimized transparent logo (`scripts/optimize-images.mjs` also derives `public/images/logo-160.png` for the navbar) |
| `favicon-32.png` | `32×32` | PNG | Standard browser tab favicon |
| `favicon-192.png` | `192×192` | PNG | Android / PWA manifest icon |
| `apple-touch-icon.png` | `180×180` | PNG | iOS home screen icon |
| `og-social-card.jpg` | `1200×630` | JPEG | Open Graph (`og:image`) & Twitter/SMS link preview card combining `hero-okc-home.jpg` with the crisp brand logo |

---

## Implementation Tips for Cloudflare Pages / Workers

- Place these images in your app's static public directory (e.g., `public/images/` or import via Vite/Astro asset pipeline) and optionally serve modern WebP/AVIF via Cloudflare Images or build-time optimization.
- Use `loading="eager"` and `fetchpriority="high"` on `hero-okc-home.jpg`, and `loading="lazy"` on all service cards, `about-team-trust.jpg`, and `okc-metro-banner.jpg`.
- Because `logo-transparent.png` and `logo-512.png` have crisp white `ALL AROUND` lettering, always place them over `#12202D` (`--brand-navy`) or dark translucent backdrops.
