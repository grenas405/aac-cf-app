import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';

type Props = {
  /** Base name produced by scripts/optimize-images.mjs, e.g. "service-tile". */
  readonly name: string;
  readonly alt: string;
  /** Media-condition sizes hint for the browser, e.g. "(min-width: 900px) 33vw, 100vw". */
  readonly sizes: string;
  readonly priority?: boolean;
  readonly sx?: SxProps<Theme>;
  readonly width?: number;
  readonly height?: number;
};

const srcSet = (name: string, ext: 'avif' | 'webp'): string =>
  `/images/${name}-480.${ext} 480w, /images/${name}-960.${ext} 960w, /images/${name}-1440.${ext} 1440w`;

/** AVIF → WebP → JPEG fallback. Lazy by default; `priority` for the hero (LCP). */
export const ResponsiveImage = ({ name, alt, sizes, priority = false, sx, width = 960, height = 720 }: Props) => (
  <picture>
    <source type="image/avif" srcSet={srcSet(name, 'avif')} sizes={sizes} />
    <source type="image/webp" srcSet={srcSet(name, 'webp')} sizes={sizes} />
    <Box
      component="img"
      src={`/images/${name}-960.jpg`}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding={priority ? 'sync' : 'async'}
      sx={{ width: '100%', height: 'auto', objectFit: 'cover', ...sx } as SxProps<Theme>}
    />
  </picture>
);
