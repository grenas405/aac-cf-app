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
| `hero-okc-home.jpg` | `1440×810` (16:9) | **Primary Homepage Hero (Zero People).** Commercial golden-hour promotional ad framed on the **right two-thirds**: gleaming midnight-navy All Around Construction heavy-duty pickup truck & matching branded enclosed trailer parked at a remodeled OKC brick & stucco home, with the sunlit **downtown OKC skyline (Devon Energy Center)** clearly visible in the upper-right sky and shaded oak foliage on the **left third** for crisp white headline + crimson CTA over `heroScrim`. Use `object-position: 65% center` on mobile. | `All Around Construction midnight-navy work truck and branded enclosed trailer parked at a remodeled Oklahoma City brick and stucco home with the downtown OKC skyline and Devon Energy Center behind` |
| `okc-metro-banner.jpg` | `1440×810` (16:9) | **Service Area Banner (Zero People).** Wide blue-hour commercial panorama overlooking the illuminated Oklahoma City skyline (Devon Energy Center, First National, Scissortail Park) with a gleaming midnight-navy All Around Construction pickup truck & enclosed trailer in the lower-right foreground and deep midnight-navy sky across the upper-left for white headline + city chips. | `All Around Construction midnight-navy work truck and branded enclosed trailer overlooking the illuminated Oklahoma City skyline and Devon Energy Center at dusk` |

### 2. Trust & About Section (4:3)

| File | Dimensions | Placement & Composition Notes | Suggested `alt` Text |
| :--- | :--- | :--- | :--- |
| `about-team-trust.jpg` | `1440×1080` (4:3) | **Why People Call Us (`WhyUs.tsx`, Zero People).** Industry-standard commercial fleet & equipment showcase: matched midnight-navy All Around Construction pickup truck, hydraulic dump trailer, and enclosed work trailer alongside organized pro equipment (laser level on tripod, miter saw station, rolling tool chest, kiln-dried lumber, safety cones) with OKC red-brick rooftops and the downtown OKC skyline (Devon Energy Center) in the sunlit background. | `All Around Construction midnight-navy pickup truck, branded hydraulic dump trailer, enclosed work trailer, and organized commercial remodeling equipment staged with the Oklahoma City skyline and Devon Energy Center behind` |

### 3. Specialty Services Grid (All 7 Specialties — Uniform 4:3)

| Specialty | File | Dimensions | Visual Focus | Suggested `alt` Text |
| :--- | :--- | :--- | :--- | :--- |
| **Concrete** | `service-concrete.jpg` | `1440×1080` | Zero-people commercial ad: broom-finished curved concrete walkway & patio with picture-frame borders, tied steel rebar bay over gravel, bull float & trowels on kneeling board, branded navy All Around Construction pickup & yard sign, OKC brick home, Devon Tower skyline, plus bottom-right circular logo medallion | `Broom-finished residential concrete patio and curved walkway with wood forms, steel rebar grid, concrete finishing tools, and an All Around Construction branded truck and yard sign in Oklahoma City with the skyline behind` |
| **Stucco** | `service-stucco.jpg` | `1440×1080` | Zero-people commercial ad: hand-troweled sandstone exterior stucco transitioning from raw gray base coat with architectural reveals, plastic-masked window, aluminum scaffold with loaded hawk & trowel, branded navy pickup & yard sign, Devon Tower skyline, plus bottom-right circular logo medallion | `Hand-troweled sandstone exterior stucco wall with architectural reveals, aluminum scaffolding holding a stucco hawk and trowel, and an All Around Construction branded truck and yard sign with the Oklahoma City skyline behind` |
| **Demo** | `service-demo.jpg` | `1440×1080` | Zero-people commercial ad: clean exposed wood stud framing, taut clear zip-wall dust barrier protecting hardwood hallway, stacked lumber, drywall debris cart, pry bar/reciprocating saw/sledgehammer, branded navy rolling job box, OKC skyline through window, plus bottom-right circular logo medallion | `Clean interior residential demolition with exposed wood stud framing, plastic zip-wall dust barrier, neatly stacked lumber, demolition tools, and an All Around Construction rolling tool chest with the Oklahoma City skyline outside` |
| **Hauls** | `service-hauls.jpg` | `1440×1080` | Zero-people commercial fleet ad: gleaming midnight-navy All Around Construction dually pickup & branded hydraulic dump trailer loaded with sorted lumber, debris bags & concrete slabs on protective driveway plywood pads in an OKC brick neighborhood with Devon Tower skyline, plus bottom-right circular logo medallion | `All Around Construction midnight-navy pickup truck and branded hydraulic dump trailer loaded with sorted remodel debris on protective driveway plywood pads in an Oklahoma City brick neighborhood with the skyline behind` |
| **Paint** | `service-paint.jpg` | `1440×1080` | Zero-people commercial ad: sunlit OKC living room mid-paint with matte navy paneled accent wall meeting white primer & crisp blue painter's tape, commercial airless sprayer, step ladder, sash brushes, roller tray, canvas drop cloths, branded navy bucket, plus bottom-right circular logo medallion | `Sunlit Oklahoma City living room mid-paint with a matte navy paneled accent wall, crisp painter tape lines, airless paint sprayer, brushes, canvas drop cloths, and an All Around Construction branded paint bucket` |
| **Sheetrock** | `service-sheetrock.jpg` | `1440×1080` | Zero-people commercial ad: newly hung sheetrock walls & recessed tray ceiling with smooth feathered joint compound seams, work platform with stainless mud pan, graduated taping knives, sanding pole, screw gun, branded navy rolling tool chest, OKC skyline outside window, plus bottom-right circular logo medallion | `Residential sheetrock walls and recessed tray ceiling with smooth feathered joint compound seams, stainless drywall mud pan, taping knives, and an All Around Construction rolling tool chest in an Oklahoma City remodel` |
| **Tile** | `service-tile.jpg` | `1440×1080` | Zero-people commercial ad: marble-veined porcelain shower wall tiles with red/white leveling clips, spacers, combed notched-trowel thin-set ridges, tabletop wet tile saw, notched trowel, cut tiles, yellow sponge, branded navy 5-gal bucket & pro tool case, plus bottom-right circular logo medallion | `Marble-veined porcelain shower wall tile with leveling clips, spacers, freshly combed thin-set mortar ridges, wet tile saw, notched trowel, and All Around Construction branded tile bucket and tool case` |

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
