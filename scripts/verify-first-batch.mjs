import { chromium, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { zipSync } from 'fflate';
import { makeDemo } from '../src/nes/demo.ts';

// Verifies the release matches local files. Stage progression is checked separately.
const base = new URL(process.argv[2] ?? 'https://fun.xiaozhan.info/');
const browser = await chromium.launch();
try {
  for (const viewport of [{ width: 1366, height: 900 }, { width: 320, height: 568 }]) {
    const mobile = viewport.width === 320;
    const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, locale: 'zh-CN' });
    await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { value: '1' }));
    const issues = [];
    let expectedPath;
    page.on('pageerror', error => issues.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) issues.push(response.status() + ' ' + response.url());
    });
    page.on('requestfailed', request => issues.push(request.failure()?.errorText + ' ' + request.url()));
    page.on('request', request => {
      const url = new URL(request.url());
      if (request.method() !== 'GET' || (/\.(nes|zip)$/i.test(url.pathname) &&
          (url.origin !== base.origin || url.pathname !== expectedPath))) issues.push(request.url());
    });
    const press = element => mobile ? element.tap() : element.click();
    for (const [slug, title] of [['chip-dale', '松鼠大战'], ['snowbros', '雪人兄弟'], ['bomberman-2', '炸弹人 II']]) {
      const arcade = slug === 'snowbros';
      const resource = slug + '/' + slug + (arcade ? '.zip' : '.nes');
      const source = (arcade ? 'release-assets/' : 'public/games/') + resource;
      expectedPath = existsSync(source) ? new URL('games/' + resource, base).pathname : undefined;
      const download = expectedPath && page.waitForResponse(r => new URL(r.url()).pathname === expectedPath);
      const response = await page.goto(new URL(slug + '/', base).href);
      expect(response.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(title);
      const status = page.getByRole('status');
      if (download) {
        const bytes = await (await download).body();
        expect(bytes.equals(readFileSync(source))).toBe(true);
        await expect(status).toHaveText('运行中', { timeout: 50000 });
        if (arcade) await expect(page.frameLocator('iframe').locator('canvas').first()).toBeVisible();
      } else {
        await expect(status).toHaveText(arcade ? '等待本机文件' : '等待卡带');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
        const choose = page.waitForEvent('filechooser');
        await press(page.locator(arcade ? 'input[name=game]' : '[data-open-primary]'));
        await (await choose).setFiles(arcade ? {
          name: 'snowbros.zip', mimeType: 'application/zip',
          buffer: Buffer.from(zipSync({ 'sn6.bin': new Uint8Array(131072) })),
        } : { name: 'demo.nes', mimeType: 'application/octet-stream', buffer: Buffer.from(makeDemo()) });
      }
      if (arcade && !download) {
        await press(page.locator('[data-arcade-start]'));
        await expect(status).toContainText('缺少');
        await expect(page.locator('iframe')).toHaveCount(0);
      } else if (!arcade) {
        await expect(status).toHaveText('运行中');
        await expect.poll(() => page.locator('canvas').evaluate(canvas =>
          new Set(new Uint32Array(canvas.getContext('2d').getImageData(0, 0, 256, 240).data.buffer)).size,
        )).toBeGreaterThan(5);
        await press(page.locator('[data-pause]'));
        await expect(status).toHaveText('已暂停');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      await press(page.getByRole('link', { name: '返回合集' }));
      await expect(page).toHaveURL(base.href);
      await page.waitForLoadState('load');
      await expect(page.locator('.entry')).toHaveCount(23);
      expect(issues).toEqual([]);
      console.log(viewport.width, title, download ? '随站文件一致并启动' : arcade ? '缺件拦截' : '测试卡渲染和暂停', '返回合集通过');
    }
    await press(page.getByRole('link', { name: /俄罗斯方块/ }));
    await press(page.locator('[data-action=primary]'));
    await expect(page.locator('[data-game]')).toHaveAttribute('data-phase', 'playing');
    expect(issues).toEqual([]);
    console.log(viewport.width, '首页已有的俄罗斯方块可以开始');
    await page.close();
  }
} finally {
  await browser.close();
}
