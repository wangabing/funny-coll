import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

// Run from the logged-in desktop when a background process has lost its
// macOS service connection. Never use the user's regular Chrome profile.
const server = await chromium.launchServer({ host: '127.0.0.1', port: 0, timeout: 20_000 });
const timer = setTimeout(() => void server.close(), 15 * 60_000);
server.once('close', () => clearTimeout(timer));
try {
  const browser = await chromium.connect(server.wsEndpoint(), { timeout: 10_000 });
  try {
    const page = await browser.newPage();
    const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    console.log('Chromium', browser.version(), 'WebGL2', webgl);
  } finally {
    await browser.close();
  }

  const dir = mkdtempSync(join(tmpdir(), 'funny-coll-chromium-'));
  const file = join(dir, 'endpoint');
  // Keep the private WebSocket URL out of the repository and terminal logs.
  const cleanup = () => rmSync(dir, { recursive: true, force: true });
  process.once('exit', cleanup);
  writeFileSync(file, server.wsEndpoint(), { mode: 0o600, flag: 'wx' });
  console.log('仅监听本机，15 分钟后自动关闭，按 Ctrl+C 可提前结束。');
  console.log('在另一个会话的项目目录运行');
  console.log(`PLAYWRIGHT_WS_FILE='${file.replaceAll("'", "'\\''")}' pnpm test:browser`);
} catch (error) {
  await server.close();
  throw error;
}
