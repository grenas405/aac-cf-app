// Usage: node scripts/optimize-images.mjs <srcDir> <outDir>
// Produces AVIF + WebP at several widths for photos, and copies logos/icons untouched.
import { mkdir, readdir, copyFile } from 'node:fs/promises';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const WIDTHS = [480, 960, 1440];
const LOGO_SMALL = 160;
const PHOTO = /^(hero|okc|about|service)-.*\.jpg$/;
const COPY = /^(logo-512|favicon-.*|apple-touch-icon|og-social-card)\.(png|jpg)$/;

const [src, out] = process.argv.slice(2);
if (!src || !out) {
  console.error('usage: optimize-images.mjs <srcDir> <outDir>');
  process.exit(2);
}

await mkdir(out, { recursive: true });
for (const file of await readdir(src)) {
  const { name } = parse(file);
  if (COPY.test(file)) {
    await copyFile(join(src, file), join(out, file));
    // The header shows the badge at 52 px: a 160 px palette PNG is sharp at 3x and 1/20 the size
    // (smaller than WebP for this flat artwork).
    if (name === 'logo-512') {
      await sharp(join(src, file)).resize({ width: LOGO_SMALL }).png({ compressionLevel: 9, palette: true }).toFile(join(out, `logo-${LOGO_SMALL}.png`));
    }
  } else if (PHOTO.test(file)) {
    const meta = await sharp(join(src, file)).metadata();
    for (const w of WIDTHS.filter((x) => x <= (meta.width ?? x))) {
      const base = sharp(join(src, file)).resize({ width: w });
      await base.clone().avif({ quality: 62 }).toFile(join(out, `${name}-${w}.avif`));
      await base.clone().webp({ quality: 84 }).toFile(join(out, `${name}-${w}.webp`));
    }
    await sharp(join(src, file)).resize({ width: 960 }).jpeg({ quality: 86 }).toFile(join(out, `${name}-960.jpg`));
  }
}
console.log('images optimized →', out);
