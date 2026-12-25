import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('慢慢开 opens from the catalog with a single Chinese start screen', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: '慢慢开 3D 休闲驾驶' }).click();
  await expect(page).toHaveTitle('慢慢开 | 有趣小站');
  const game = page.frameLocator('iframe[title="慢慢开 3D 休闲驾驶"]');
  await expect(game.getByRole('heading', { name: '慢慢开' })).toBeVisible();
  await expect(game.getByText('沉浸在无尽的驾驶中', { exact: true })).toBeVisible();
  await expect(game.locator('#splash-anslo, #splash-license, #splash-about, #about, #splash-footer')).toHaveCount(0);
  for (const size of [{ width: 1366, height: 900 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(size);
    await expect(game.getByRole('button', { name: '开始' })).toBeInViewport({ ratio: 1 });
    await expect.poll(() => game.locator('#splash-container').evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0);
  }
});

test('Slow Roads accelerates, pauses and resumes on a generated road', async ({ page }) => {
  test.setTimeout(120_000);
  // Use the game's low graphics preset and its saved low-FPS acknowledgement
  // only in this isolated context. Software WebGL can trigger the first-run stop.
  await page.setViewportSize({ width: 640, height: 400 });
  await page.addInitScript(() => {
    if (!location.pathname.endsWith('/replicas/slow-roads/index.html')) return;
    localStorage.setItem('config-antialias', 'false');
    localStorage.setItem('config-render-scale', '0');
    localStorage.setItem('config-view-lod-index', '0');
    localStorage.setItem('config-detail-lod-index', '0');
    localStorage.setItem('no_prompt_ha', 'true');
  });

  const missing: string[] = [];
  page.on('response', response => {
    if (response.status() >= 400) missing.push(response.url());
  });
  await page.goto('./slow-roads/');
  const game = page.frameLocator('iframe[title="慢慢开 3D 休闲驾驶"]');
  const begin = game.getByRole('button', { name: '开始' });
  await expect(begin).toBeVisible();
  expect(missing).toEqual([]);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(rule => rule.id)).toEqual([]);
  await begin.click();
  await expect(begin).toBeHidden();
  await expect(game.locator('#live-loader-bg')).toHaveCount(0, { timeout: 45_000 });
  const speed = game.locator('#ui-speed-val');
  await expect(speed).toHaveText(/^0(?:\.0)?$/, { timeout: 30_000 });
  const readSpeed = async () => Number(await speed.textContent());
  const paused = game.getByText('已暂停', { exact: true });
  const menu = game.locator('#menu-bar');
  await expect(menu.locator('a, img[src*="ico_kofi"]')).toHaveCount(0);
  await expect(game.locator('#autodrive-button')).toContainText('自动驾驶');

  await page.keyboard.down('w');
  try {
    await expect.poll(readSpeed, { timeout: 30_000 }).toBeGreaterThan(2);
    await page.keyboard.press('p');
    await expect(paused).toBeVisible({ timeout: 15_000 });
    const stoppedAt = await readSpeed();
    await page.keyboard.press('p');
    await expect(paused).toBeHidden({ timeout: 15_000 });
    await expect.poll(readSpeed, { timeout: 30_000 }).toBeGreaterThan(stoppedAt);
  } finally {
    await page.keyboard.up('w');
  }
  await menu.getByAltText('游戏设置').hover();
  await expect(menu.getByText('距离单位', { exact: true })).toBeVisible();
  await menu.getByText('公里', { exact: true }).click();
  await expect(game.locator('#ui-speed .ui-stat-unit')).toHaveText('公里/时');
  await menu.getByAltText('操作设置').hover();
  await expect(menu.getByText('按键绑定', { exact: true })).toBeVisible();
  await menu.getByAltText('返回主界面').click();
  await game.getByRole('button', { name: '继续驾驶' }).click();
  await expect(speed).toBeVisible();
  expect(missing).toEqual([]);
});
