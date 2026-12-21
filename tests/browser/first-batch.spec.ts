import { existsSync, readFileSync } from 'node:fs';
import { zipSync } from 'fflate';
import { expect, test } from './fixtures';
import { makeDemo } from '../../src/nes/demo';

for (const [slug, title] of [['chip-dale', '松鼠大战'], ['bomberman-2', '炸弹人 II']]) {
  test('published ' + title + ' 随站加载或本机导入、错误恢复', async ({ page, baseURL }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    const path = 'games/' + slug + '/' + slug + '.nes';
    const file = 'public/' + path;
    const bundled = existsSync(file);
    const url = new URL(path, baseURL).href;
    const romRequests: string[] = [];
    page.on('request', r => { if (r.url().endsWith('.nes') || r.method() !== 'GET') romRequests.push(r.url()); });
    const request = bundled && page.waitForResponse(url);
    await page.goto('./' + slug + '/');
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    if (request) {
      expect((await (await request).body()).equals(readFileSync(file))).toBe(true);
      await expect(page.locator('[data-notice-panel]')).toBeHidden();
    } else {
      await expect(page.getByRole('status')).toHaveText('等待卡带');
      await expect(page.locator('[data-open-primary]')).toBeInViewport();
      const picker = page.locator('[data-file]');
      await picker.setInputFiles({ name: 'empty.nes', mimeType: 'application/octet-stream', buffer: Buffer.from([1, 2]) });
      await expect(page.locator('[data-notice]')).toContainText('iNES');
      await picker.setInputFiles({ name: 'demo.nes', mimeType: 'application/octet-stream', buffer: Buffer.from(makeDemo()) });
    }
    await expect(page.getByRole('status')).toHaveText('运行中');
    await expect.poll(() => page.locator('canvas').evaluate(canvas =>
      new Set(new Uint32Array(canvas.getContext('2d')!.getImageData(0, 0, 256, 240).data.buffer)).size,
    )).toBeGreaterThan(5);
    await page.getByRole('button', { name: '暂停' }).click();
    await expect(page.getByRole('status')).toHaveText('已暂停');
    expect(romRequests).toEqual(bundled ? [url] : []);
    if (bundled) {
      await page.route(url, route => route.fulfill({ body: Buffer.from([1]) }), { times: 1 });
      await page.reload();
      await expect(page.locator('[data-open-primary]')).toBeVisible();
      await page.locator('[data-retry]').click();
      await expect(page.getByRole('status')).toHaveText('运行中');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.getByRole('link', { name: '返回合集' }).click();
    await expect(page).toHaveURL(baseURL!);
  });
}

const snowArchive = 'release-assets/snowbros/snowbros.zip';
if (existsSync(snowArchive)) {
  test('published 雪人兄弟随站 ZIP 自动下载和内核启动', async ({ page }) => {
    const download = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/games/snowbros/snowbros.zip'));
    await page.goto('./snowbros/');
    expect((await (await download).body()).equals(readFileSync(snowArchive))).toBe(true);
    await expect(page.locator('[data-arcade-form]')).toBeHidden();
    await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 20000 });
    await expect(page.frameLocator('iframe').locator('canvas').first()).toBeVisible();
  });
}

test('published 雪人兄弟本机 ZIP 缺件提示和双人按键分发', async ({ page }) => {
  if (existsSync(snowArchive)) {
    // Exercise the local recovery path after a corrupt download.
    await page.route('**/games/snowbros/snowbros.zip*', route => route.fulfill({ body: Buffer.from([1]) }));
  }
  await page.goto('./snowbros/');
  const game = page.locator('input[name=game]');
  const submit = page.locator('[data-arcade-start]');
  const archive = (entries: Record<string, number>) => ({
    name: 'snowbros.zip', mimeType: 'application/zip',
    buffer: Buffer.from(zipSync(Object.fromEntries(Object.entries(entries).map(([k, size]) => [k, new Uint8Array(size)])))),
  });
  await game.setInputFiles(archive({ 'sn6.bin': 131072 }));
  await submit.click();
  await expect(page.getByRole('status')).toContainText('缺少');
  await expect(page.locator('iframe')).toHaveCount(0);
  // An inert ZIP and an instrumented emulator boundary test keyboard routing only.
  await page.route('**/arcade/4.2.3/loader.js', route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      let frame = 0;
      window.EJS_emulator = {
        play(){}, pause(){}, setVolume(){}, enableShader(){},
        gameManager: {
          getFrameNum(){ return ++frame; },
          simulateInput(p, id, value) { document.body.dataset['pad' + p + '-' + id] = value; }
        }
      };
      window.EJS_onGameStart();
    `,
  }));
  await game.setInputFiles(archive({ 'sn6.bin': 131072, 'sn5.bin': 131072, 'sbros-4.29': 32768, 'sbros-1.41': 524288 }));
  await submit.click();
  await expect(page.getByRole('status')).toHaveText('运行中');
  const body = page.frameLocator('iframe').locator('body');
  for (const [code, pad, id] of [['KeyX', 0, 0], ['KeyG', 1, 0], ['KeyQ', 1, 2], ['KeyE', 1, 3], ['KeyW', 1, 4], ['KeyF', 1, 8]] as const) {
    await page.keyboard.down(code);
    await expect(body).toHaveAttribute(`data-pad${pad}-${id}`, '1');
    await page.keyboard.up(code);
    await expect(body).toHaveAttribute(`data-pad${pad}-${id}`, '0');
  }
});
