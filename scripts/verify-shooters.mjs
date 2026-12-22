import { chromium, expect } from '@playwright/test';

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4412/');
const games = [
  { slug: 'ssriders', title: '日落骑士', arcade: true },
  { slug: 'twinspri', title: 'Twinkle Star Sprites', arcade: true },
  { slug: 'gunsmoke', title: '荒野大镖客', arcade: false },
];
const browser = await chromium.launch();

try {
  for (const viewport of [{ width: 1366, height: 900 }, { width: 320, height: 568 }]) {
    const mobile = viewport.width === 320;
    const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, locale: 'zh-CN' });
    const issues = [];
    page.on('pageerror', error => issues.push(error.message));
    page.on('response', response => { if (response.status() >= 400) issues.push(`${response.status()} ${response.url()}`); });
    const press = locator => mobile ? locator.tap() : locator.click();
    for (const game of games) {
      await page.goto(new URL(`${game.slug}/`, base).href);
      await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 60000 });
      const screen = game.arcade ? page.frameLocator('iframe').locator('canvas.ejs_canvas') : page.locator('canvas');
      await expect(screen).toBeVisible();
      const before = await screen.screenshot();
      if (game.arcade) {
        await press(page.getByRole('button', { name: '投币', exact: true }));
        await press(page.getByRole('button', { name: '开始游戏', exact: true }));
        await page.waitForTimeout(2200);
        await page.keyboard.down('ArrowRight');
        await page.keyboard.down('KeyX');
        await page.waitForTimeout(500);
        await page.keyboard.up('KeyX');
        await page.keyboard.up('ArrowRight');
      } else {
        await press(page.getByRole('button', { name: 'START', exact: true }));
        await page.waitForTimeout(2200);
        await page.keyboard.down('ArrowRight');
        await page.keyboard.down('KeyX');
        await page.waitForTimeout(500);
        await page.keyboard.up('KeyX');
        await page.keyboard.up('ArrowRight');
      }
      let changed = false;
      for (let attempt = 0; attempt < 6; attempt++) {
        const after = await screen.screenshot();
        if (Buffer.compare(before, after) !== 0) {
          changed = true;
          break;
        }
        await page.waitForTimeout(300);
      }
      expect(changed, `${game.title} screen did not respond`).toBe(true);
      if (game.arcade) {
        await press(page.locator('[data-tool="pause"]'));
        await expect(page.locator('[data-tool="pause"]')).toHaveAttribute('aria-label', '继续');
        await press(page.locator('[data-tool="pause"]'));
      } else {
        await press(page.getByRole('button', { name: '暂停', exact: true }));
        await expect(page.getByRole('status')).toHaveText('已暂停');
        await press(page.getByRole('button', { name: '继续', exact: true }));
      }
      await press(page.getByRole('link', { name: '返回合集' }));
      await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
      expect(issues, `${game.title} browser issues`).toEqual([]);
      console.log(`${viewport.width}px ${game.title} 自动加载、开始、移动、射击、暂停和返回通过`);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
