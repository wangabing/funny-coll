import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';

const silkFrame = (page: Page) => page.frameLocator('iframe[title="星尘画布 生成艺术"]');
const songFrame = (page: Page) => page.frameLocator('iframe[title="声音格子 音乐创作"]');

async function checkImages(images: Locator, count: number) {
  await expect(images).toHaveCount(count);
  await expect.poll(() => images.evaluateAll(elements =>
    elements.every(el => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0 && el.naturalHeight > 0)
    && elements.length > 0
  )).toBe(true);
}

test('catalog lists the three interactive experiments', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
  await expect(page.getByRole('link', { name: /互动实验/ })).toBeVisible();
  await expect(page.getByRole('link', { name: '星尘画布 生成艺术' })).toBeVisible();
  await expect(page.getByRole('link', { name: '声音格子 音乐创作' })).toBeVisible();
  await expect(page.getByRole('link', { name: '慢慢开 3D 休闲驾驶' })).toBeVisible();
  await expect(page.getByRole('link', { name: /风的地球/ })).toHaveCount(0);
  await expect(page.locator('details#experiments .entries > li')).toHaveCount(3);
});

test('Silk runs the original drawing loop and exposes its controls after a stroke', async ({ page }) => {
  await page.goto('./silk/');
  const frame = silkFrame(page);
  await expect(frame.locator('a, #btn-share')).toHaveCount(0);
  await expect(frame.locator('body')).not.toContainText(/share|app store|facebook|twitter/i);
  const canvas = frame.locator('#silk-1');
  await expect(canvas).toHaveCount(1);
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width * .32, box!.y + box!.height * .42);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width * .68, box!.y + box!.height * .58, { steps: 12 });
  await page.mouse.up();
  await expect.poll(() => frame.locator('#btn-new').evaluate(element => getComputedStyle(element).opacity)).not.toBe('0');
  await frame.locator('#selected-color-icon').click();
  await expect.poll(() => frame.locator('.color-and-symmetry-row').evaluate(element => getComputedStyle(element).opacity)).toBe('1');
  await frame.locator('#toggle-mirror').click();
  await frame.getByRole('button', { name: '保存图片' }).click();
  await expect(frame.locator('#download-image')).toHaveAttribute('src', /^data:image\/png/);
  await checkImages(frame.locator('#download-image'), 1);
  await frame.locator('#btn-new').click();
});

test('Song Maker shows its loading and settings images and keeps settings on the same URL', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto('./song-maker/', { waitUntil: 'domcontentloaded' });
  const frame = songFrame(page);
  await checkImages(frame.locator('#loading-modal img'), 1);
  await expect(frame.locator('#loading-modal')).toHaveCount(0);
  await expect(frame.locator('a[href], #header-about, #about-modal, #share-modal')).toHaveCount(0);
  await expect(frame.locator('#header-logo')).toHaveText('声音格子');
  await expect(frame.locator('#current-score')).toHaveText('自定义作品');
  await expect(frame.locator('#library option')).toHaveCount(5);
  const url = await frame.locator('body').evaluate(el => el.ownerDocument.URL);
  const settings = frame.getByRole('button', { name: '设置', exact: true });
  await settings.click();
  await checkImages(frame.locator('.start-song img'), 9);
  await expect(frame.locator('#settings-modal .select-wrap').first()).toHaveCSS('background-image', /url\(/);
  const bars = frame.locator('#bars');
  const initial = Number(await bars.inputValue());
  await frame.getByRole('button', { name: '增加长度' }).click();
  await expect(bars).toHaveValue(String(initial + 1));
  await frame.getByRole('button', { name: '应用设置' }).click();
  await expect(frame.locator('#settings-modal')).toHaveCount(0);
  expect(await frame.locator('body').evaluate(el => el.ownerDocument.URL)).toBe(url);
  await settings.click();
  await expect(bars).toHaveValue(String(initial + 1));
  await frame.getByRole('button', { name: '减少长度' }).click();
  await expect(bars).toHaveValue(String(initial));
  await frame.getByRole('button', { name: '关闭设置' }).click();
  await expect(frame.locator('#settings-modal')).toHaveCount(0);
  await frame.getByRole('button', { name: '返回合集' }).click();
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Song Maker renders the nine instrument icons and both local downloads', async ({ page }) => {
  await page.goto('./song-maker/');
  const frame = songFrame(page);
  await expect(frame.locator('#grid-container')).toHaveCount(1);
  await expect(frame.locator('#loading-modal')).toHaveCount(0);
  for (const [selector, names] of [
    ['#instrument-toggle-button', ['木琴', '钢琴', '弦乐', '木管', '合成器']],
    ['#percussion-toggle-button', ['电子', '木块', '鼓组', '康加鼓']],
  ] as const) {
    const button = frame.locator(selector);
    for (const name of names) {
      await expect(button).toHaveText(name);
      expect(await button.evaluate(el => getComputedStyle(el, '::before').backgroundImage)).toMatch(/^url\(/);
      await button.click();
    }
  }
  await expect(frame.locator('#save-button')).toBeDisabled();
  const canvas = frame.locator('#instrument-canvas');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width * .12, box!.y + box!.height * .45);
  await frame.locator('#play-button').click();
  await expect(frame.locator('#play-button')).toHaveClass(/playing/);
  await frame.locator('#play-button').click();
  await expect(frame.locator('#play-button')).not.toHaveClass(/playing/);
  for (const [format, header] of [['midi', 'MThd'], ['wav', 'RIFF']]) {
    await frame.getByRole('button', { name: '导出' }).click();
    const pending = page.waitForEvent('download');
    await frame.locator(`[data-format="${format}"]`).click();
    const download = await pending;
    const stream = await download.createReadStream();
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    const data = Buffer.concat(chunks);
    expect(data.subarray(0, 4).toString()).toBe(header);
    expect(data.length).toBeGreaterThan(44);
  }
});

test('Canon loads into the editable piano grid and safeguards occupied bars', async ({ page }) => {
  await page.goto('./song-maker/');
  const frame = songFrame(page);
  await expect(frame.locator('#loading-modal')).toHaveCount(0);
  const length = frame.getByRole('combobox', { name: '小节数' });
  const plus = frame.getByRole('button', { name: '增加一小节' });
  const minus = frame.getByRole('button', { name: '减少一小节' });
  await length.selectOption('1');
  await expect(minus).toBeDisabled();
  await length.selectOption('192');
  await expect(plus).toBeDisabled();
  await frame.locator('#more-scores').selectOption('卡农 · 轻鼓短版');
  await expect(frame.locator('#current-score')).toHaveText('卡农 · 轻鼓短版');
  await expect(length).toHaveValue('16');
  await expect(frame.locator('#instrument-toggle-button')).toHaveText('钢琴');
  await expect(frame.locator('#save-button')).toBeEnabled();

  async function midi() {
    await frame.locator('#save-button').click();
    const pending = page.waitForEvent('download');
    await frame.locator('[data-format="midi"]').click();
    const chunks = [];
    for await (const chunk of await (await pending).createReadStream()) chunks.push(chunk);
    return Buffer.concat(chunks);
  }
  const score = await midi();
  expect(score.length).toBeGreaterThan(2500);
  await plus.click();
  await expect(length).toHaveValue('17');
  await minus.click();
  expect((await midi()).equals(score)).toBe(true);
  await minus.click();
  await frame.getByRole('button', { name: '取消' }).click();
  await expect(length).toHaveValue('16');
  await length.selectOption('8');
  await frame.getByRole('button', { name: '缩短画卷' }).click();
  await expect(length).toHaveValue('8');
  await frame.locator('#undo-button').click();
  await expect(length).toHaveValue('16');
  expect((await midi()).equals(score)).toBe(true);
  await frame.locator('#more-scores').selectOption('致爱丽丝');
  await frame.getByRole('button', { name: '取消' }).click();
  await expect(length).toHaveValue('16');
});

test('long piano scores retain their title, meter and notes through cancel, reset and undo', async ({ page }) => {
  await page.goto('./song-maker/');
  const frame = songFrame(page);
  await expect(frame.locator('#loading-modal')).toHaveCount(0);
  const select = frame.getByRole('combobox', { name: /选择曲目/ });
  const current = frame.locator('#current-score');
  const bars = frame.locator('#song-length select');
  const load = frame.getByRole('button', { name: '载入曲谱' });
  await select.selectOption('卡农');
  await expect(bars).toHaveValue('57');
  await expect(select).toHaveAccessibleName('选择曲目，当前为卡农 · 钢琴长版');
  await expect(select.getByRole('option', { name: /钢琴长版.*3:21/ })).toHaveCount(1);
  await frame.getByRole('button', { name: '增加一小节' }).click();
  await select.selectOption('reload');
  await load.click();
  await expect(bars).toHaveValue('57');
  await select.selectOption('欢乐颂');
  await expect(current).toHaveText('卡农 · 钢琴长版');
  await frame.getByRole('button', { name: '取消' }).click();
  await expect(select).toHaveValue('卡农');
  await select.selectOption('欢乐颂');
  await load.click();
  await expect(current).toHaveText('欢乐颂 · 钢琴主题');
  await expect(bars).toHaveValue('48');
  await select.selectOption('致爱丽丝');
  await load.click();
  await expect(bars).toHaveValue('125');
  await expect(current).toHaveText('致爱丽丝');
  await frame.locator('#settings-button').click();
  await expect(frame.locator('#subdivision')).toHaveValue('12');
  await expect(frame.locator('#octaves')).toHaveValue('6');
  await frame.locator('#cancel').click();
  await expect(frame.locator('#settings-modal')).toHaveCount(0);
  // Desktop uses the header button, narrow screens use the bottom toolbar.
  await frame.getByRole('button', { name: '重新开始', exact: true }).click();
  await expect(current).toHaveText('自定义作品');
  await frame.locator('#undo-button').click();
  await expect(current).toHaveText('致爱丽丝');
  await frame.locator('#undo-button').click();
  await expect(select).toHaveValue('欢乐颂');
  await expect(bars).toHaveValue('48');
});

test('a locally exported MIDI opens on the grid and a long WAV reaches the last bar', async ({ page }) => {
  await page.goto('./song-maker/');
  const frame = songFrame(page);
  await expect(frame.locator('#loading-modal')).toHaveCount(0);
  await frame.locator('#more-scores').selectOption('卡农');
  await frame.locator('#save-button').click();
  const pending = page.waitForEvent('download');
  await frame.locator('[data-format="midi"]').click();
  const midi = await pending;
  const data = [];
  for await (const part of await midi.createReadStream()) data.push(part);
  await frame.locator('#score-file').setInputFiles({
    name: '试听.mid', mimeType: 'audio/midi', buffer: Buffer.concat(data),
  });
  await frame.getByRole('button', { name: '载入曲谱' }).click();
  await expect(frame.locator('#current-score')).toHaveText('本机 · 试听');
  await expect(frame.locator('#song-length select')).toHaveValue('57');
  await frame.locator('#save-button').click();
  const audio = page.waitForEvent('download');
  await frame.locator('[data-format="wav"]').click();
  const parts = [];
  for await (const part of await (await audio).createReadStream()) parts.push(part);
  const wav = Buffer.concat(parts);
  expect(wav.toString('ascii', 0, 4)).toBe('RIFF');
  expect(wav.readUInt32LE(40)).toBe(wav.length - 44);
  expect((wav.length - 44) / wav.readUInt32LE(28)).toBeCloseTo(57 * 4 * 60 / 68, 2);
  expect(wav.subarray(-4 * wav.readUInt32LE(28)).some(sample => sample !== 0)).toBe(true);
});

test('Song Maker settings and confirmation are reachable at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./song-maker/');
  const frame = songFrame(page);
  await expect(frame.locator('#score-tools')).toBeInViewport({ ratio: 1 });
  await frame.getByRole('button', { name: '增加一小节' }).click();
  await expect(frame.locator('#song-length select')).toHaveValue('2');
  await frame.locator('#settings-button').click();
  await expect(frame.locator('#bars')).toHaveValue('2');
  await expect(frame.locator('#submit')).toBeInViewport();
  await frame.locator('#submit').click();
  await expect(frame.locator('#settings-modal')).toHaveCount(0);
  await frame.locator('#more-scores').selectOption('卡农 · 纯钢琴短版');
  await expect(frame.locator('#current-score')).toHaveText('卡农 · 纯钢琴短版');
  await expect(frame.locator('#score-tools')).toBeInViewport({ ratio: 1 });
  await frame.getByRole('button', { name: '重新开始', exact: true }).click();
  await expect(frame.locator('#current-score')).toHaveText('自定义作品');
  await frame.getByRole('button', { name: '撤销', exact: true }).click();
  await expect(frame.locator('#current-score')).toHaveText('卡农 · 纯钢琴短版');
});

test('Slow Roads loads the full local production bundle and preserves its game shell', async ({ page }) => {
  await page.goto('./slow-roads/');
  const frame = page.frameLocator('iframe[title="慢慢开 3D 休闲驾驶"]');
  await expect(frame.locator('#game-main')).toHaveCount(1);
  await expect(frame.locator('#render-canvas')).toHaveCount(1);
  await expect(frame.getByRole('heading', { name: '慢慢开' })).toBeVisible();
  await expect(frame.getByRole('button', { name: '开始' })).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1366);
});

test('the three experiments remain usable at 320px without outer overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of ['silk/', 'song-maker/', 'slow-roads/']) {
    await page.goto(`./${path}`);
    await expect(page.locator('iframe')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
