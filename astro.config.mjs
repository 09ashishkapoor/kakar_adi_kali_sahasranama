import { defineConfig } from 'astro/config';
import postBuild from './scripts/post-build.mjs';

// The canonical origin lives in src/lib/site.js. Change it there.
export default defineConfig({
  output: 'static',
  build: { format: 'directory' },
  trailingSlash: 'always',
  integrations: [postBuild()],
  // Keep the spaces between inline elements; the Astro 7 default ('jsx') drops them.
  compressHTML: true,
  // Without a target, Vite 8 strips the vendor prefixes older phones still need.
  // assetsInlineLimit 0 keeps small scripts in files, which the script policy allows as is.
  vite: {
    build: {
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
      assetsInlineLimit: 0,
    },
  },
});
