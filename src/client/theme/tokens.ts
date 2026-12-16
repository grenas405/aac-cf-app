/** Brand palette sampled from logo-1.jpg (see assets/BRAND_ASSETS.md). */
export const brand = {
  navy: '#12202D',
  navyDeep: '#0C1B28',
  navyRaised: '#182B3C',
  steel: '#5D82A3',
  steelLight: '#9DBBD6',
  crimson: '#D81929',
  crimsonHover: '#B51422',
  crimsonLight: '#FF6B76',
  gold: '#EBA029',
  white: '#FFFFFF',
  surfaceWarm: '#F7F8FA',
} as const;

/** Scrim from BRAND_ASSETS.md: keeps white hero text readable over the photo. */
export const heroScrim = {
  desktop:
    'linear-gradient(90deg, rgba(18,32,45,0.88) 0%, rgba(18,32,45,0.55) 52%, rgba(18,32,45,0.12) 100%)',
  /** Tablets: text spans ~75% of the width, so the dark side reaches further. */
  tablet:
    'linear-gradient(90deg, rgba(18,32,45,0.9) 0%, rgba(18,32,45,0.72) 60%, rgba(18,32,45,0.35) 100%)',
  mobile:
    'linear-gradient(180deg, rgba(12,27,40,0.35) 0%, rgba(12,27,40,0.78) 45%, rgba(12,27,40,0.96) 100%)',
} as const;

export const fonts = {
  body: '"Atkinson Hyperlegible Next", "Segoe UI", system-ui, -apple-system, sans-serif',
  display: '"Barlow Condensed", "Arial Narrow", "Segoe UI", system-ui, sans-serif',
} as const;
