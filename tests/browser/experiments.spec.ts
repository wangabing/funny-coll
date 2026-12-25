import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

const silkFrame = (page: Page) => page.frameLocator('iframe[title="星尘画布 生成艺术"]');
const songFrame = (page: Page) => page.frameLocator('iframe[title="声音格子 音乐创作"]');

async function checkImages(images: Locator, count: number) {
  await expect(images).toHaveCount(count);
  await expect.poll(() => images.evaluateAll(elements =>
    elements.every(el => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0 && el.naturalHeight > 0)
    && elements.length > 0
  )).toBe(true);
}

test('catalog is grouped with a category rail and collapsible sections', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
  await expect(page.getByRole('complementary', { name: '项目分类' })).toBeVisible();
  await expect(page.getByRole('link', { name: /互动实验/ })).toBeVisible();
  await expect(page.getByRole('link', { name: '星尘画布 生成艺术' })).toBeVisible();
  await expect(page.getByRole('link', { name: '风的地球 数据漫游' })).toBeVisible();
  await expect(page.getByRole('link', { name: '声音格子 音乐创作' })).toBeVisible();
  await expect(page.getByRole('link', { name: '慢慢开 3D 休闲驾驶' })).toBeVisible();

  const experiments = page.locator('details#experiments');
  await expect(experiments).toHaveAttribute('open', '');
  await experiments.locator('summary').click();
  await expect(experiments).not.toHaveAttribute('open', '');
  await experiments.locator('summary').click();
  await expect(experiments).toHaveAttribute('open', '');

  await page.getByRole('link', { name: '星尘画布 生成艺术' }).click();
  await expect(silkFrame(page).locator('#sparks')).toBeVisible();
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

test('Song Maker settings and confirmation are reachable at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./song-maker/');
  const frame = songFrame(page);
  await frame.locator('#settings-button').click();
  await expect(frame.locator('#submit')).toBeInViewport();
  await frame.locator('#submit').click();
  await expect(frame.locator('#settings-modal')).toHaveCount(0);
});

test('Earth controls', async ({ page }) => {
  await page.goto('./earth/');
  await expect(page.locator('#earth-direction')).toHaveText('035°');
  await expect(page.locator('#earth-speed')).toHaveText('12 km/h');
  await page.getByLabel('观察区域').selectOption('east');
  await expect(page.locator('#earth-direction')).toHaveText('126°');
  await expect(page.locator('#earth-speed')).toHaveText('17 km/h');
  await page.getByRole('button', { name: '暂停风场' }).click();
  await expect(page.getByRole('button', { name: '继续风场' })).toBeVisible();
  await page.getByRole('button', { name: '放大地球' }).click();
  await expect(page.locator('#earth-zoom-level')).toHaveText('115%');
  await page.getByRole('button', { name: '缩小地球' }).click();
  await expect(page.locator('#earth-zoom-level')).toHaveText('100%');
});

test('Earth remains usable on a narrow viewport and pass axe', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of ['earth/']) {
    await page.goto(`./${path}`);
    await expect(page.getByRole('link', { name: '返回合集' })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map(({ id }) => id), `${path}: ${JSON.stringify(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })))}`).toEqual([]);
  }
});
