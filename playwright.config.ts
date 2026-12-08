import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4411';
const path = (process.env.SITE_BASE ?? '/').replace(/\/?$/, '/');

export default defineConfig({
  testDir: './tests/browser',
  use: {
    baseURL: origin + path,
    locale: 'zh-CN',
    reducedMotion: 'reduce',
    viewport: { width: 1366, height: 900 },
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE || undefined },
  },
  webServer: {
    command: 'pnpm preview --ignore-lock --host 127.0.0.1 --port 4411',
    url: origin + path,
    reuseExistingServer: false,
  },
});
