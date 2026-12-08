import { defineConfig, envField } from 'astro/config';
import { createHash } from 'node:crypto';
import { open } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const base = process.env.SITE_BASE || '/';
const localCart = process.env.CONTRA_DEV_ROM;
const basePath = base.replace(/\/+$/, '');
const cartRoute = `${basePath}/contra/__local-cart/`;
const coverRoute = `${basePath}/contra/__local-cover/`;

async function readLocalCover() {
  const fd = await open(join(dirname(localCart), 'contra-cover.png'), 'r');
  try {
    const stat = await fd.stat();
    if (!stat.isFile() || stat.size > 1024 * 1024) return;
    const bytes = await fd.readFile();
    if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return bytes;
  } finally {
    await fd.close();
  }
}

function localContra() {
  return {
    name: 'local-contra',
    apply: 'serve',
    enforce: 'pre',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const isCover = req.url === coverRoute;
        if (!isCover && req.url !== cartRoute && req.url !== cartRoute.slice(0, -1)) return next();
        const remote = req.socket.remoteAddress;
        if (req.method !== 'GET' || req.headers.host?.split(':')[0] !== '127.0.0.1'
          || (remote !== '127.0.0.1' && remote !== '::ffff:127.0.0.1')
          || (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) {
          res.writeHead(404).end();
          return;
        }
        res.setHeader('Cache-Control', 'no-store');
        if (isCover) {
          const bytes = await readLocalCover().catch(() => undefined);
          if (bytes) {
            res.writeHead(200, { 'Content-Type': 'image/png', 'X-Content-Type-Options': 'nosniff' }).end(bytes);
          } else {
            res.writeHead(302, { Location: `${basePath}/nes-cover.svg` }).end();
          }
          return;
        }
        try {
          const fd = await open(localCart, 'r');
          try {
            const stat = await fd.stat();
            if (stat.isFile() && stat.size === 131088) {
              const bytes = await fd.readFile();
              const hash = createHash('sha1').update(bytes.subarray(16)).digest('hex');
              if (hash === '979494e7869ac7ab4815fdbd1dc99f893f713fbf') {
                res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': bytes.length }).end(bytes);
                return;
              }
            }
          } finally {
            await fd.close();
          }
        } catch {
          // The browser falls back to the bundled demo when the local file is unavailable.
        }
        if (!res.headersSent) res.writeHead(204).end();
      });
    },
  };
}

export default defineConfig({
  site: process.env.SITE_ORIGIN || 'https://fun.xiaozhan.info',
  base,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: !localCart },
  build: { format: 'directory' },
  env: { schema: { CONTRA_DEV_ROM: envField.string({ context: 'server', access: 'secret', optional: true }) } },
  vite: {
    plugins: localCart ? [localContra()] : [],
    // This rules library is already ESM; serve it without a mutable dev prebundle.
    optimizeDeps: { exclude: ['tetris-toolkit', 'jsnes'] },
  },
});
