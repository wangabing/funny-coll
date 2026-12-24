import { expect, test } from './fixtures';

test('catalog links to a keyboard-playable round that can end and restart', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
  if (process.env.CAPTURE_REPLICA) await page.screenshot({ path: 'replica/clone-screens/P01.png' });
  await page.getByRole('link', { name: /先玩这些/ }).focus();
  await expect(page.getByRole('link', { name: /先玩这些/ })).toBeFocused();
  await page.getByRole('link', { name: '俄罗斯方块 轻量推荐' }).focus();
  await expect(page.getByRole('link', { name: '俄罗斯方块 轻量推荐' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tetris\/$/);
  const status = page.getByRole('status');
  await expect(status).toHaveText('待机');
  await page.keyboard.press('Space');
  await expect(status).toHaveText('对局中');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');
  await expect(page.locator('[data-value="score"]')).not.toHaveText('00000');
  if (process.env.CAPTURE_REPLICA) await page.screenshot({ path: 'replica/clone-screens/S01.png' });
  for (let i = 0; i < 28 && await status.textContent() === '对局中'; i++) {
    await page.keyboard.press('Space');
  }
  await expect(status).toHaveText('本局结束');
  await page.keyboard.press('Space');
  await expect(status).toHaveText('对局中');
  await page.keyboard.press('KeyR');
  await expect(status).toHaveText('待机');
  await page.getByRole('link', { name: '返回合集' }).click();
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
});

test.describe('portrait touch', () => {
  test.use({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });

  test('starts, manipulates, pauses, refreshes and resumes', async ({ page }) => {
    await page.goto('./tetris/');
    const status = page.getByRole('status');
    await expect(status).toHaveText('待机');
    await page.getByLabel('起始行').selectOption('3');
    await page.getByLabel('速度').selectOption('2');
    await page.getByRole('button', { name: '开始' }).tap();
    await expect(status).toHaveText('对局中');
    await page.getByRole('button', { name: '左移' }).tap();
    await page.getByRole('button', { name: '旋转' }).tap();
    await page.getByRole('button', { name: '下移' }).tap();
    await page.getByRole('button', { name: '落下' }).tap();
    await page.getByRole('button', { name: '暂停' }).tap();
    await expect(status).toHaveText('已暂停');
    const score = await page.locator('[data-value="score"]').textContent();
    const tiles = page.locator('.board [data-piece]:not([data-piece=""])');
    const occupied = await tiles.count();
    expect(occupied).toBeGreaterThan(0);
    await page.reload();
    await expect(status).toHaveText('已暂停');
    await expect(tiles).toHaveCount(occupied);
    await expect(page.locator('[data-value="score"]')).toHaveText(score!);
    await page.getByRole('button', { name: '继续', exact: true }).last().tap();
    await expect(status).toHaveText('对局中');
    await expect(page.getByRole('button', { name: '落下' })).toBeInViewport();
    if (process.env.CAPTURE_REPLICA) await page.screenshot({ path: 'replica/clone-screens/S01-mobile.png' });
    const client = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }));
    expect(client.scroll).toBeLessThanOrEqual(client.width);
  });
});

test('bad storage is recoverable and English works as a deep link', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('funny-coll:tetris', '{bad'));
  await page.goto('./tetris/?lan=en');
  await expect(page.getByRole('heading', { name: 'Tetris' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Ready');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('status')).toHaveText('Playing');
  await page.getByRole('button', { name: 'Sound' }).click();
  await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'true');
});

test('hiding the page freezes the clock and releases held controls', async ({ page }) => {
  await page.clock.install();
  await page.goto('./tetris/');
  const status = page.getByRole('status');
  await expect(status).toHaveText('待机');
  await page.keyboard.press('Space');
  await page.keyboard.down('ArrowLeft');
  const board = () => page.locator('.board .cell').evaluateAll((cells) => cells.map((cell) => (cell as HTMLElement).dataset.piece));
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const before = await board();
  await page.clock.runFor(1500);
  expect(await board()).toEqual(before);
  await expect(page.getByRole('button', { name: '左移' })).not.toHaveAttribute('data-held', '');
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(950);
  expect(await board()).not.toEqual(before);
  await page.keyboard.up('ArrowLeft');
});
