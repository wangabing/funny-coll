import { expect, test } from '@playwright/test';
import { arcadeArchives } from '../../src/arcade/archives';
import { contra, games } from '../../src/data/games';

const arcadeAssets = [
  ['kof97', 'KOF97_PUBLISH_ASSET_DIR'],
  ['dino', 'DINO_PUBLISH_ASSET_DIR'],
  ['wofa', 'WOFA_PUBLISH_ASSET_DIR'],
] as const;

test.describe('published Pages artifact', () => {
  test.skip(arcadeAssets.every(([, variable]) => !process.env[variable]), 'Requires the configured release build');

  for (const game of games) {
    test(`published route and resources for ${game.title}`, async ({ page, request, baseURL }) => {
      const url = (path: string) => new URL(path, baseURL!).href;
      const arcade = arcadeAssets.find(([slug]) => slug === game.slug);
      const archives = arcade && arcadeArchives[arcade[0]];
      const cover = arcade ? `games/${game.slug}/classic-cover.jpg` : game.cover;
      const resources = [cover];
      if (arcade && archives) {
        resources.push(`games/${game.slug}/${archives.game.name}`);
        if (archives.bios) resources.push(`games/${game.slug}/${archives.bios.name}`);
      }
      if (game.slug === contra.slug) resources.push(contra.cartridge);

      await page.route('https://cloud.umami.is/**', route => route.abort());
      await page.goto('./');
      const link = page.locator(`main a[href="${new URL(url(game.slug + '/')).pathname}"]`);
      await expect(link).toBeVisible();
      await expect(link.locator('img'), `${game.title} 首页封面 ${cover}`).toHaveAttribute('src', new URL(url(cover)).pathname);
      for (const path of resources) {
        const response = await request.head(url(path));
        expect(response.ok(), `${game.title} 缺少发布资源 ${path}`).toBe(true);
      }
      const response = await page.goto(url(game.slug + '/'));
      expect(response?.ok(), `${game.title} 直接访问失败`).toBe(true);
      await expect(page.getByRole('heading', { name: game.title, exact: true })).toBeVisible();
      if (game.slug === 'tetris') {
        await page.getByRole('button', { name: '开始', exact: true }).click();
        await expect(page.getByRole('status')).toHaveText('对局中');
      }
      if (game.slug === 'station') {
        await page.getByRole('button', { name: '开始 45 秒' }).click();
        await expect(page.getByRole('button', { name: '停车', exact: true })).toBeVisible();
      }
      if (game.slug === contra.slug) {
        await expect(page.getByRole('status')).toHaveText('运行中');
        await expect(page.locator('[data-cart]')).toHaveText(contra.cartridgeTitle);
      }
    });
  }
});
