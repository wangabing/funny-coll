import { chromium, expect } from '@playwright/test';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { promisify } from 'node:util';
import { unzipSync, zipSync } from 'fflate';
import { largeArchiveBytes } from '../src/game/cdn-archive.ts';

const run = promisify(execFile);
const temp = await mkdtemp(join(tmpdir(), 'funny-coll-cdn-'));
const out = join(temp, 'site');
const prefix = '/funny-coll/';
const fixtures = new Map();
const manifest = {};
const servers = [];
let browser;

async function serve(handler) {
  const server = createServer((request, response) => {
    void handler(request, response).catch(() => response.writeHead(500).end());
  });
  servers.push(server);
  await new Promise((ok, fail) => server.listen(0, '127.0.0.1', ok).once('error', fail));
  return `http://127.0.0.1:${server.address().port}`;
}

try {
  const cdn = await serve(async (request, response) => {
    const entry = fixtures.get(request.url);
    if (!entry) return response.writeHead(404).end();
    entry.requests += 1;
    response.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Length': entry.bytes.length,
      'Content-Disposition': `attachment; filename="${entry.name}"`,
      'Cache-Control': 'public, max-age=3600, immutable',
      'Access-Control-Allow-Origin': '*',
    }).end(entry.bytes);
  });

  const games = [
    { slug: 'jinyong', name: 'dos.zip', ready: '运行中' },
    { slug: 'pal', name: 'dos.zip', ready: '正在运行 · DOS 版' },
    { slug: 'kof97', name: 'kof97.zip', ready: '运行中', arcade: true },
  ];
  for (const game of games) {
    const path = `games/${game.slug}/${game.name}`;
    const source = game.arcade ? join('release-assets', game.slug, game.name) : join('public', path);
    const original = await readFile(source);
    const bytes = zipSync({
      ...unzipSync(original),
      'test-padding.bin': [new Uint8Array(largeArchiveBytes + 1 - original.length), { level: 0 }],
    }, { level: 6 });
    expect(bytes.length).toBeGreaterThan(largeArchiveBytes);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const cdnPath = `/${game.slug}/${sha256}/${game.name}`;
    const entry = { bytes, name: game.name, requests: 0 };
    fixtures.set(cdnPath, entry);
    manifest[path] = { url: cdn + cdnPath, bytes: bytes.length, sha256 };
    Object.assign(game, { entry, url: cdn + cdnPath });
  }

  await run('pnpm', ['exec', 'astro', 'build', '--outDir', out], {
    env: { ...process.env, SITE_BASE: prefix, GAME_CDN_ARCHIVES: JSON.stringify(manifest) },
  });
  const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.zip': 'application/zip', '.webp': 'image/webp' };
  const origin = await serve(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    const file = resolve(out, path.slice(prefix.length) + (path.endsWith('/') ? 'index.html' : ''));
    if (!path.startsWith(prefix) || !file.startsWith(out + sep)) return response.writeHead(404).end();
    const info = await stat(file).catch(() => undefined);
    if (!info?.isFile()) return response.writeHead(404).end();
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream', 'Content-Length': info.size });
    createReadStream(file).pipe(response);
  });
  browser = await chromium.launch();
  for (const game of games) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const entry = origin + prefix + game.slug + '/';
    const status = page.getByRole('status').first();
    const online = game.arcade ? page.locator('[data-arcade-retry]') : page.locator('[data-pc-launch]');
    const local = game.arcade ? page.locator('[data-arcade-start]') : online;
    const chooser = page.getByLabel('选择本地资源', { exact: true });
    const download = page.getByRole('link', { name: '下载资源包' });
    await page.goto(entry);
    await expect(download).toHaveAttribute('href', game.url);
    expect(game.entry.requests).toBe(0);
    await online.tap();
    await expect(status).toHaveText(game.ready, { timeout: 45_000 });
    expect(game.entry.requests).toBe(1);
    await page.goto(origin + prefix);
    await page.goto(entry);
    await online.tap();
    await expect(status).toHaveText(game.ready, { timeout: 45_000 });
    expect(game.entry.requests).toBe(1);

    await page.goto(entry);
    const received = page.waitForEvent('download');
    await download.tap();
    const localPath = join(temp, game.slug + '.zip');
    await (await received).saveAs(localPath);
    expect(createHash('sha256').update(await readFile(localPath)).digest('hex'))
      .toBe(createHash('sha256').update(game.entry.bytes).digest('hex'));
    const downloads = game.entry.requests;
    const invalid = join(temp, 'invalid.zip');
    await writeFile(invalid, 'invalid');
    await chooser.setInputFiles(invalid);
    if (game.arcade) await local.tap();
    await expect(status).toContainText('资源大小与当前版本不符');
    const requested = new Set();
    page.on('request', request => requested.add(request.url()));
    await chooser.setInputFiles(localPath);
    await local.tap();
    await expect(status).toHaveText(game.ready, { timeout: 45_000 });
    expect(requested.has(game.url)).toBe(false);
    expect(game.entry.requests).toBe(downloads);
    console.log(`${game.slug}: ${game.entry.bytes.length} bytes, CDN playback, cache and local playback verified`);
    await page.close();
  }
} finally {
  await browser?.close();
  for (const server of servers) await new Promise(resolve => server.close(resolve));
  await rm(temp, { recursive: true, force: true });
}
