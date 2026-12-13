import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { makeDemo } from '../../src/nes/demo';
import { expect, test } from './fixtures';

function pixels(screen: Locator) {
  return screen.evaluate((node) => {
    const canvas = node as HTMLCanvasElement;
    const colors = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 0;
    const distinct = new Set<number>();
    for (let i = 0; i < colors.length; i += 4) {
      const color = colors[i] << 16 | colors[i + 1] << 8 | colors[i + 2];
      distinct.add(color);
      hash = (Math.imul(hash, 33) ^ color) >>> 0;
    }
    return { width: canvas.width, height: canvas.height, colors: distinct.size, hash };
  });
}

async function useDemo(page: Page) {
  await page.route('**/games/contra/contra-usa.nes', route => route.fulfill({ body: Buffer.from(makeDemo()) }));
}

test('Contra opens from the catalog and starts the first stage', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('./');
  const entry = page.getByRole('link', { name: '魂斗罗 街机动作' });
  const cover = entry.locator('img');
  await expect(cover).toHaveAttribute('src', /\/games\/contra\/cover\.png$/);
  await expect.poll(() => cover.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(768);
  const cartridge = page.waitForResponse(response => response.url().endsWith('/games/contra/contra-usa.nes'));
  await entry.click();
  expect((await cartridge).status()).toBe(200);
  await expect(page.getByRole('heading', { name: '魂斗罗', exact: true })).toBeVisible();
  await expect(page.getByText('魂斗罗（美版）', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('运行中');
  const screen = page.getByRole('img', { name: '红白机游戏画面' });
  await page.clock.runFor(5400);
  expect((await pixels(screen)).colors).toBe(13);
  await page.getByRole('button', { name: 'START', exact: true }).click();
  await page.clock.runFor(9000);
  const foliage = await screen.evaluate(node => {
    const canvas = node as HTMLCanvasElement;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let foliage = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 1] >= 96 && data[i + 1] > data[i] + 20 && data[i + 1] > data[i + 2] + 12) foliage++;
    }
    return foliage;
  });
  expect(foliage).toBeGreaterThan(1500);
});

test('NES native pixels, keyboard, pause, reset and local cartridges', async ({ page }) => {
  await useDemo(page);
  await page.goto('./');
  const entry = page.getByRole('link', { name: '魂斗罗 街机动作' });
  await entry.click();
  await expect(page).toHaveURL(/\/contra\/$/);
  await expect(page.getByText('魂斗罗（美版）', { exact: true })).toBeVisible();
  const screen = page.getByRole('img', { name: '红白机游戏画面' });
  await expect.poll(async () => (await pixels(screen)).colors).toBeGreaterThan(5);
  const original = await pixels(screen);
  expect([original.width, original.height]).toEqual([256, 240]);
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await pixels(screen)).hash).not.toBe(original.hash);
  await page.keyboard.up('ArrowRight');
  await page.getByRole('button', { name: '暂停' }).click();
  const frozen = await pixels(screen);
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('status')).toHaveText('已暂停');
  expect(await pixels(screen)).toEqual(frozen);
  await page.getByRole('button', { name: '继续' }).click();
  await expect(page.getByRole('status')).toHaveText('运行中');
  await page.getByRole('button', { name: '重置' }).click();
  await expect.poll(async () => (await pixels(screen)).hash).toBe(original.hash);
  const file = page.locator('input[type=file]');
  await file.setInputFiles({ name: 'broken.nes', mimeType: 'application/octet-stream', buffer: Buffer.from([0, 1, 2]) });
  await expect(page.getByRole('status')).toContainText('不是有效');
  expect(await pixels(screen)).toEqual(original);
  await file.setInputFiles({ name: 'local-test.nes', mimeType: 'application/octet-stream', buffer: Buffer.from(makeDemo()) });
  await expect(page.getByText('local-test.nes', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('运行中');
  await expect(page.getByRole('button', { name: '切回信号场' })).toHaveCount(0);
  await page.getByRole('button', { name: '声音' }).click();
  await expect(page.getByRole('button', { name: '声音' })).toHaveAttribute('aria-pressed', 'true');
  const afterSound = await pixels(screen);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(async () => (await pixels(screen)).hash).not.toBe(afterSound.hash);
  await page.getByRole('button', { name: '声音' }).click();
  await expect(page.getByRole('button', { name: '声音' })).toHaveAttribute('aria-pressed', 'false');
  const a11y = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(a11y.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  if (process.env.CAPTURE_NES) await page.screenshot({ path: 'test-results/nes-desktop.png' });
});

test('NES picture presets preserve the native frame and remember the chosen size', async ({ page }) => {
  await useDemo(page);
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('./contra/');
  const screen = page.getByRole('img', { name: '红白机游戏画面' });
  const sizes = page.getByRole('group', { name: '游戏画面大小' });
  const small = sizes.getByRole('button', { name: '小画面' });
  const standard = sizes.getByRole('button', { name: '标准画面' });
  const large = sizes.getByRole('button', { name: '大画面' });
  await expect(standard).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toHaveText('运行中');
  await page.clock.runFor(176);
  const initial = await pixels(screen);
  expect(initial.colors).toBeGreaterThan(5);
  const before = (await screen.boundingBox())!;
  await page.keyboard.press('ArrowRight');
  await page.clock.runFor(96);
  const moved = await pixels(screen);
  expect(moved.hash).not.toBe(initial.hash);
  // Leave emulation time frozen while comparing the pixels before and after resize.
  await large.click();
  await expect(large).toHaveAttribute('aria-pressed', 'true');
  await expect(standard).toHaveAttribute('aria-pressed', 'false');
  const expanded = (await screen.boundingBox())!;
  expect(expanded.width).toBeGreaterThan(before.width);
  expect(expanded.width / expanded.height).toBeCloseTo(256 / 240, 2);
  expect(await pixels(screen)).toEqual(moved);
  await expect(page.getByRole('group', { name: '一号手柄' })).toBeInViewport({ ratio: 1 });
  await small.focus();
  await page.keyboard.press('Space');
  await expect(small).toHaveAttribute('aria-pressed', 'true');
  const compact = (await screen.boundingBox())!;
  expect(compact.width).toBeLessThan(before.width);
  await page.reload();
  await expect(small).toHaveAttribute('aria-pressed', 'true');
  expect((await screen.boundingBox())!.width).toBe(compact.width);
});

test('NES physical caps move while the hit area stays fixed', async ({ page }) => {
  await useDemo(page);
  await page.goto('./contra/');
  const key = page.getByRole('button', { name: 'A', exact: true });
  const cap = key.locator('.nes-cap');
  await expect(key).toBeEnabled();
  const target = (await key.boundingBox())!;
  const resting = (await cap.boundingBox())!;
  await page.keyboard.down('z');
  await expect.poll(async () => (await cap.boundingBox())?.y).toBe(resting.y + 3);
  expect(await key.boundingBox()).toEqual(target);
  await page.keyboard.up('z');
  await expect.poll(async () => (await cap.boundingBox())?.y).toBe(resting.y);
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2);
  await page.mouse.down();
  await expect.poll(async () => (await cap.boundingBox())?.y).toBe(resting.y + 3);
  expect(await key.boundingBox()).toEqual(target);
  await page.mouse.move(target.x - 5, target.y);
  await page.mouse.up();
  await expect.poll(async () => (await cap.boundingBox())?.y).toBe(resting.y);
});

test.describe('NES landscape', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 664, height: 390 } });
  test('keeps the screen and touch controller in the first viewport', async ({ page }) => {
    await useDemo(page);
    await page.goto('./contra/');
    await expect(page.getByRole('status')).toHaveText('运行中');
    const screen = page.getByRole('img', { name: '红白机游戏画面' });
    const before = (await screen.boundingBox())!;
    await page.getByRole('button', { name: '大画面' }).tap();
    expect((await screen.boundingBox())!.width).toBeGreaterThan(before.width);
    await expect(screen).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('group', { name: '一号手柄' })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (process.env.CAPTURE_NES) await page.screenshot({ path: 'test-results/nes-landscape.png' });
  });
});

test.describe('NES touch controller', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } });
  test('one thumb rolls through eight ways while the other holds A and B', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Multi-touch dispatch uses Chromium CDP');
    await useDemo(page);
    await page.goto('./contra/');
    const key = (name: string) => page.getByRole('button', { name, exact: true });
    await expect(key('右')).toBeEnabled();
    const dpad = (await page.getByRole('group', { name: '一号手柄' }).locator('.nes-dpad').boundingBox())!;
    const point = (id: number, x: number, y: number) => ({ id, x, y });
    const at = (x: number, y: number) => point(1, dpad.x + dpad.width * x, dpad.y + dpad.height * y);
    const middle = async (id: number, name: string) => {
      const box = (await key(name).boundingBox())!;
      return point(id, box.x + box.width / 2, box.y + box.height / 2);
    };
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', ...touchPoints: ReturnType<typeof point>[]) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const held = async (...names: string[]) => {
      await expect.poll(() => page.locator('[data-held]').evaluateAll(buttons =>
        buttons.map(button => button.getAttribute('aria-label') ?? button.textContent!.trim()).sort(),
      )).toEqual([...names].sort());
    };

    const b = await middle(2, 'B');
    const a = await middle(3, 'A');
    await touch('touchStart', at(.83, .17));
    await held('上', '右');
    await touch('touchStart', at(.83, .17), b);
    await held('上', '右', 'B');
    await touch('touchStart', at(.83, .17), b, a);
    await held('上', '右', 'A', 'B');

    const steps: [number, number, string[]][] = [
      [.83, .5, ['右']], [.83, .83, ['下', '右']], [.5, .83, ['下']],
      [.17, .83, ['下', '左']], [.17, .5, ['左']], [.17, .17, ['上', '左']],
      [.5, .17, ['上']], [.5, .5, []],
    ];
    for (const [x, y, directions] of steps) {
      await touch('touchMove', at(x, y), b, a);
      await held(...directions, 'A', 'B');
    }
    await touch('touchMove', at(.83, .17), b, a);
    await held('上', '右', 'A', 'B');
    await touch('touchCancel');
    await held();

    await page.setViewportSize({ width: 664, height: 390 });
    const landscape = (await page.locator('[data-dpad]').boundingBox())!;
    await touch('touchStart', point(1, landscape.x + landscape.width * .17, landscape.y + landscape.height * .83));
    await held('下', '左');
    await touch('touchEnd');
    await held();
  });

  test('a quick tap survives a frame without a controller poll', async ({ page }) => {
    await useDemo(page);
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto('./contra/');
    await expect(page.getByRole('status')).toHaveText('运行中');
    // Put the tap on the demo's tenth emulated frame, before a missed poll.
    await page.clock.runFor(176);
    const screen = page.getByRole('img', { name: '红白机游戏画面' });
    const before = await pixels(screen);
    expect(before.colors).toBeGreaterThan(5);
    const right = (await page.getByRole('button', { name: '右', exact: true }).boundingBox())!;
    await page.touchscreen.tap(right.x + right.width / 2, right.y + right.height / 2);
    await page.clock.runFor(96);
    expect((await pixels(screen)).hash).not.toBe(before.hash);
  });

  test('a tap reaches the cartridge and the entire controller fits beside the screen', async ({ page }) => {
    await useDemo(page);
    await page.goto('./contra/');
    const screen = page.getByRole('img', { name: '红白机游戏画面' });
    await expect.poll(async () => (await pixels(screen)).colors).toBeGreaterThan(5);
    const before = await pixels(screen);
    await page.getByRole('button', { name: '右', exact: true }).tap();
    await expect.poll(async () => (await pixels(screen)).hash).not.toBe(before.hash);
    const width = (await screen.boundingBox())!.width;
    await page.getByRole('button', { name: '大画面' }).tap();
    expect((await screen.boundingBox())!.width).toBeGreaterThan(width);
    await expect(screen).toBeInViewport({ ratio: 1 });
    for (const name of ['上', '下', '左', '右', 'A', 'B', 'START', 'SELECT']) {
      const key = page.getByRole('button', { name, exact: true });
      await expect(key).toBeInViewport({ ratio: 1 });
      const box = await key.boundingBox();
      expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (process.env.CAPTURE_NES) await page.screenshot({ path: 'test-results/nes-mobile.png' });
  });
});

test('Contra shows a recoverable cartridge error and retries the original cartridge', async ({ page }) => {
  const cartridge = '**/games/contra/contra-usa.nes';
  await page.route(cartridge, route => route.fulfill({ status: 204 }), { times: 1 });
  await page.goto('./contra/');
  await expect(page.getByRole('status')).toHaveText('载入失败');
  await expect(page.getByRole('button', { name: '选择 .nes 卡带' })).toBeVisible();
  await expect(page.getByRole('button', { name: '切回信号场' })).toHaveCount(0);
  await page.getByRole('button', { name: '重试加载' }).click();
  await expect(page.getByRole('status')).toHaveText('运行中');
  await expect(page.getByRole('button', { name: 'START', exact: true })).toBeEnabled();
});

test('NES keyboard settings swap occupied bindings, persist and reset', async ({ page }) => {
  await useDemo(page);
  await page.goto('./contra/');
  const status = page.getByRole('status');
  await expect(status).toHaveText('运行中');
  const options = page.getByRole('button', { name: '按键设置' });
  await options.click();
  await expect(status).toHaveText('已暂停');
  const settings = page.getByRole('dialog');
  const first = settings.getByRole('group', { name: '一号手柄' });
  const second = settings.getByRole('group', { name: '二号手柄' });
  const firstA = first.getByRole('button', { name: /^A / });
  await firstA.click();
  await page.keyboard.press('KeyF');
  await expect(firstA).toHaveText('AF');
  await expect(second.getByRole('button', { name: /^A / })).toHaveText('AZ');
  await settings.getByRole('button', { name: '完成' }).click();
  await expect(status).toHaveText('运行中');
  const key = page.getByRole('button', { name: 'A', exact: true });
  await page.keyboard.down('KeyF');
  await expect(key).toHaveAttribute('data-held', '');
  await page.keyboard.up('KeyF');
  await expect(key).not.toHaveAttribute('data-held');
  await page.reload();
  await expect(key).toHaveAttribute('aria-keyshortcuts', 'F');
  await options.click();
  await settings.getByRole('button', { name: '恢复默认' }).click();
  await expect(firstA).toHaveText('AZ');
  await page.keyboard.press('Escape');
  await expect(settings).not.toBeVisible();
  await expect(key).toHaveAttribute('aria-keyshortcuts', 'Z');
});

test('Mario opens the original cartridge and runs and jumps in World 1-1', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('./');
  const entry = page.getByRole('link', { name: '超级马里奥 平台跳跃' });
  await expect(entry.locator('img')).toHaveJSProperty('naturalWidth', 768);
  const cartridge = page.waitForResponse(response => response.url().endsWith('/games/mario/super-mario-bros.nes'));
  await entry.click();
  expect((await cartridge).status()).toBe(200);
  await expect(page.locator('[data-cart]')).toHaveText('超级马里奥（初代）');
  await expect(page.getByRole('status')).toHaveText('运行中');
  const screen = page.getByRole('img', { name: '红白机游戏画面' });
  const sample = (x: number, y: number) => screen.evaluate((node, [x, y]) =>
    [...(node as HTMLCanvasElement).getContext('2d')!.getImageData(x, y, 1, 1).data], [x, y]);
  await page.clock.runFor(1500);
  const title = await pixels(screen);
  expect([title.width, title.height]).toEqual([256, 240]);
  expect(await sample(60, 40)).toEqual([177, 84, 0, 255]);
  await page.getByRole('button', { name: 'START', exact: true }).click();
  await page.clock.runFor(3100);
  expect(await sample(60, 40)).toEqual([129, 121, 255, 255]);
  const mario = () => screen.evaluate(node => {
    const image = (node as HTMLCanvasElement).getContext('2d')!.getImageData(24, 110, 112, 90);
    let x = 0;
    let y = 0;
    let count = 0;
    for (let pixel = 0; pixel < image.data.length; pixel += 4) {
      if (image.data[pixel] !== 188 || image.data[pixel + 1] !== 25 || image.data[pixel + 2] !== 0) continue;
      x += (pixel / 4) % image.width;
      y += Math.floor(pixel / 4 / image.width);
      count++;
    }
    return { x: x / count, y: y / count };
  });
  const standing = await mario();
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('KeyX');
  await page.clock.runFor(400);
  const running = await mario();
  await page.keyboard.down('KeyZ');
  await page.clock.runFor(280);
  const jumping = await mario();
  await page.keyboard.up('KeyZ');
  await page.keyboard.up('KeyX');
  await page.keyboard.up('ArrowRight');
  expect(running.x).toBeGreaterThan(standing.x + 8);
  expect(jumping.x).toBeGreaterThan(running.x + 12);
  expect(jumping.y).toBeLessThan(running.y - 25);
});

test('NES adapts the toolbar to the available space without shrinking buttons', async ({ page }) => {
  await page.goto('./mario/');
  await expect(page.getByRole('status')).toHaveText('运行中');
  const toolbar = page.getByRole('group', { name: '模拟器设置' });
  const gameNames = ['打开本机卡带', '暂停', '重置', '声音', '按键设置'];
  const displayNames = ['小画面', '标准画面', '大画面', '全屏'];
  const names = [...gameNames, ...displayNames];
  const gameTools = toolbar.getByRole('group', { name: '游戏操作' });
  const displayTools = toolbar.getByRole('group', { name: '画面设置' });
  await expect(toolbar.getByRole('button')).toHaveCount(names.length);
  await expect(gameTools.getByRole('button')).toHaveCount(gameNames.length);
  await expect(displayTools.getByRole('button')).toHaveCount(displayNames.length);
  const controller = page.getByRole('group', { name: '一号手柄' });
  const screen = page.getByRole('img', { name: '红白机游戏画面' });
  for (const { viewport, compact } of [
    { viewport: { width: 1366, height: 900 }, compact: false },
    { viewport: { width: 320, height: 568 }, compact: true },
    { viewport: { width: 390, height: 844 }, compact: true },
    { viewport: { width: 664, height: 390 }, compact: true },
  ]) {
    await page.setViewportSize(viewport);
    await toolbar.getByRole('button', { name: '大画面' }).click();
    const row = (await toolbar.boundingBox())!;
    const gamepad = (await controller.boundingBox())!;
    const picture = (await screen.boundingBox())!;
    expect(row.y + row.height).toBeLessThan(gamepad.y);
    if (viewport.width > viewport.height && viewport.height < 510) {
      expect(row.x).toBeGreaterThan(picture.x + picture.width);
    } else {
      expect(row.y).toBeGreaterThan(picture.y + picture.height);
    }
    const boxes = await Promise.all(names.map(async name => {
      const button = toolbar.getByRole('button', { name, exact: true });
      await expect(button).toBeInViewport({ ratio: 1 });
      return (await button.boundingBox())!;
    }));
    const displayStart = gameNames.length;
    if (compact) expect(boxes[displayStart].y).toBeGreaterThan(boxes[0].y + boxes[0].height);
    for (const [index, box] of boxes.entries()) {
      expect(box.y).toBe(boxes[compact && index >= displayStart ? displayStart : 0].y);
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      if (index && !(compact && index === displayStart)) {
        expect(box.x).toBeGreaterThanOrEqual(boxes[index - 1].x + boxes[index - 1].width);
      }
    }
    expect(boxes[0].x).toBeCloseTo(row.x);
    expect(boxes.at(-1)!.x + boxes.at(-1)!.width).toBeCloseTo(row.x + row.width);
    await expect(controller).toBeInViewport({ ratio: 1 });
  }
});

test('Double Dragon II opens the original first mission and accepts both attack buttons together', async ({ page }) => {
  const enabled = page.waitForResponse(response => response.url().endsWith('/games/dd2/double-dragon-ii.nes'));
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('./');
  const entry = page.getByRole('link', { name: '双截龙2 红白机动作' });
  await expect(entry.locator('img')).toHaveJSProperty('naturalWidth', 768);
  await entry.click();
  expect((await enabled).ok()).toBe(true);
  await expect(page.locator('[data-cart]')).toHaveText('双截龙2：复仇（日版）');
  await expect(page.getByRole('status')).toHaveText('运行中');
  const canvas = page.getByRole('img', { name: '红白机游戏画面' });
  await page.clock.runFor(6000);
  const title = await pixels(canvas);
  expect([title.width, title.height]).toEqual([256, 240]);
  expect(title.colors).toBe(11);
  const start = page.getByRole('button', { name: 'START', exact: true });
  await start.click();
  await page.clock.runFor(500);
  await start.click();
  await page.clock.runFor(2500);
  await start.click();
  await page.clock.runFor(1700);
  const mission = await pixels(canvas);
  expect(mission.colors).toBe(17);
  const actorRegion = () => canvas.evaluate(node => {
    const pixels = (node as HTMLCanvasElement).getContext('2d')!.getImageData(32, 122, 64, 50).data;
    return pixels.reduce((hash, value) => (Math.imul(hash, 33) ^ value) >>> 0, 0);
  });
  const standing = await actorRegion();
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(400);
  await page.keyboard.up('ArrowRight');
  const moved = await actorRegion();
  expect(moved).not.toBe(standing);
  await page.keyboard.down('KeyZ');
  await page.keyboard.down('KeyX');
  for (const name of ['A', 'B']) await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('data-held', '');
  await page.clock.runFor(200);
  expect(await actorRegion()).not.toBe(moved);
  await page.keyboard.up('KeyX');
  await page.keyboard.up('KeyZ');
  await page.clock.runFor(100);
  await expect(page.locator('[data-held]')).toHaveCount(0);
});

for (const [slug, title, cartridge, action, playTime] of [
  ['tank', '坦克大战 红白机动作', 'battle-city.nes', 'B', 4500],
  ['island', '冒险岛 平台跳跃', 'adventure-island.nes', 'A', 4500],
] as const) {
  test(`${slug} enters the original first stage and receives movement and action input`, async ({ page }) => {
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto('./');
    const ready = page.waitForResponse(response => response.url().endsWith('/' + cartridge));
    await page.getByRole('link', { name: title }).click();
    expect((await ready).ok()).toBe(true);
    await expect(page.getByRole('status')).toHaveText('运行中');
    await page.clock.runFor(6000);
    const canvas = page.locator('canvas');
    const titlePixels = await pixels(canvas);
    expect([titlePixels.width, titlePixels.height]).toEqual([256, 240]);
    await page.getByRole('button', { name: 'START', exact: true }).click();
    if (slug === 'tank') {
      await page.clock.runFor(2500);
      await page.getByRole('button', { name: 'START', exact: true }).click();
    }
    await page.clock.runFor(playTime);
    const stage = await pixels(canvas);
    expect(stage.colors).toBeGreaterThan(slug === 'tank' ? 9 : 12);
    expect(stage.hash).not.toBe(titlePixels.hash);
    await page.keyboard.down('ArrowRight');
    const code = action === 'B' ? 'KeyX' : 'KeyZ';
    await page.keyboard.down(code);
    await expect(page.getByRole('button', { name: action, exact: true })).toHaveAttribute('data-held', '');
    await page.clock.runFor(400);
    expect((await pixels(canvas)).hash).not.toBe(stage.hash);
    await page.keyboard.up(code);
    await page.keyboard.up('ArrowRight');
  });
}
