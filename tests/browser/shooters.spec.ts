import { zipSync } from 'fflate';
import { test, expect } from './fixtures';
import { makeDemo } from '../../src/nes/demo';

for (const [id, title] of [['ssriders', '日落骑士'], ['twinspri', 'Twinkle Star Sprites'], ['gunsmoke', '荒野大镖客']]) {
  const nes = id === 'gunsmoke';
  test('published ' + title + ' 入口、选包校验与原创练习', async ({ page, baseURL }) => {
    const resources: string[] = [];
    page.on('request', r => {
      if (r.method() !== 'GET' || /\.(nes|zip|data)$/.test(new URL(r.url()).pathname)) resources.push(r.url());
    });
    await page.goto('./');
    const entry = page.getByRole('link', { name: new RegExp(title) });
    const local = (await entry.innerText()).includes('原作需本机文件');
    await entry.click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    if (!local) {
      await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 25000 });
      await expect(page.locator('[data-range]')).toHaveCount(0);
      return;
    }
    const status = page.getByRole('status');
    if (nes) {
      await expect(status).toHaveText('等待卡带');
      await page.locator('[data-file]').setInputFiles({ name: 'wrong.nes', mimeType: 'application/octet-stream', buffer: Buffer.from(makeDemo()) });
      await expect(status).toContainText('Gun.Smoke');
    } else {
      await page.locator('[name=game]').setInputFiles({
        name: id === 'ssriders' ? 'ssridersebd.zip' : 'twinspri.zip',
        mimeType: 'application/zip', buffer: Buffer.from(zipSync({})),
      });
      await page.locator('[data-arcade-start]').click();
      await expect(status).toContainText('缺少');
      await expect(page.locator('iframe')).toHaveCount(0);
    }
    await page.locator('[data-range]').click();
    await expect(status).toHaveText('原创练习');
    const canvas = page.locator('canvas');
    await expect(canvas).toHaveAttribute('data-phase', 'ready');
    if (nes) {
      await page.locator('[data-straight]').click();
      await expect(canvas).toHaveAttribute('data-score', '1');
    } else {
      await page.keyboard.down('KeyG');
      if (id === 'twinspri') await page.keyboard.down('KeyX');
      await expect(canvas).toHaveAttribute('data-score', id === 'twinspri' ? '1,1' : '0,1');
      await page.keyboard.up('KeyG');
      await page.keyboard.up('KeyX');
    }
    await page.getByRole('button', { name: '暂停', exact: true }).click();
    const paused = await canvas.evaluate(el => el.toDataURL());
    await page.waitForTimeout(120);
    expect(await canvas.evaluate(el => el.toDataURL()) === paused).toBe(true);
    await page.getByRole('button', { name: '继续', exact: true }).click();
    await page.getByRole('link', { name: '退出练习' }).click();
    await expect(page.locator('[data-range]')).toBeVisible();
    await page.getByRole('link', { name: '返回合集' }).click();
    await expect(page).toHaveURL(baseURL!);
    expect(resources).toEqual([]);
  });

  test.describe(title + ' 触屏', () => {
    test.use({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
    test('published 触屏练习与松手', async ({ page }, info) => {
      await page.goto('./' + id + '/');
      if (!await page.locator('[data-range]').count()) {
        await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 25000 });
        return;
      }
      await page.locator('[data-range]').tap();
      const button = page.locator(nes ? '[data-straight]' : '[data-input="0"]');
      await button.tap();
      await expect(page.locator('canvas')).toHaveAttribute('data-score', nes ? '1' : '1,0');
      await expect(page.locator('[data-held], [data-down]')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.screenshot({ path: info.outputPath(id + '.png'), fullPage: true });
    });
  });
}
