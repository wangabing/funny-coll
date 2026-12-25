import { readFileSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const port = process.env.PLAYWRIGHT_PORT ?? '4411';
const origin = `http://127.0.0.1:${port}`;
const path = (process.env.SITE_BASE ?? '/').replace(/\/?$/, '/');
const server = process.env.PLAYWRIGHT_DEV ? 'dev' : 'preview';
const wsFile = process.env.PLAYWRIGHT_WS_FILE;
const wsEndpoint = wsFile && readFileSync(wsFile, 'utf8').trim();
if (wsFile && (!wsEndpoint || !/^ws:\/\/127\.0\.0\.1:\d+\/[\w-]+$/.test(wsEndpoint))) {
  throw new Error('本机 Chromium 连接文件无效，请从桌面终端重新运行 pnpm browser:desktop');
}

export default defineConfig({
  testDir: './tests/browser',
  use: {
    baseURL: origin + path,
    browserName: process.env.PLAYWRIGHT_WEBKIT ? 'webkit' : 'chromium',
    locale: 'zh-CN',
    contextOptions: { reducedMotion: 'reduce' },
    viewport: { width: 1366, height: 900 },
    ...(wsEndpoint
      ? { connectOptions: { wsEndpoint, timeout: 10_000 } }
      : { launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE || undefined } }),
  },
  webServer: {
    command: `pnpm ${server} --ignore-lock --host 127.0.0.1 --port ${port}`,
    url: origin + path,
    reuseExistingServer: false,
  },
});
