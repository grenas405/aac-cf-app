import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Second build: bundles src/client/prerender.tsx for Node so scripts/prerender.mjs can render
 * every public page to static HTML. Nothing from this build is deployed.
 */
export default defineConfig({
  plugins: [react()],
  logLevel: 'warn',
  build: {
    ssr: 'src/client/prerender.tsx',
    outDir: 'node_modules/.tmp/prerender',
    emptyOutDir: true,
    copyPublicDir: false,
    minify: false,
  },
  // Bundle everything (MUI, Emotion, React) so Node resolves no package entry points at run time.
  ssr: { noExternal: true },
});
