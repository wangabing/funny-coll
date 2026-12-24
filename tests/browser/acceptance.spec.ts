import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('F01-E1 F02-E1: pointer movement does not steal the desktop drop key', async ({ page }) => {
  await page.goto('./tetris/');
  await page.getByRole('button', { name: '开始' }).click();
  await page.getByRole('button', { name: '左移' }).click();
  await expect(page.locator('[data-value="score"]')).toHaveText('00000');
  await page.keyboard.press('Space');
  await expect(page.locator('[data-value="score"]')).not.toHaveText('00000', { timeout: 1000 });
});

test('F02-E1: key caps travel without moving the hit area and return on release', async ({ page }) => {
  await page.goto('./tetris/');
  const status = page.getByRole('status');
  await expect(status).toHaveText('待机');
  const primary = page.getByRole('button', { name: '开始' });
  const hitBox = await primary.boundingBox();
  await page.keyboard.down('Space');
  await expect(status).toHaveText('对局中');
  const drop = page.getByRole('button', { name: '落下' });
  await expect(drop.locator('.key-cap')).not.toHaveCSS('transform', 'none');
  expect(await drop.boundingBox()).toEqual(hitBox);
  await page.keyboard.up('Space');
  await expect(drop.locator('.key-cap')).toHaveCSS('transform', 'none');

  const left = page.getByRole('button', { name: '左移' });
  const leftBox = await left.boundingBox();
  await page.mouse.move(leftBox!.x + leftBox!.width / 2, leftBox!.y + leftBox!.height / 2);
  await page.mouse.down();
  await expect(left.locator('.key-cap')).not.toHaveCSS('transform', 'none');
  expect(await left.boundingBox()).toEqual(leftBox);
  await page.mouse.up();
  await expect(left.locator('.key-cap')).toHaveCSS('transform', 'none');
});

test('F01-N1: no script leaves an explicit unavailable state and a working exit', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('./tetris/');
    await expect(page.getByRole('status')).toHaveText('游戏未载入');
    await expect(page.getByRole('button', { name: '开始' })).toBeDisabled();
    await page.getByRole('link', { name: '返回合集' }).click();
    await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('F03-H1: paused board stays frozen, keyboard can continue', async ({ page }) => {
  await page.clock.install();
  await page.goto('./tetris/');
  await expect(page.getByRole('status')).toHaveText('待机');
  await page.keyboard.press('Space');
  await page.clock.runFor(900);
  await page.keyboard.press('KeyP');
  await expect(page.getByRole('status')).toHaveText('已暂停');
  const tiles = page.getByRole('img', { name: '棋盘' }).locator('[data-piece]');
  const readBoard = () => tiles.evaluateAll((nodes) => nodes.map((cell) => cell.getAttribute('data-piece')));
  const frozen = await readBoard();
  await page.keyboard.press('ArrowLeft');
  await page.clock.runFor(1400);
  expect(await readBoard()).toEqual(frozen);
  await page.keyboard.press('KeyP');
  await expect(page.getByRole('status')).toHaveText('对局中');
  await page.clock.runFor(900);
  expect(await readBoard()).not.toEqual(frozen);
});

test('F04-N1: storage blocked does not block play', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Disabled', 'SecurityError'); } });
  });
  await page.goto('./tetris/');
  await page.getByRole('button', { name: '开始' }).click();
  await page.getByRole('button', { name: '落下' }).click();
  await expect(page.locator('[data-value="score"]')).not.toHaveText('00000');
  await page.reload();
  await expect(page.getByRole('status')).toHaveText('待机');
});

test('F05-H1 F07-H1: settings have boundary options; reset clears the live board', async ({ page }) => {
  await page.goto('./tetris/');
  const rows = page.getByRole('combobox', { name: '起始行' });
  const speed = page.getByRole('combobox', { name: '速度' });
  await expect(rows.getByRole('option')).toHaveCount(10);
  await expect(speed.getByRole('option')).toHaveCount(6);
  await rows.selectOption('9');
  await speed.selectOption('6');
  await page.getByRole('button', { name: '开始' }).click();
  await expect(rows).toBeDisabled();
  await expect(page.locator('[data-value="level"]')).toHaveText('06');
  const board = page.getByRole('img', { name: '棋盘' });
  expect(await board.locator('[data-piece]:not([data-piece=""])').count()).toBeGreaterThan(9);
  await page.getByRole('button', { name: '重玩' }).click();
  await expect(page.getByRole('status')).toHaveText('待机');
  await expect(board.locator('[data-piece]:not([data-piece=""])')).toHaveCount(0);
  await page.reload();
  await expect(rows).toHaveValue('9');
  await expect(speed).toHaveValue('6');
});

test('F08-H1: sound preference can be enabled, disabled and restored', async ({ page }) => {
  await page.goto('./tetris/');
  const sound = page.getByRole('button', { name: '音效' });
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('KeyS');
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
});

test('catalog covers load with a stable aspect ratio on wide and narrow screens', async ({ page }) => {
  await page.goto('./');
  const links = page.locator('main .entries a');
  await expect(links).not.toHaveCount(0);
  await page.locator('main details').evaluateAll(details => details.forEach(detail => detail.setAttribute('open', '')));
  const covers = links.locator('img');
  await expect(covers).toHaveCount(await links.count());
  const sources = await covers.evaluateAll(async (nodes) => {
    const images = nodes as HTMLImageElement[];
    await Promise.all(images.map((image) => image.decode()));
    return images.map((image) => image.currentSrc);
  });
  expect(new Set(sources).size).toBe(sources.length);

  for (const viewport of [{ width: 1366, height: 900 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(viewport);
    for (const image of await covers.all()) {
      const box = (await image.boundingBox())!;
      expect(box.width / box.height).toBeCloseTo(16 / 9, 2);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
  }
});

test('the mobile catalog exposes category navigation and the first group', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const gameResources: string[] = [];
  page.on('request', request => {
    if (/\.(?:nes|zip|data)$|\/arcade\/|\/player\//.test(new URL(request.url()).pathname)) gameResources.push(request.url());
  });
  await page.goto('./');
  await expect(page.getByRole('complementary', { name: '项目分类' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('link', { name: /互动实验/ })).toBeInViewport({ ratio: 1 });
  const featured = page.locator('#featured .entry-featured .entry');
  await expect(featured).toBeVisible();
  await expect(page.getByRole('link', { name: '俄罗斯方块 轻量推荐' })).toBeVisible();
  await page.getByRole('link', { name: /先玩这些/ }).focus();
  await expect(page.getByRole('link', { name: /先玩这些/ })).toBeFocused();
  await featured.focus();
  await expect(featured).toBeFocused();
  await expect(featured).toHaveCSS('outline-style', 'solid');
  expect(gameResources).toEqual([]);
});

test('F09-H1: catalog and game pass automated WCAG A/AA checks', async ({ page }) => {
  const scan = async () => {
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  };
  await page.goto('./');
  await scan();
  await page.getByRole('link', { name: '俄罗斯方块 轻量推荐' }).click();
  await expect(page.getByRole('status')).toHaveText('待机');
  await scan();
  await page.getByRole('button', { name: '开始' }).click();
  await expect(page.getByRole('status')).toHaveText('对局中');
  await scan();
});

test.describe('small touch screen', () => {
  test.use({ viewport: { width: 320, height: 480 }, hasTouch: true, isMobile: true });

  test('F01-E2: full playfield and both thumbs can reach their keys without scrolling', async ({ page }) => {
    await page.goto('./tetris/');
    const playfield = page.getByRole('img', { name: '棋盘' });
    await expect(playfield).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: '开始' })).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: '开始' }).tap();
    for (const name of ['旋转', '左移', '下移', '右移', '落下']) {
      const button = page.getByRole('button', { name });
      await expect(button).toBeInViewport({ ratio: 1 });
      const box = await button.boundingBox();
      expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
    }
  });
});
