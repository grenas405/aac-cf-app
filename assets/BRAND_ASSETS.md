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
| `hero-okc-home.jpg` | `1344×756` (16:9) | **Primary Homepage Hero.** Upscale Oklahoma City red-brick & stucco home at twilight with warm amber window glow and freshly poured concrete driveway. Home is framed center-right, leaving calmer sky/lawn on the **left third** for white hero headline + crimson CTA button. Apply a subtle left-to-right gradient scrim: `linear-gradient(90deg, rgba(18,32,45,0.86) 0%, rgba(18,32,45,0.45) 52%, rgba(18,32,45,0.12) 100%)`. Use `object-position: 65% center` on mobile. | `Newly remodeled Oklahoma City brick and stucco home at dusk with warm interior lighting and freshly poured concrete driveway` |
| `okc-metro-banner.jpg` | `1344×756` (16:9) | **Service Area / Bottom CTA Banner.** Wide blue-hour Oklahoma City skyline featuring the Devon Energy Center tower, Scissortail Park greenery, and OKC metro neighborhoods beneath a deep midnight-navy sky. Spacious dark upper-left area ideal for `"Proudly Serving the Oklahoma City Metro"` headline + free estimate CTA. | `Oklahoma City skyline at twilight with Devon Energy Center and surrounding metro residential neighborhoods` |

### 2. Trust & About Section (4:3)

| File | Dimensions | Placement & Composition Notes | Suggested `alt` Text |
| :--- | :--- | :--- | :--- |
| `about-team-trust.jpg` | `1152×864` (4:3) | **About Us / Why Choose Us Section.** Lead contractor (unbranded navy polo) and senior craftsman reviewing remodeling blueprints with smiling homeowners inside a sunlit renovated OKC kitchen. Conveys reliability, clear communication, and local craftsmanship. | `All Around Construction project leads reviewing remodeling plans with homeowners inside a newly renovated Oklahoma City kitchen` |

### 3. Specialty Services Grid (All 7 Specialties — Uniform 4:3)

| Specialty | File | Dimensions | Visual Focus | Suggested `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **Concrete** | `service-concrete.jpg` | `1152×864` | Curved broom-finished concrete walkway with smooth picture-frame borders, control joints, patio & steps at an OKC brick home | `Freshly poured residential concrete walkway, patio, and steps at an Oklahoma City brick home` |
| **Stucco** | `service-stucco.jpg` | `1152×864` | Hand-troweled sandstone exterior stucco facade with crisp architectural reveals, dark-framed windows & stone wainscoting | `Custom hand-troweled exterior stucco facade with crisp architectural trim on an Oklahoma City home` |
| **Demo** | `service-demo.jpg` | `1152×864` | Clean, controlled interior gut demolition with exposed framing, swept subfloor, neatly stacked lumber & plastic dust-containment barrier | `Clean controlled interior residential demolition with dust containment and swept subfloor in an Oklahoma City remodel` |
| **Hauls** | `service-hauls.jpg` | `1152×864` | Unbranded midnight-navy heavy-duty pickup & hydraulic dump trailer on protective driveway plywood pads loaded with sorted renovation debris in an OKC brick neighborhood | `Heavy-duty dark navy dump trailer and truck parked on protective driveway pads hauling sorted construction debris in an Oklahoma City neighborhood` |
| **Paint** | `service-paint.jpg` | `1152×864` | Sunlit newly painted OKC living & dining space featuring matte midnight-navy millwork accent wall, crisp satin-white trim & tidy drop cloth | `Freshly painted Oklahoma City living room featuring crisp white trim and a matte navy paneled accent wall` |
| **Sheetrock** | `service-sheetrock.jpg` | `1152×864` | Precision residential sheetrock hanging and smooth tape-and-bed finishing across tall walls and recessed tray ceiling with clean sawhorse & mud pan | `Expert residential sheetrock installation and smooth tape-and-bed drywall finishing in an Oklahoma City home renovation` |
| **Tile** | `service-tile.jpg` | `1152×864` | Luxury remodeled master bath showcasing frameless-glass shower, marble-veined porcelain tile, herringbone niche, hex shower floor & slate floor tiles | `Custom porcelain and herringbone mosaic tile installation in a remodeled Oklahoma City master bathroom shower` |

### 4. Logo, Favicons & Social Sharing Assets

| File | Dimensions | Format | Usage |
| :--- | :--- | :--- | :--- |
| `logo-1.jpg` | `2048×2048` | JPEG (`#12202D` bg) | Original master logo file |
| `logo-transparent.png` | `1024×1024` | PNG (RGBA) | High-res transparent cutout (including clean transparent letter counters) — ideal for dark navbars (`#12202D`), footers, and hero/modal headers |
| `logo-512.png` | `512×512` | PNG (RGBA) | Web-optimized transparent logo for navbar & footer (`height: 56px–72px`) |
| `favicon-32.png` | `32×32` | PNG | Standard browser tab favicon |
| `favicon-192.png` | `192×192` | PNG | Android / PWA manifest icon |
| `apple-touch-icon.png` | `180×180` | PNG | iOS home screen icon |
| `og-social-card.jpg` | `1200×630` | JPEG | Open Graph (`og:image`) & Twitter/SMS link preview card combining `hero-okc-home.jpg` with the crisp brand logo |

---

## Implementation Tips for Cloudflare Pages / Workers

- Place these images in your app's static public directory (e.g., `public/images/` or import via Vite/Astro asset pipeline) and optionally serve modern WebP/AVIF via Cloudflare Images or build-time optimization.
- Use `loading="eager"` and `fetchpriority="high"` on `hero-okc-home.jpg`, and `loading="lazy"` on all service cards, `about-team-trust.jpg`, and `okc-metro-banner.jpg`.
- Because `logo-transparent.png` and `logo-512.png` have crisp white `ALL AROUND` lettering, always place them over `#12202D` (`--brand-navy`) or dark translucent backdrops.
