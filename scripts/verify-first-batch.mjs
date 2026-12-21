import { chromium, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const base = new URL(process.argv[2] ?? 'https://fun.xiaozhan.info/');
const browser = await chromium.launch();
try {
  for (const viewport of [{ width: 1366, height: 900 }, { width: 320, height: 568 }]) {
    const mobile = viewport.width === 320;
    const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, locale: 'zh-CN' });
    await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { value: '1' }));
    const issues = [];
    page.on('pageerror', error => issues.push(error.message));
    page.on('response', r => { if (r.status() >= 400) issues.push(r.status() + ' ' + r.url()); });
    page.on('filechooser', () => issues.push('unexpected file chooser'));
    const press = element => mobile ? element.tap() : element.click();
    const shot = async (name, element) => {
      if (process.env.PLAYTEST_DIR) await element.screenshot({ path: process.env.PLAYTEST_DIR + '/' + name + '-' + viewport.width + '.png' });
    };
    await page.goto(base.href);
    await expect(page.locator('.entry')).toHaveCount(26);
    await shot('home', page.locator('.catalog'));
    for (const [slug, title] of [['chip-dale', '松鼠大战'], ['snowbros', '雪人兄弟'], ['bomberman-2', '炸弹人 II']]) {
      const arcade = slug === 'snowbros';
      const resource = slug + '/' + slug + (arcade ? '.zip' : '.nes');
      const source = (arcade ? 'release-assets/' : 'public/games/') + resource;
      const entry = page.locator('a.entry').filter({ hasText: title });
      const cover = 'games/' + slug + '/cover.webp';
      const img = entry.locator('img');
      await expect(img).toHaveAttribute('src', new URL(cover, base).pathname);
      await expect.poll(() => img.evaluate(i => i.naturalWidth)).toBe(896);
      const online = await page.request.get(new URL(cover, base).href);
      expect((await online.body()).equals(readFileSync('public/' + cover))).toBe(true);
      const download = page.waitForResponse(r => new URL(r.url()).pathname === new URL('games/' + resource, base).pathname);
      await press(entry);
      await expect(page.locator('h1')).toHaveText(title);
      const bytes = await (await download).body();
      expect(bytes.equals(readFileSync(source))).toBe(true);
      const status = page.getByRole('status');
      await expect(status).toHaveText('运行中', { timeout: 60000 });
      const screen = arcade ? page.frameLocator('iframe').locator('canvas').first() : page.locator('canvas');
      await expect(screen).toBeVisible();
      const wait = ms => page.waitForTimeout(ms);
      const button = id => page.locator(arcade ? '[data-input="' + id + '"]' : '[data-button="' + id + '"]');
      await wait(arcade ? 5400 : 1500);
      if (arcade) {
        await press(button(2));
        await wait(550);
      }
      await press(button(3));
      if (slug === 'bomberman-2') {
        await wait(7700);
        await press(button(3));
        await wait(1100);
        await press(button(3));
        await wait(2600);
        await press(button(3));
        await wait(6300);
      } else if (!arcade) {
        await wait(900);
        await press(button(3));
        await wait(1500);
        await press(button(3));
        await wait(1500);
      } else await wait(3700);
      // Distinguish the first playable room from a title, menu or cutscene.
      if (!arcade) await expect.poll(() => screen.evaluate((canvas, chip) => {
        const data = canvas.getContext('2d').getImageData(0, 0, 256, 240).data;
        const [r, g, b] = chip ? [64, 24, 0] : [91, 106, 0];
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i] === r && data[i+1] === g && data[i+2] === b) count++;
        }
        return count;
      }, slug === 'chip-dale'), { timeout: 16000 }).toBeGreaterThan(10000);
      await press(button(arcade ? 8 : 0));
      await wait(200);
      await shot(slug, screen);
      await press(page.locator(arcade ? '[data-tool=pause]' : '[data-pause]'));
      if (!arcade) await expect(status).toHaveText('已暂停');
      else await expect(page.locator('[data-tool=pause]')).toHaveAttribute('aria-label', '继续');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      await press(page.getByRole('link', { name: '返回合集' }));
      await expect(page).toHaveURL(base.href);
      await expect(page.locator('.entry')).toHaveCount(26);
      expect(issues).toEqual([]);
      console.log(viewport.width, title, bytes.length, '封面与游戏文件逐字节一致，自动运行、按键、暂停和返回通过');
    }
    await page.close();
  }
} finally {
  await browser.close();
}
