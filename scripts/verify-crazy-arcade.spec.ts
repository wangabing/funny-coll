import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

// Manual research only. These URLs belong to the demo authors and can change.
test.use({ locale: 'zh-CN', viewport: { width: 1366, height: 900 } });

test.beforeEach(({ page }) => {
  page.on('pageerror', error => { throw error; });
  page.on('response', response => {
    if (response.status() >= 400) {
      expect.soft(response.status(), new URL(response.url()).pathname).toBeLessThan(400);
    }
  });
});

test('BnB 匿名练习从放泡到结算回房', async ({ page }) => {
  test.setTimeout(270_000);
  const url = 'https://h3aajdlti6teq.kimi.site/';
  const session = await page.context().newCDPSession(page);
  await session.send('Network.enable');
  let connected = false;
  session.on('Network.webSocketHandshakeResponseReceived', ({ response }) => {
    connected = response.status === 101;
  });

  let playerId: string | undefined;
  let ticks = 0;
  const events = new Set<string>();
  page.on('websocket', socket => {
    if (new URL(socket.url()).host !== new URL(url).host) return;
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(payload.toString());
      if (message.t === 'welcome') playerId = message.id;
      if (message.t === 'gameOver') events.add('结算');
      if (message.t !== 'state' || playerId == null) return;
      ticks++;
      const self = message.players.find((p: { id: string }) => p.id === playerId);
      if (self && !message.warmup) events.add('开局');
      if (message.bombs.some((b: { owner: string }) => b.owner === playerId)) events.add('放泡');
      if (self?.trapped) events.add('被困');
      if (self && !self.alive) events.add('淘汰');
    });
  });

  const main = page.waitForResponse(new URL('main.js', url).href);
  const html = await page.goto(url, { waitUntil: 'domcontentloaded' });
  for (const response of [html!, await main]) {
    const bytes = await response.body();
    console.log(new URL(response.url()).pathname, bytes.length, createHash('sha256').update(bytes).digest('hex'));
  }
  await expect.poll(() => connected, { timeout: 20_000 }).toBe(true);
  await page.locator('#name-input').fill('Test' + Math.floor(Math.random() * 100000));
  await page.locator('#btn-login').click();
  await page.getByRole('button', { name: '练习模式' }).click({ timeout: 15_000 });
  await expect(page.locator('#game-canvas')).toBeVisible();
  await expect(page.locator('#hud')).toContainText('6/6');
  await expect.poll(() => events.has('开局'), { timeout: 12_000 }).toBe(true);
  // Stay on the bubble to exercise the trap and elimination states without modifying the game.
  await page.keyboard.press('Space');
  await expect.poll(() => [...events], { timeout: 15_000 }).toEqual(['开局', '放泡', '被困', '淘汰']);
  await expect(page.locator('#overlay-text')).toBeVisible({ timeout: 205_000 });
  expect(events.has('结算')).toBe(true);
  await expect(page.locator('#btn-start')).toBeVisible({ timeout: 10_000 });
  const map = await page.locator('#room-map-name').innerText();
  console.log({ ticks, events: [...events], map });
  if (!map || map === '未知地图') {
    console.warn('验收缺陷：回房缺少地图名称。本用例仅验证练习流程。');
  }
  await page.getByRole('button', { name: '离开房间' }).click();
  await expect(page.getByRole('button', { name: '练习模式' })).toBeVisible();
});

async function loadOfflineDemo(page: Page) {
  // Only observe the text drawn on the canvas. Do not change game state or timers.
  const labels: string[] = [];
  await page.exposeFunction('recordLabel', (value: string) => labels.push(value));
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.fillText;
    let last = '';
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      const text = args[0];
      if (/^(开泡！|小蓝赢下这一局！|小蓝捧起奖杯！|水手团得手了)$/.test(text) && text !== last) {
        last = text;
        void (window as typeof window & { recordLabel: (s: string) => Promise<void> }).recordLabel(text);
      }
      original.apply(this, args);
    };
  });
  const html = await page.goto('https://ljyic.github.io/bubble-party/');
  const bytes = await html!.body();
  console.log(bytes.length, createHash('sha256').update(bytes).digest('hex'));
  await expect(page.locator('canvas')).toBeVisible();
  await page.context().setOffline(true);
  return labels;
}

test('深海大乱斗载入后断网，同屏三局决胜并重开', async ({ page }) => {
  test.setTimeout(90_000);
  const labels = await loadOfflineDemo(page);
  await page.keyboard.press('2');
  for (let round = 1; round <= 3; round++) {
    await expect.poll(() => labels[2 * round - 2], { timeout: 10_000 }).toBe('开泡！');
    await page.keyboard.press('Space');
    const title = round === 3 ? '小蓝捧起奖杯！' : '小蓝赢下这一局！';
    await expect.poll(() => labels[2 * round - 1], { timeout: 10_000 }).toBe(title);
  }
  await expect(async () => {
    await page.keyboard.press('Enter');
    expect(labels[6]).toBe('开泡！');
  }).toPass({ timeout: 12_000, intervals: [1000] });
  console.log(labels);
});

test.describe('触屏模拟', () => {
  test.use({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  test('深海大乱斗横屏点入单人场，触屏放泡并结算', async ({ page }) => {
    const labels = await loadOfflineDemo(page);
    const board = await page.locator('canvas').boundingBox();
    if (!board) throw Error('找不到画布');
    // The two modes are painted on the canvas. The left card selects solo.
    await page.touchscreen.tap(board.x + board.width / 3, board.y + board.height * 0.4);
    await expect.poll(() => labels[0], { timeout: 10_000 }).toBe('开泡！');
    await page.locator('#touch-bomb').tap();
    await expect.poll(() => labels[1], { timeout: 10_000 }).toBe('水手团得手了');
    console.log(labels);
  });
});
