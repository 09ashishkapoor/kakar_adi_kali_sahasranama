import { defineConfig } from 'astro/config';

// The canonical origin lives in src/lib/site.js. Change it there.
export default defineConfig({
  output: 'static',
  build: { format: 'directory' },
  trailingSlash: 'always',
  // Keep the spaces between inline elements; the Astro 7 default ('jsx') drops them.
  compressHTML: true,
  // Without a target, Vite 8 strips the vendor prefixes older phones still need.
  vite: { build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] } },
});
