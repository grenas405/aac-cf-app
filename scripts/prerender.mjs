// Usage: node scripts/prerender.mjs  (runs after `vite build` and the prerender bundle build)
// Writes a static HTML file for every public page, the 404 pages, the dashboard shell,
// robots.txt and (once a site URL is set) sitemap.xml into dist/client.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = resolve('dist/client');
const BUNDLE = resolve('node_modules/.tmp/prerender/prerender.js');

const { prerenderSite } = await import(pathToFileURL(BUNDLE).href);
const template = await readFile(join(OUT, 'index.html'), 'utf8');
if (!template.includes('<!--app-head-->')) {
  console.error('prerender: dist/client/index.html was already prerendered. Run the full `npm run build`.');
  process.exit(1);
}

// The estimate form is a lazy chunk. Preload it and the chunks it imports (not the main one, which
// the page loads anyway), so they download alongside the main script instead of after it.
const assets = await readdir(join(OUT, 'assets'));
const wizard = assets.find((name) => /^EstimateWizard-[\w-]+\.js$/.test(name));
if (!wizard) {
  console.error('prerender: no EstimateWizard chunk in dist/client/assets');
  process.exit(1);
}
const mainChunk = template.match(/src="\/assets\/([\w-]+\.js)"/)?.[1];
const wizardCode = await readFile(join(OUT, 'assets', wizard), 'utf8');
const imported = [...wizardCode.matchAll(/(?:from|import)\s*"\.\/([\w-]+\.js)"/g)].map((match) => match[1]);
const estimateModules = [wizard, ...new Set(imported)].filter((name) => name !== mainChunk).map((name) => `/assets/${name}`);

const files = prerenderSite(template, { estimateModules });
for (const file of files) {
  const target = join(OUT, file.path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, file.content);
}
console.log(`prerender: wrote ${files.length} files to dist/client`);
