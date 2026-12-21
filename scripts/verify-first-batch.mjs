import { chromium, expect } from '@playwright/test';
import { zipSync } from 'fflate';
import { makeDemo } from '../src/nes/demo.ts';

// Only exercises the file players. Stage progression needs the actual games.
const base = new URL(process.argv[2] ?? 'https://fun.xiaozhan.info/');
const browser = await chromium.launch();
try {
  for (const viewport of [{ width: 1366, height: 900 }, { width: 320, height: 568 }]) {
    const mobile = viewport.width === 320;
    const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, locale: 'zh-CN' });
    await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { value: '1' }));
    const issues = [];
    page.on('pageerror', error => issues.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) issues.push(response.status() + ' ' + response.url());
    });
    page.on('requestfailed', request => issues.push(request.failure()?.errorText + ' ' + request.url()));
    page.on('request', request => {
      if (request.method() !== 'GET' || /\.(nes|zip)(\?|$)/i.test(request.url())) issues.push(request.url());
    });
    const press = element => mobile ? element.tap() : element.click();
    for (const [slug, title] of [['chip-dale', '松鼠大战'], ['snowbros', '雪人兄弟'], ['bomberman-2', '炸弹人 II']]) {
      const response = await page.goto(new URL(slug + '/', base).href);
      expect(response.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(title);
      const status = page.getByRole('status');
      const arcade = slug === 'snowbros';
      await expect(status).toHaveText(arcade ? '等待本机文件' : '等待卡带');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      const choose = page.waitForEvent('filechooser');
      await press(page.locator(arcade ? 'input[name=game]' : '[data-open-primary]'));
      const chooser = await choose;
      if (arcade) {
        await chooser.setFiles({
          name: 'snowbros.zip', mimeType: 'application/zip',
          buffer: Buffer.from(zipSync({ 'sn6.bin': new Uint8Array(131072) })),
        });
        await press(page.locator('[data-arcade-start]'));
        await expect(status).toContainText('缺少');
        await expect(page.locator('iframe')).toHaveCount(0);
      } else {
        await chooser.setFiles({
          name: 'demo.nes', mimeType: 'application/octet-stream', buffer: Buffer.from(makeDemo()),
        });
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
      console.log(viewport.width, title, arcade ? '缺件拦截' : '测试卡渲染和暂停', '返回合集通过');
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
