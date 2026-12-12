import { expect, test } from '@playwright/test';

const trackerUrl = 'https://cloud.umami.is/script.js';
const configuredId = process.env.PUBLIC_UMAMI_WEBSITE_ID?.trim();
const websiteId = configuredId === 'off' ? undefined : configuredId;

test('analytics stays off when no website ID is configured', async ({ page }) => {
  test.skip(Boolean(websiteId), 'Requires an unconfigured preview build');
  await page.goto('./');
  await expect(page.locator('[data-analytics-site]')).toHaveCount(0);
  await page.goto('./tetris/');
  await expect(page.locator('[data-analytics-site]')).toHaveCount(0);
});

test.describe('configured analytics', () => {
  test.skip(!websiteId, 'Requires a preview build with a website ID and a localhost site origin');

  test('loads one tracker per public page and skips the arcade player frame', async ({ page }) => {
    await page.route(trackerUrl, route => route.fulfill({
      contentType: 'application/javascript',
      body: 'document.documentElement.dataset.trackerLoaded = "true";',
    }));

    for (const path of ['./?ref=demo#preview', './tetris/?lan=en#play', './contra/', './kof97/', './dino/', './wofa/']) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-tracker-loaded', 'true');
      const tracker = page.locator(`script[src="${trackerUrl}"]`);
      await expect(tracker).toHaveCount(1);
      await expect(tracker).toHaveAttribute('data-website-id', websiteId!);
      await expect(tracker).toHaveAttribute('data-domains', new URL(page.url()).hostname);
      await expect(tracker).toHaveAttribute('data-exclude-search', 'true');
      await expect(tracker).toHaveAttribute('data-exclude-hash', 'true');
    }

    for (const path of ['./kof97/player/', './dino/player/', './wofa/player/']) {
      await page.goto(path);
      await expect(page.locator('[data-analytics-site]')).toHaveCount(0);
    }
  });

  test('a delayed and blocked tracker does not stop a game from starting', async ({ page }) => {
    const uncaught: string[] = [];
    page.on('pageerror', error => uncaught.push(error.message));
    let unblock!: () => void;
    const hold = new Promise<void>(resolve => { unblock = resolve; });
    await page.route(trackerUrl, async route => {
      await hold;
      await route.abort('blockedbyclient');
    });

    try {
      const pendingRequest = page.waitForRequest(trackerUrl);
      await page.goto('./tetris/');
      await pendingRequest;
      await page.getByRole('button', { name: '开始', exact: true }).click();
      await expect(page.getByRole('status')).toHaveText('对局中');
      await page.keyboard.press('Space');
      await expect(page.locator('[data-value="score"]')).not.toHaveText('00000');
      const blocked = page.waitForEvent('requestfailed', request => request.url() === trackerUrl);
      unblock();
      await blocked;
      const score = page.locator('[data-value="score"]');
      const before = await score.textContent();
      await page.keyboard.press('Space');
      await expect(score).not.toHaveText(before!);
    } finally {
      unblock();
    }
    await expect(page.getByRole('status')).toHaveText('对局中');
    expect(uncaught).toEqual([]);
  });

  test('sends one ready and one real Tetris start even when the tracker arrives late', async ({ page }) => {
    let release!: () => void;
    const hold = new Promise<void>(resolve => { release = resolve; });
    await page.route(trackerUrl, async route => {
      await hold;
      await route.fulfill({
        contentType: 'application/javascript',
        body: 'window.umami = { track(name, data) { window.gameEvents.push({ name, data }); } };',
      });
    });
    await page.addInitScript(() => { Object.assign(window, { gameEvents: [] }); });
    const events = () => page.evaluate(() => (window as Window & { gameEvents?: unknown[] }).gameEvents);
    try {
      await page.goto('./tetris/');
      await page.getByRole('button', { name: '开始', exact: true }).click();
      await page.keyboard.press('KeyP');
      await page.keyboard.press('KeyP');
      await page.keyboard.press('KeyR');
      await page.keyboard.press('Space');
      await expect(page.getByRole('status')).toHaveText('对局中');
    } finally {
      release();
    }
    await expect.poll(events).toEqual([
      { name: 'game_ready', data: { game: 'tetris', load_ms: expect.any(Number) } },
      { name: 'game_start', data: { game: 'tetris' } },
    ]);
  });

  test('reports only an attempted start for a cartridge', async ({ page }) => {
    await page.route(trackerUrl, route => route.fulfill({
      contentType: 'application/javascript',
      body: 'window.umami = { track(name, data) { window.gameEvents.push({ name, data }); } };',
    }));
    await page.addInitScript(() => { Object.assign(window, { gameEvents: [] }); });
    await page.goto('./contra/');
    await expect(page.getByRole('status')).toHaveText('运行中');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => (window as Window & { gameEvents?: unknown[] }).gameEvents)).toEqual([
      { name: 'game_ready', data: { game: 'contra', load_ms: expect.any(Number), source: 'bundled' } },
      { name: 'game_start_attempt', data: { game: 'contra', source: 'bundled' } },
    ]);
  });

  test('attributes short-game completion and curated clicks to a recognised campaign', async ({ page }) => {
    await page.route(trackerUrl, route => route.fulfill({
      contentType: 'application/javascript',
      body: 'window.umami = { track(name, data) { window.gameEvents.push({ name, data }); } };',
    }));
    await page.context().route('https://patatap.com/', route => route.fulfill({ body: 'Patatap' }));
    await page.addInitScript(() => { Object.assign(window, { gameEvents: [] }); });
    const events = () => page.evaluate(() => (window as Window & { gameEvents?: unknown[] }).gameEvents);
    await page.clock.install();
    await page.goto('./?utm_source=xiaohongshu');
    const outbound = page.waitForEvent('popup');
    await page.getByRole('link', { name: /打开原站/ }).click();
    await (await outbound).close();
    await expect.poll(events).toEqual([
      { name: 'campaign_visit', data: { campaign: 'xiaohongshu' } },
      { name: 'curated_open', data: { entry: 'patatap', campaign: 'xiaohongshu' } },
    ]);
    await page.getByRole('link', { name: /准点进站/ }).click();
    await page.getByRole('button', { name: '开始 45 秒' }).click();
    await page.clock.fastForward(46000);
    await page.getByRole('button', { name: '再玩一次' }).click();
    await expect.poll(events).toEqual([
      { name: 'game_ready', data: { game: 'station', load_ms: expect.any(Number), campaign: 'xiaohongshu' } },
      { name: 'game_start', data: { game: 'station', campaign: 'xiaohongshu' } },
      { name: 'game_complete', data: { game: 'station', campaign: 'xiaohongshu' } },
      { name: 'game_replay', data: { game: 'station', campaign: 'xiaohongshu' } },
    ]);
  });

  test('keeps campaign visits when a player opens the game before tracking loads', async ({ page }) => {
    await page.route(trackerUrl, route => route.fulfill({
      contentType: 'application/javascript',
      body: 'window.umami = { track(name, data) { window.gameEvents.push({ name, data }); } };',
    }));
    await page.route(trackerUrl, route => route.abort('blockedbyclient'), { times: 1 });
    await page.addInitScript(() => { Object.assign(window, { gameEvents: [] }); });
    await page.goto('./?utm_source=douyin');
    await expect(page.locator('script[src="' + trackerUrl + '"]')).toHaveCount(1);
    await page.getByRole('link', { name: /准点进站/ }).click();
    await expect.poll(() => page.evaluate(() => (window as Window & { gameEvents?: unknown[] }).gameEvents)).toEqual([
      { name: 'campaign_visit', data: { campaign: 'douyin' } },
      { name: 'game_ready', data: { game: 'station', load_ms: expect.any(Number), campaign: 'douyin' } },
    ]);
  });
});
