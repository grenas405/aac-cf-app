/**
 * Single source of truth for business facts shown on the site.
 *
 * !! PLACEHOLDERS !!  Fields set to `null` / empty are NOT rendered by the UI.
 * Fill them in with real, verifiable details only — never invent reviews,
 * licenses, or years in business.
 */
export type Review = {
  readonly author: string;
  readonly city: string;
  readonly quote: { readonly en: string; readonly es: string };
};

export type Business = {
  readonly name: string;
  /** Public site origin, e.g. "https://allaroundconstructionokc.com". Used for canonical/OG URLs. */
  readonly siteUrl: string | null;
  readonly tagline: { readonly en: string; readonly es: string };
  readonly facebookUrl: string;
  /** 10 digits, e.g. "4055550123". null until the real number is provided. */
  readonly phone: string | null;
  /** WhatsApp number (10 US digits) if the business uses it. */
  readonly whatsapp: string | null;
  readonly email: string | null;
  readonly hours: { readonly en: string; readonly es: string } | null;
  readonly licenseNote: { readonly en: string; readonly es: string } | null;
  readonly insured: boolean;
  readonly yearsInBusiness: number | null;
  readonly reviews: readonly Review[];
  /** How many days ahead customers may pick a visit date. */
  readonly bookingDaysAhead: number;
};

export const business: Business = {
  name: 'All Around Construction',
  siteUrl: null,
  tagline: { en: 'Remodeling • Building Dreams', es: 'Remodelación • Construyendo Sueños' },
  facebookUrl: 'https://www.facebook.com/profile.php?id=61557798959721',
  phone: null,
  whatsapp: null,
  email: null,
  hours: null,
  licenseNote: null,
  insured: false,
  yearsInBusiness: null,
  reviews: [],
  bookingDaysAhead: 14,
};
