import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import { business } from './src/shared/business';
import { safeJsonForHtml, structuredData } from './src/shared/seo';

/** Fill index.html placeholders from the single business config at build time. */
const businessHtml = (): Plugin => ({
  name: 'aac-business-html',
  transformIndexHtml: (html) => {
    const origin = business.siteUrl ?? '';
    return html
      .replace('%STRUCTURED_DATA%', safeJsonForHtml(structuredData(business)))
      .replaceAll('%SITE_ORIGIN%', origin);
  },
});

export default defineConfig({
  plugins: [react(), cloudflare(), businessHtml()],
});
