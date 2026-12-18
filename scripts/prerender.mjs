// Usage: node scripts/prerender.mjs  (runs after `vite build` and the prerender bundle build)
// Writes a static HTML file for every public page, the 404 pages, the dashboard shell,
// robots.txt and (once a site URL is set) sitemap.xml into dist/client.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = resolve('dist/client');
const BUNDLE = resolve('node_modules/.tmp/prerender/prerender.js');

const { buildWarnings, prerenderSite } = await import(pathToFileURL(BUNDLE).href);
const template = await readFile(join(OUT, 'index.html'), 'utf8');
if (!template.includes('<!--app-head-->')) {
  console.error('prerender: dist/client/index.html was already prerendered. Run the full `npm run build`.');
  process.exit(1);
}

// The estimate form and the legal pages are lazy chunks. On their own pages, preload the chunk and
// the chunks it imports (not the main one, which the page loads anyway), so they download alongside
// the main script instead of after it.
const assets = await readdir(join(OUT, 'assets'));
const mainChunk = template.match(/src="\/assets\/([\w-]+\.js)"/)?.[1];
const lazyChunk = async (name) => {
  const file = assets.find((asset) => new RegExp(`^${name}-[\\w-]+\\.js$`).test(asset));
  if (!file) {
    console.error(`prerender: no ${name} chunk in dist/client/assets`);
    process.exit(1);
  }
  const code = await readFile(join(OUT, 'assets', file), 'utf8');
  const imported = [...code.matchAll(/(?:from|import)\s*"\.\/([\w-]+\.js)"/g)].map((match) => match[1]);
  return [file, ...new Set(imported)].filter((asset) => asset !== mainChunk).map((asset) => `/assets/${asset}`);
};
const estimateModules = await lazyChunk('EstimateWizard');
const legalModules = await lazyChunk('LegalPage');

for (const warning of buildWarnings()) console.warn(`prerender: warning: ${warning}`);

const files = prerenderSite(template, { estimateModules, legalModules });
for (const file of files) {
  const target = join(OUT, file.path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, file.content);
}
console.log(`prerender: wrote ${files.length} files to dist/client`);
