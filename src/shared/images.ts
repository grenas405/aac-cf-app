import { OG_IMAGE_HASH, PHOTO_HASHES } from './imageManifest';

export type PhotoName = keyof typeof PHOTO_HASHES;
export type PhotoWidth = 480 | 960 | 1440;
export type PhotoFormat = 'avif' | 'webp' | 'jpg';

/** Content-hashed public path for a responsive photo variant (1-year immutable cache). */
export const photoUrl = (name: PhotoName, width: PhotoWidth, ext: PhotoFormat): string =>
  `/images/v/${name}.${PHOTO_HASHES[name]}-${width}.${ext}`;

export const photoSrcSet = (name: PhotoName, ext: 'avif' | 'webp'): string =>
  `${photoUrl(name, 480, ext)} 480w, ${photoUrl(name, 960, ext)} 960w, ${photoUrl(name, 1440, ext)} 1440w`;

/** Content-hashed Open Graph preview card path. */
export const OG_IMAGE_PATH = `/images/v/og-social-card.${OG_IMAGE_HASH}.jpg`;

/** Preload tag for the homepage hero LCP image, using its content-hashed AVIF set. */
export const heroPreloadTag = (): string =>
  `<link rel="preload" as="image" type="image/avif" href="${photoUrl('hero-okc-home', 960, 'avif')}" imagesrcset="${photoSrcSet('hero-okc-home', 'avif')}" imagesizes="100vw" fetchpriority="high" />`;
