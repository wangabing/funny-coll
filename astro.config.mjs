import { defineConfig } from 'astro/config';
import { readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { largeArchiveBytes } from './src/game/cdn-archive.ts';

export default defineConfig({
  site: process.env.SITE_ORIGIN || 'https://fun.xiaozhan.info',
  base: process.env.SITE_BASE || '/',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [{
    name: 'game-resource-size',
    hooks: {
      async 'astro:build:done'({ dir }) {
        const games = fileURLToPath(new URL('games/', dir));
        const entries = await readdir(games, { recursive: true, withFileTypes: true });
        for (const entry of entries) {
          if (!entry.isFile()) continue;
          const path = resolve(entry.parentPath, entry.name);
          if ((await stat(path)).size > largeArchiveBytes) {
            throw Error(`Game resource exceeds 50 MB in the Pages build: ${path}`);
          }
        }
      },
    },
  }],
  vite: {
    // These packages are already ESM; serve them without a mutable dev prebundle.
    optimizeDeps: { exclude: ['tetris-toolkit', 'jsnes'] },
  },
});
