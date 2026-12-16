/** Oklahoma City metro communities offered as one-tap choices in the estimate form. */
export const CITY_IDS = [
  'okc',
  'edmond',
  'norman',
  'moore',
  'yukon',
  'mustang',
  'midwest-city',
  'del-city',
  'bethany',
  'nichols-hills',
  'other',
] as const;

export type CityId = (typeof CITY_IDS)[number];

/** Proper names are the same in English and Spanish; only "other" is translated (see i18n). */
export const CITY_NAMES: Readonly<Record<Exclude<CityId, 'other'>, string>> = {
  okc: 'Oklahoma City',
  edmond: 'Edmond',
  norman: 'Norman',
  moore: 'Moore',
  yukon: 'Yukon',
  mustang: 'Mustang',
  'midwest-city': 'Midwest City',
  'del-city': 'Del City',
  bethany: 'Bethany',
  'nichols-hills': 'Nichols Hills',
};

export const isCityId = (value: unknown): value is CityId =>
  typeof value === 'string' && (CITY_IDS as readonly string[]).includes(value);
