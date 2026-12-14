import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';

const base = new URL(process.argv[2] ?? 'https://fun.xiaozhan.info/');
const requested = process.argv.slice(3);
const games = [
  { slug: 'wind-dance', title: '轩辕剑外传：枫之舞', archive: 'dos.zip', directory: 'public' },
  { slug: 'xuan-yuan-2', title: '轩辕剑贰', archive: 'dos.zip', directory: 'public' },
  { slug: 'jinyong', title: '金庸群侠传', archive: 'dos.zip', directory: 'public' },
  { slug: 'chrono-trigger', title: '时空之轮', archive: 'chrono-trigger.zip', directory: 'release-assets', edition: 'CHRONO TRIGGER · 简中剧情版' },
  { slug: 'final-fantasy-6', title: '最终幻想 VI', archive: 'final-fantasy-6.zip', directory: 'release-assets', edition: 'FINAL FANTASY VI · 简中剧情版' },
];
const releases = requested.length ? games.filter(({ slug }) => requested.includes(slug)) : games;
if (requested.some(slug => !releases.some(game => game.slug === slug))) throw Error('未识别的游戏路径。');
const browser = await chromium.launch();

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
try {
  for (const { slug, title, archive, directory, edition } of releases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    try {
      await page.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
      const path = `games/${slug}/${archive}`;
      const source = directory === 'public' ? `public/${path}` : `release-assets/${slug}/${archive}`;
      const response = await page.request.get(new URL(path, base).href, { timeout: 150000 });
      expect(response.ok()).toBe(true);
      const digest = sha256(await response.body());
      expect(digest).toBe(sha256(await readFile(source)));
      await page.goto(base.href);
      const entry = page.getByRole('link', { name: new RegExp(title) });
      await expect.poll(() => entry.locator('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
      await entry.tap();
      if (edition) await expect(page.getByText(edition, { exact: true })).toBeVisible();
      const dos = archive === 'dos.zip';
      if (dos) await page.getByRole('button', { name: '开始游戏' }).tap();
      await expect(page.getByRole('status').first()).toHaveText('运行中', { timeout: 150000 });
      const canvas = dos ? page.locator('canvas') : page.frameLocator('iframe').locator('canvas');
      await expect(canvas).toBeVisible();
      await page.getByRole('link', { name: '返回合集' }).tap();
      await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
      console.log(`${title} ${digest}`);
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
