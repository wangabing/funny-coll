import { expect, test } from './catalog-fixtures';
import { chronoTrigger, finalFantasy6, jinyong, windDance, xuanYuan2 } from '../../src/data/games';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test('the original DOS RPG recovers from a failed download and draws the game', async ({ page }) => {
  const archive = (url: URL) => url.pathname.endsWith('/games/jinyong/dos.zip');
  await page.route(archive, route => route.fulfill({ status: 503 }));
  await page.goto('./');
  await page.getByRole('link', { name: new RegExp(jinyong.title) }).tap();
  const start = page.getByRole('button', { name: '开始游戏' });
  const failedDownload = page.waitForResponse(response => archive(new URL(response.url())));
  await start.tap();
  expect((await failedDownload).status()).toBe(503);
  await expect(page.getByRole('status').first()).toHaveText('加载失败，请重试。');
  await page.unroute(archive);
  await start.tap();
  await expect(page.getByRole('status').first()).toHaveText('运行中', { timeout: 25000 });

  await expect.poll(() => page.locator('canvas').evaluate(canvas => {
    const context = canvas.getContext('2d')!;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return pixels.some((byte, index) => index % 4 < 3 && byte > 30);
  })).toBe(true);
  await expect(page.getByRole('button', { name: '确认', exact: true })).toBeEnabled();
  await page.getByText('注音键盘与属性', { exact: true }).tap();
  await expect(page.getByRole('button', { name: 'ㄒ', exact: true })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Y 接受', exact: true })).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

for (const game of [windDance, xuanYuan2]) {
  test(`${game.title} starts its own DOS game and has touch and keyboard controls`, async ({ page }) => {
    await page.goto('./');
    await page.getByRole('link', { name: new RegExp(game.title) }).tap();
    const archive = page.waitForResponse(response => response.url().endsWith(`/games/${game.slug}/dos.zip`));
    await page.getByRole('button', { name: '开始游戏' }).tap();
    expect((await archive).ok()).toBe(true);
    await expect(page.getByRole('status').first()).toHaveText('运行中', { timeout: 25000 });
    const canvas = page.getByRole('img', { name: `${game.title}游戏画面` });
    await expect(canvas).toBeVisible();
    await expect(page.getByRole('button', { name: '对话／调查', exact: true })).toBeEnabled();
    await page.keyboard.down('Control');
    await expect(page.getByRole('button', { name: '取消', exact: true })).toHaveAttribute('data-down', '');
    await page.keyboard.up('Control');
    await expect(page.getByRole('button', { name: '取消', exact: true })).not.toHaveAttribute('data-down', '');
    await page.getByText('开局提示', { exact: true }).tap();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });
}

for (const game of [chronoTrigger, finalFantasy6]) {
  test(`SFC RPG ${game.title} boots the Chinese cartridge and keeps restored saves on reload`, async ({ page }) => {
    await page.goto('./');
    await page.getByRole('link', { name: new RegExp(game.title) }).tap();
    await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 25000 });
    await expect(page.getByText(/简中剧情版/, { exact: false })).toBeVisible();
    await expect(page.frameLocator('iframe').locator('canvas')).toBeVisible();
    await expect(page.getByRole('button', { name: '按键 A', exact: true })).toBeEnabled();
    await page.getByText('存档与恢复', { exact: true }).tap();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: '下载存档' }).tap();
    expect((await download).suggestedFilename()).toBe(`${game.slug}-jp.srm`);
    await expect(page.locator('[data-save-status]')).toHaveText('存档已保存在浏览器。');

    const saved = Buffer.alloc(8192, 0x56);
    await page.locator('[data-save-import]').setInputFiles({
      name: `${game.slug}-jp.srm`, mimeType: 'application/octet-stream', buffer: saved,
    });
    await expect(page.locator('[data-save-status]')).toHaveText('已恢复。请在原作标题菜单读取进度。');
    await page.reload();
    await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 25000 });
    const player = page.frames().find(frame => frame.url().endsWith(`/${game.slug}/player/`));
    const persisted = await player!.evaluate(() => {
      const manager = (window as Window & { EJS_emulator: { gameManager: { getSaveFile(flush: boolean): Uint8Array | null } } }).EJS_emulator.gameManager;
      return Array.from(manager.getSaveFile(false) ?? []);
    });
    expect(Buffer.from(persisted).equals(saved)).toBe(true);
    await page.getByRole('link', { name: '返回合集' }).tap();
    await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
  });
}
