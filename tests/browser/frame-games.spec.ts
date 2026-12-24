import { expect, test } from '@playwright/test';

test('the start button waits for the player script on a cold visit', async ({ page }) => {
  const script = Promise.withResolvers<void>();
  await page.route(/\/FrameGamePlayer[^/]*\.js$/, async route => {
    await script.promise;
    await route.continue();
  });
  await page.goto('./angry-birds/', { waitUntil: 'commit' });
  const start = page.getByRole('button', { name: '开始游戏' });
  try {
    await expect(start).toBeDisabled();
  } finally {
    script.resolve();
  }
  await expect(start).toBeEnabled();
});

for (const game of [
  { slug: 'angry-birds', title: '愤怒的小鸟', width: 840, height: 480, runtime: 'fowl/fowl.nocache.js' },
  { slug: 'pvz', title: '植物大战僵尸', width: 800, height: 600, runtime: 'pvz-portable.wasm' },
]) {
  test(`${game.title} only loads its original game when started and fits a narrow viewport`, async ({ page, baseURL }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 390, height: 844 });
    const requestedRuntime: string[] = [];
    page.on('request', request => {
      if (request.url().endsWith(game.runtime)) requestedRuntime.push(request.url());
    });
    await page.goto('./');
    await page.locator('main.catalog details').evaluateAll(details => details.forEach(detail => detail.setAttribute('open', '')));
    await page.getByRole('link', { name: new RegExp(game.title) }).click();
    const back = page.getByRole('link', { name: '返回合集' });
    await expect(back.locator('[data-icon="back"]')).toBeVisible();
    await expect(back).toHaveText('');
    await back.click();
    await expect(page).toHaveURL(baseURL!);
    await page.locator('main.catalog details').evaluateAll(details => details.forEach(detail => detail.setAttribute('open', '')));
    await page.getByRole('link', { name: new RegExp(game.title) }).click();
    const iframe = page.getByTitle(game.title, { exact: true });
    await expect(iframe).not.toHaveAttribute('src');
    expect(requestedRuntime).toEqual([]);

    await page.getByRole('button', { name: '静音' }).click();
    await expect(page.getByRole('button', { name: '恢复声音' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: '开始游戏' }).click();
    await expect(page.locator('[data-frame-launch]')).toBeHidden({ timeout: 40_000 });
    const canvas = page.frameLocator('iframe[title]').locator('#canvas, #playn-root canvas');
    await expect(canvas).toHaveAttribute('width', String(game.width));
    await expect(canvas).toHaveAttribute('height', String(game.height));
    expect(requestedRuntime).toHaveLength(1);
    expect(requestedRuntime[0].startsWith(baseURL!)).toBe(true);
    const box = await canvas.boundingBox();
    expect(box!.width).toBeLessThanOrEqual(390);
    expect(box!.height / box!.width).toBeCloseTo(game.height / game.width, 2);

    await page.getByRole('button', { name: '全屏', exact: true }).click();
    await expect(page.getByRole('button', { name: '退出全屏' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: '退出全屏' }).click();
    await expect(page.getByRole('button', { name: '全屏', exact: true })).toHaveAttribute('aria-pressed', 'false');
  });
}

test('Plants vs. Zombies can retry an interrupted asset download', async ({ page }) => {
  test.setTimeout(60_000);
  await page.route('**/games/pvz/goty/main.pak', route => route.abort(), { times: 1 });
  await page.goto('./pvz/');
  await page.getByRole('button', { name: '开始游戏' }).click();
  await expect(page.getByRole('status')).toHaveText('游戏加载失败，请重试。');
  await page.getByRole('button', { name: '重试' }).click();
  await expect(page.locator('[data-frame-launch]')).toBeHidden({ timeout: 40_000 });
});
