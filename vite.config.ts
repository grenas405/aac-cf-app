import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import { business } from './src/shared/business';
import { heroPreloadTag } from './src/shared/images';
import { pageHead, renderHeadTags } from './src/shared/seo';

/**
 * Fill index.html's head block with the English home page's tags. scripts/prerender.mjs later
 * replaces the block on each prerendered page, so the markers stay in the output.
 */
const businessHtml = (): Plugin => ({
  name: 'aac-business-html',
  transformIndexHtml: (html) =>
    html
      .replace(
        /<!--app-head-->[\s\S]*?<!--\/app-head-->/,
        `<!--app-head-->\n    ${renderHeadTags(pageHead({ kind: 'home' }, 'en', business), business)}\n    <!--/app-head-->`,
      )
      .replace(
        /<!--home-preload-->[\s\S]*?<!--\/home-preload-->/,
        `<!--home-preload-->\n    ${heroPreloadTag()}\n    <!--/home-preload-->`,
      ),
});

/**
 * Builds prerender every page and serve unknown URLs with 404.html (wrangler.jsonc). The dev server
 * has no prerendered files, so there every page URL falls back to index.html and routes in the browser.
 */
export default defineConfig(({ command, isPreview }) => ({
  plugins: [
    react(),
    cloudflare(
      command === 'serve' && !isPreview
        ? {
            config: (worker) => {
              if (worker.assets) worker.assets.not_found_handling = 'single-page-application';
            },
          }
        : {},
    ),
    businessHtml(),
  ],
}));
