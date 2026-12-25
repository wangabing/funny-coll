import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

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
  await expect(page.getByRole('heading', { name: '星尘画布' })).toBeVisible();
  await page.getByRole('link', { name: '返回合集' }).click();
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
});

test('the three experiments expose their own core loop', async ({ page }) => {
  await page.goto('./silk/');
  const canvas = page.locator('#silk-canvas');
  const box = await canvas.boundingBox();
  await page.mouse.move(box!.x + box!.width * .35, box!.y + box!.height * .4);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width * .7, box!.y + box!.height * .6, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByRole('status')).toHaveText('1 笔光线，继续让它生长');
  await page.getByRole('button', { name: '保存' }).click();
  await expect(page.getByRole('status')).toHaveText('作品已保存为 PNG');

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

  await page.goto('./song-maker/');
  await page.getByRole('button', { name: '旋律第 1 拍，第 8 行' }).click();
  await expect(page.getByRole('button', { name: '旋律第 1 拍，第 8 行' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: '旋律第 1 拍，第 8 行' }).click();
  await expect(page.getByRole('button', { name: '旋律第 1 拍，第 8 行' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '卡农' }).click();
  await expect(page.getByRole('button', { name: '旋律第 1 拍，第 8 行' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '旋律第 1 拍，第 1 行' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: /播放/ }).click();
  await expect(page.getByRole('status')).toHaveText('正在播放你的短歌');
  await page.getByRole('button', { name: /停止循环/ }).click();
  await expect(page.getByRole('status')).toContainText('编曲已暂停');
});

test('experiments remain usable on a narrow viewport and pass axe', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of ['silk/', 'earth/', 'song-maker/']) {
    await page.goto(`./${path}`);
    await expect(page.getByRole('link', { name: '返回合集' })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map(({ id }) => id), `${path}: ${JSON.stringify(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })))}`).toEqual([]);
  }
});
