import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_ORIGIN || 'https://fun.xiaozhan.info',
  base: process.env.SITE_BASE || '/',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: {
    // These packages are already ESM; serve them without a mutable dev prebundle.
    optimizeDeps: { exclude: ['tetris-toolkit', 'jsnes'] },
  },
});
