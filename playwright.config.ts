import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4411';
const path = (process.env.SITE_BASE ?? '/').replace(/\/?$/, '/');
const server = process.env.PLAYWRIGHT_DEV ? 'dev' : 'preview';

export default defineConfig({
  testDir: './tests/browser',
  use: {
    baseURL: origin + path,
    browserName: process.env.PLAYWRIGHT_WEBKIT ? 'webkit' : 'chromium',
    locale: 'zh-CN',
    reducedMotion: 'reduce',
    viewport: { width: 1366, height: 900 },
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE || undefined },
  },
  webServer: {
    command: `pnpm ${server} --ignore-lock --host 127.0.0.1 --port 4411`,
    url: origin + path,
    reuseExistingServer: false,
  },
});
