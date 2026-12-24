import { expect, test } from './catalog-fixtures';
import type { Page, Request } from '@playwright/test';
import { zipSync } from 'fflate';
import { arcadeArchives } from '../../src/arcade/archives';
import { dino, kof97, wofa } from '../../src/data/games';
import { cdnArchive } from '../../src/game/cdn-config';

const zip = (name: string, entries: Record<string, number> = {}) => ({
  name,
  mimeType: 'application/zip',
  buffer: Buffer.from(zipSync(Object.fromEntries(
    Object.entries(entries).map(([path, size]) => [path, new Uint8Array(size)]),
  ), { level: 1 })),
});

// The archive layout is real; all members contain only synthetic zero bytes.
const gameZip = () => zip('kof97.zip', {
  '232-p1.p1': 1 << 20, '232-p2.sp2': 4 << 20, '232-s1.s1': 128 << 10,
  '232-c1.c1': 8 << 20, '232-c2.c2': 8 << 20, '232-c3.c3': 8 << 20,
  '232-c4.c4': 8 << 20, '232-c5.c5': 4 << 20, '232-c6.c6': 4 << 20,
  '232-m1.m1': 128 << 10, '232-v1.v1': 4 << 20, '232-v2.v2': 4 << 20, '232-v3.v3': 4 << 20,
});
const biosZip = () => zip('neogeo.zip', { 'sm1.sm1': 1 << 17, 'sfix.sfix': 1 << 17, 'sp-s3.sp1': 1 << 17, '000-lo.lo': 1 << 17 });

async function enableAutoplay(page: Page, baseURL: string, game = 'kof97') {
  const playerPage = new URL(`${game}/`, baseURL);
  const assets = new URL(`games/${game}/`, baseURL);
  await page.route(playerPage.href, async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace('data-arcade ', `data-arcade data-assets="${assets.pathname}" `);
    await route.fulfill({ response, body: html });
  });
  return assets;
}

test('KOF97 starts with the default local development configuration', async ({ page }) => {
  test.skip(!process.env.PLAYWRIGHT_DEV, 'Uses the default development asset paths');
  test.setTimeout(60_000);
  await page.goto('./');
  await page.getByRole('link', { name: /拳皇97/ }).click();
  await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 45_000 });
  await expect(page.getByRole('button', { name: '投币', exact: true })).toBeEnabled();
});

test('KOF97 can be found and opened on a narrow touchscreen', async ({ browser, baseURL }, testInfo) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  await page.goto('./');
  const link = page.getByRole('link', { name: /拳皇97/ });
  expect(await link.locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.screenshot({ path: testInfo.outputPath('catalog-mobile.png'), fullPage: true });
  await link.tap();
  await expect(page.getByRole('heading', { name: '拳皇97' })).toBeVisible();
  await expect(page.getByLabel('游戏 kof97.zip')).toBeVisible();
  await expect(page.getByLabel('BIOS neogeo.zip')).toBeVisible();
  await expect(page.getByRole('button', { name: '启动' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.screenshot({ path: testInfo.outputPath('kof97-mobile.png'), fullPage: true });
  await page.getByRole('link', { name: '返回合集' }).tap();
  await expect(link).toBeVisible();
  await page.close();
});

test('KOF97 rejects invalid and incomplete archives before opening the emulator', async ({ page }) => {
  await page.goto('./kof97/');
  const game = page.getByLabel('游戏 kof97.zip');
  const start = page.getByRole('button', { name: '启动' });
  const status = page.getByRole('status');
  await page.getByLabel('BIOS neogeo.zip').setInputFiles(zip('neogeo.zip'));
  await game.setInputFiles(zip('other.zip'));
  await start.click();
  await expect(status).toContainText('游戏文件须为 kof97.zip');
  await game.setInputFiles({ name: 'kof97.zip', mimeType: 'application/zip', buffer: Buffer.from('not a zip') });
  await start.click();
  await expect(status).toContainText('不是有效的 ZIP');
  await game.setInputFiles(zip('kof97.zip'));
  await start.click();
  await expect(status).toContainText('缺少原版 MVS');
  await expect(start).toBeEnabled();
  await expect(page.locator('iframe')).toHaveCount(0);
});

test('KOF97 loads the site-local FBNeo core but does not mistake invalid game data for play', async ({ page }, testInfo) => {
  test.setTimeout(45000);
  await page.goto('./kof97/');
  const origin = new URL(page.url()).origin;
  const unexpected: string[] = [];
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && (new URL(request.url()).origin !== origin || request.method() !== 'GET')) {
      unexpected.push(request.url());
    }
  });
  await page.getByLabel('游戏 kof97.zip').setInputFiles(gameZip());
  const bios = page.getByLabel('BIOS neogeo.zip');
  const start = page.getByRole('button', { name: '启动' });
  await bios.setInputFiles(zip('neogeo.zip'));
  await start.click();
  await expect(page.getByRole('status')).toContainText('缺少兼容的 Neo Geo MVS BIOS');
  await bios.setInputFiles(biosZip());
  const core = page.waitForResponse(response => response.url().endsWith('/cores/fbneo-legacy-wasm.data'));
  await start.click();
  expect((await core).ok()).toBe(true);
  await expect(page.getByRole('status')).toContainText('启动失败', { timeout: 25000 });
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(start).toBeEnabled();
  expect(unexpected).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('kof97-desktop.png') });
});

async function mockCabinet(page: Page, baseURL: string, game: 'kof97' | 'dino' = 'kof97') {
  const assets = await enableAutoplay(page, baseURL, game);
  const archives = game === 'dino' ? [zip('dino.zip', arcadeArchives.dino.game.members)] : [gameZip(), biosZip()];
  for (const archive of archives) {
    await page.route(new URL(archive.name, assets).href, route => route.fulfill({
      body: archive.buffer, contentType: archive.mimeType,
    }));
  }
  await page.route(new URL(`${game}/player/`, baseURL).href, route => route.fulfill({ contentType: 'text/html', body: `
    <body tabindex="0" style="background:#172b24"></body>
    <script>
      window.pressed = new Set();
      window.arcadeCabinet = {
        input(id, down) { down ? pressed.add(id) : pressed.delete(id); },
        pause(value) { document.body.dataset.paused = value; },
        sound(volume) { document.body.dataset.volume = volume; },
        video(mode) { document.body.dataset.video = mode; },
        reset() { document.body.dataset.reset = 'true'; }
      };
      addEventListener('message', ({ data, origin }) => {
        const correctSystem = ${game === 'dino' ? "data.system === undefined" : "data.system instanceof File && data.system.name === 'neogeo.zip'"};
        if (origin === location.origin && data.type === 'arcade-load' &&
            data.rom instanceof File && data.rom.name === '${game}.zip' && correctSystem) {
          parent.postMessage({ type: 'arcade-started' }, origin);
        }
      });
    </script>` }));
}

test('Dino starts from the catalog with a single archive and stores game-specific action keys', async ({ page, baseURL }) => {
  await mockCabinet(page, baseURL!, 'dino');
  await page.addInitScript(() => localStorage.setItem('funny-coll-kof97-cabinet', '{"reverse":true}'));
  await page.goto('./');
  await page.getByRole('link', { name: '恐龙快打 街机动作' }).click();
  await expect(page.getByRole('status')).toHaveText('运行中');
  await expect(page.getByLabel('BIOS neogeo.zip')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '攻击', exact: true })).toBeEnabled();
  await expect(page.getByRole('button', { name: '跳跃', exact: true })).toBeEnabled();
  const settings = page.getByRole('button', { name: '控制与画面设置' });
  const attack = page.getByRole('button', { name: '设置 攻击 键位' });
  await settings.click();
  await expect(page.getByRole('checkbox', { name: '摇杆放右侧' })).not.toBeChecked();
  await attack.click();
  await page.keyboard.press('KeyJ');
  await page.reload();
  await settings.click();
  await expect(attack).toHaveText('J');
  await page.getByRole('button', { name: '关闭', exact: true }).click();
  await page.getByText('先投币，再开始。用方向选人，按攻击确认。').click();
  await expect(page.locator('[data-guide-key="0"]')).toHaveText('J');
});

test('KOF97 automatically hands configured archives to the same-origin player', async ({ page, baseURL }) => {
  await mockCabinet(page, baseURL!);
  await page.goto('./');
  await page.getByRole('link', { name: '拳皇97 街机格斗' }).click();
  await expect(page.getByRole('status')).toHaveText('运行中');
  await expect(page.getByRole('button', { name: '启动', exact: true })).toBeHidden();
});

test('KOF97 keeps downloading while a slow connection continues sending data', async ({ page, baseURL }) => {
  await mockCabinet(page, baseURL!);
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.addInitScript(() => {
    const request = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const response = await request(input, init);
      if (typeof input !== 'string' || !input.endsWith('/kof97.zip')) return response;
      const bytes = new Uint8Array(await response.arrayBuffer());
      const first = Math.floor(bytes.length / 3);
      return new Response(new ReadableStream({
        start(stream) {
          stream.enqueue(bytes.subarray(0, first));
          setTimeout(() => stream.enqueue(bytes.subarray(first, first * 2)), 18000);
          setTimeout(() => {
            stream.enqueue(bytes.subarray(first * 2));
            stream.close();
          }, 36000);
          document.documentElement.dataset.slowDownload = 'active';
        },
      }));
    };
  });
  await page.goto('./kof97/');
  await expect(page.locator('html')).toHaveAttribute('data-slow-download', 'active');
  const status = page.getByRole('status');
  await expect(status).toHaveText(/下载游戏中.*MB/);
  await page.clock.runFor(30000);
  await expect(status).toHaveText(/下载游戏中.*MB/);
  await page.clock.runFor(6000);
  await expect(status).toHaveText('运行中');
});

test('KOF97 saves remapped keys and display preferences and operates its toolbar', async ({ page, baseURL }) => {
  await mockCabinet(page, baseURL!);
  await page.goto('./kof97/');
  const settings = page.getByRole('button', { name: '控制与画面设置' });
  const iframe = page.frameLocator('iframe');
  const body = iframe.locator('body');
  const held = () => body.evaluate(() => [...(window as unknown as { pressed: Set<number> }).pressed]);
  await settings.click();
  const dialog = page.getByRole('dialog');
  await expect(body).toHaveAttribute('data-paused', 'true');
  const key = dialog.getByRole('button', { name: '设置 A 键位' });
  await key.click();
  await page.keyboard.press('KeyZ');
  await expect(key).toHaveText('Z');
  await expect(dialog.getByRole('button', { name: '设置 B 键位' })).toHaveText('X');
  await dialog.getByRole('radio', { name: 'CRT' }).check();
  await dialog.getByRole('checkbox', { name: '摇杆放右侧' }).check();
  await dialog.getByRole('button', { name: '关闭' }).click();
  await expect(body).toHaveAttribute('data-video', 'crt');
  await expect(body).toHaveAttribute('data-paused', 'false');
  await body.focus();
  await page.keyboard.down('KeyZ');
  await expect.poll(held).toEqual([0]);
  await page.keyboard.up('KeyZ');
  await expect.poll(held).toEqual([]);
  await page.getByRole('button', { name: '暂停' }).click();
  await expect(body).toHaveAttribute('data-paused', 'true');
  await page.getByRole('button', { name: '继续' }).click();
  await expect(body).toHaveAttribute('data-paused', 'false');
  await page.getByRole('button', { name: '声音' }).click();
  await expect(body).toHaveAttribute('data-volume', '0.55');
  await page.getByRole('button', { name: '重新启动游戏' }).click();
  await expect(body).toHaveAttribute('data-reset', 'true');
  await page.getByRole('button', { name: '全屏', exact: true }).click();
  await expect(page.getByRole('button', { name: '退出全屏' })).toBeVisible();
  await page.getByRole('button', { name: '退出全屏' }).click();
  await page.reload();
  await expect(body).toHaveAttribute('data-video', 'crt');
  await settings.click();
  await expect(key).toHaveText('Z');
  await expect(dialog.getByRole('checkbox', { name: '摇杆放右侧' })).toBeChecked();
  await dialog.getByRole('button', { name: '恢复默认' }).click();
  await expect(key).toHaveText('X');
});

test.describe('KOF97 touch cabinet', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  test('keeps the screen and two-thumb diagonal inputs separate and releases on cancel', async ({ page, baseURL, browserName }) => {
    test.skip(browserName !== 'chromium', 'Multi-touch dispatch uses Chromium CDP');
    await mockCabinet(page, baseURL!);
    await page.goto('./kof97/');
    const a = page.getByRole('button', { name: '按键 A' });
    await expect(a).toBeEnabled();
    const stick = await page.getByRole('group', { name: '八向摇杆' }).boundingBox();
    const attack = await a.boundingBox();
    const point = (y: number) => ({ id: 1, x: stick!.x + stick!.width * .8, y: stick!.y + stick!.height * y });
    const other = { id: 2, x: attack!.x + attack!.width / 2, y: attack!.y + attack!.height / 2 };
    const body = page.frameLocator('iframe').locator('body');
    const held = () => body.evaluate(() => [...(window as unknown as { pressed: Set<number> }).pressed].sort((a, b) => a - b));
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(.2)] });
    await expect.poll(held).toEqual([4, 7]);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(.2), other] });
    await expect.poll(held).toEqual([0, 4, 7]);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(.8), other] });
    await expect.poll(held).toEqual([0, 5, 7]);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await expect.poll(held).toEqual([]);
    await expect(page.getByRole('button', { name: '开始游戏' })).toBeInViewport({ ratio: 1 });
    const screen = (await page.locator('[data-arcade-screen]').boundingBox())!;
    expect(stick!.y).toBeGreaterThan(screen.y + screen.height);
    await page.setViewportSize({ width: 664, height: 390 });
    await expect(page.getByRole('button', { name: '开始游戏' })).toBeInViewport({ ratio: 1 });
  });
});

test('KOF97 offers local files when a configured archive cannot be downloaded', async ({ page, baseURL }) => {
  const assets = await enableAutoplay(page, baseURL!);
  await page.route(assets.href + '*.zip', route => route.fulfill({ status: 404 }));
  await page.goto('./kof97/');
  await expect(page.getByRole('status')).toHaveText('自动加载失败，可选择本机文件启动。');
  await expect(page.getByLabel('游戏 kof97.zip')).toBeVisible();
  await expect(page.getByRole('button', { name: '启动' })).toBeEnabled();
});

test('arcade retries a failed and a stalled download without opening multiple players', async ({ page, baseURL }) => {
  await mockCabinet(page, baseURL!, 'dino');
  await page.clock.install();
  const archive = new URL('games/dino/dino.zip', baseURL!).href;
  const attempts = ['failed', 'stalled'];
  let releaseStalled!: () => void;
  let stallStarted!: () => void;
  const stalled = new Promise<void>(resolve => { releaseStalled = resolve; });
  const started = new Promise<void>(resolve => { stallStarted = resolve; });
  await page.route(archive, async route => {
    const attempt = attempts.shift();
    if (attempt === 'failed') await route.abort('internetdisconnected');
    else if (attempt === 'stalled') {
      stallStarted();
      await stalled;
      await route.abort().catch(() => {});
    } else await route.fallback();
  });
  try {
    await page.goto('./dino/');
    const retry = page.getByRole('button', { name: '重试下载' });
    const status = page.getByRole('status');
    await expect(retry).toBeVisible();
    await retry.click();
    await started;
    await expect(status).toHaveText('下载游戏中');
    await page.clock.fastForward(31000);
    await expect(retry).toBeVisible();
    await retry.click();
    await expect(status).toHaveText('运行中');
    await expect(page.locator('iframe')).toHaveCount(1);
  } finally {
    releaseStalled();
  }
});

for (const { slug, title, category } of [kof97, dino, wofa]) {
  test(`published arcade ${title} uses its cover and boots the real game from the catalog`, async ({ page, baseURL }) => {
    test.skip(!process.env[`${slug.toUpperCase()}_PUBLISH_ASSET_DIR`], 'Requires the configured release build');
    test.setTimeout(60000);
    await page.goto('./');
    const entry = page.getByRole('link', { name: `${title} ${category}` });
    const cover = new URL(`games/${slug}/classic-cover.jpg`, baseURL!).href;
    await expect(entry.locator('img')).toHaveJSProperty('src', cover);
    await expect.poll(() => entry.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    const { game, bios } = arcadeArchives[slug];
    const archives = bios ? [game, bios] : [game];
    const external = cdnArchive(`games/${slug}/${game.name}`);
    const assetResponses = archives.map(({ name }) => page.waitForResponse(response =>
      external && name === game.name ? response.url() === external.url
        : new URL(response.url()).pathname === new URL(`games/${slug}/${name}`, baseURL!).pathname));
    await entry.click();
    await expect(page.locator('[data-arcade-cover]')).toHaveJSProperty('src', cover);
    if (external) await page.locator('[data-arcade-retry]').click();
    for (const response of await Promise.all(assetResponses)) expect(response.ok()).toBe(true);
    await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 45000 });
    const player = page.frameLocator(`iframe[title="${title}游戏"]`);
    await expect(player.locator('canvas.ejs_canvas')).toBeVisible();
    await expect(page.getByRole('button', { name: '投币', exact: true })).toBeEnabled();
    await expect(page.getByRole('button', { name: '启动', exact: true })).toBeHidden();
  });
}

test('published arcade initializes FBNeo while the game archive is still downloading', async ({ page, baseURL }) => {
  test.skip(!process.env.DINO_PUBLISH_ASSET_DIR, 'Requires the configured release build');
  test.setTimeout(60000);
  const archive = new URL('games/dino/dino.zip', baseURL!).pathname;
  let failDownload!: () => void;
  const downloading = new Promise<void>(resolve => { failDownload = resolve; });
  await page.route(url => url.pathname === archive, async route => {
    await downloading;
    await route.abort('failed').catch(() => {});
  }, { times: 1 });

  const arcadeRequests: string[] = [];
  const recordArcadeRequest = (request: Request) => {
    const { pathname } = new URL(request.url());
    if (pathname.includes('/arcade/') || pathname.endsWith('.zip')) arcadeRequests.push(pathname);
  };
  page.on('request', recordArcadeRequest);
  await page.goto('./');
  page.off('request', recordArcadeRequest);
  expect(arcadeRequests).toEqual([]);

  const status = page.getByRole('status');
  try {
    const requested = page.waitForRequest(request => new URL(request.url()).pathname === archive);
    await page.getByRole('link', { name: '恐龙快打 街机动作' }).click();
    await requested;
    const player = page.frameLocator('iframe');
    await expect.poll(() => player.locator('body').evaluate(() => {
      const scope = window as Window & { EJS_emulator?: { Module?: unknown } };
      return Boolean(scope.EJS_emulator?.Module);
    }), { timeout: 15000 }).toBe(true);
    await expect(status).toHaveText('下载游戏中');
  } finally {
    failDownload();
  }

  await expect(status).toHaveText('自动加载失败，可选择本机文件启动。');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('button', { name: '重试下载' }).click();
  await expect(status).toHaveText('运行中', { timeout: 30000 });
  await expect(page.locator('iframe')).toHaveCount(1);
});

test('published arcade replaces a stale archive and reuses the shared core on later visits', async ({ page, baseURL }) => {
  test.skip(!process.env.DINO_PUBLISH_ASSET_DIR || !process.env.WOFA_PUBLISH_ASSET_DIR, 'Requires the configured release build');
  test.setTimeout(90000);
  const archive = new URL('games/dino/dino.zip', baseURL!).href;
  const cached = (url: string) => page.evaluate(async resource => {
    const cache = await caches.open('funny-coll-arcade-v1');
    return (await cache.match(resource))?.headers.get('x-arcade-version');
  }, url);
  await page.goto('./');
  await page.evaluate(async resource => {
    const cache = await caches.open('funny-coll-arcade-v1');
    await cache.put(resource, new Response('old release', { headers: { 'x-arcade-version': 'older' } }));
  }, archive);
  const requests: string[] = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (/fbneo-legacy-wasm\.data$|\.zip$/.test(path)) requests.push(path);
  });
  const ready = async (path: string) => {
    await page.goto(path);
    await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 45000 });
  };
  await ready('./dino/');
  await expect.poll(() => cached(archive)).toMatch(/^[a-f0-9]{64}$/);
  expect(requests.map(path => path.split('/').pop()).sort()).toEqual(['dino.zip', 'fbneo-legacy-wasm.data']);
  requests.length = 0;
  await ready('./dino/');
  expect(requests).toEqual([]);
  await ready('./wofa/');
  expect(requests.map(path => path.split('/').pop())).toEqual(['wofa.zip']);
});

for (const [slug, core, action] of [['dkc', 'snes9x', '按键 B'], ['mslug', 'fbneo', '射击']] as const) {
  test(`${slug} boots the original content with its own core and controls`, async ({ page }) => {
    test.setTimeout(45000);
    await page.goto(`./${slug}/`);
    await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 35000 });
    const frame = page.frameLocator('iframe');
    await expect(frame.locator('#arcade-player')).toHaveAttribute('data-core', core);
    await expect(frame.locator('canvas.ejs_canvas')).toBeVisible();
    await expect(page.getByRole('button', { name: action })).toBeEnabled();
    await expect(page.getByRole('button', { name: slug === 'mslug' ? '投币' : '选择', exact: true })).toBeEnabled();
    await expect(page.getByRole('button', { name: '开始游戏' })).toBeEnabled();
  });
}
