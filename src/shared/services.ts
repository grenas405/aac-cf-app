/** The seven trades All Around Construction offers. Order is display order. */
export const SERVICE_IDS = [
  'concrete',
  'stucco',
  'demo',
  'hauls',
  'paint',
  'sheetrock',
  'tile',
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

/** Base name of the optimized image set in public/images/v (see scripts/optimize-images.mjs). */
export const serviceImage = (id: ServiceId): `service-${ServiceId}` => `service-${id}`;

export const isServiceId = (value: unknown): value is ServiceId =>
  typeof value === 'string' && (SERVICE_IDS as readonly string[]).includes(value);
