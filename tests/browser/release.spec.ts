import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';
import { arcadeArchives } from '../../src/arcade/archives';
import { arcadeGames, type ArcadeGameId } from '../../src/arcade/cabinet';
import { dosGames } from '../../src/dos/games';
import { games, nesGames, pal } from '../../src/data/games';
import { cdnArchive } from '../../src/game/cdn-config';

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
      const archives = Object.hasOwn(arcadeGames, game.slug) ? arcadeArchives[game.slug as ArcadeGameId] : undefined;
      const cover = arcade ? `games/${game.slug}/classic-cover.jpg` : game.cover;
      const resources = [cover];
      const nes = Object.values(nesGames).find(entry => entry.slug === game.slug);
      const localOnly = game.slug === 'gunsmoke' ? !existsSync('public/' + nes!.cartridge)
        : (game.slug === 'ssriders' || game.slug === 'twinspri') &&
          !existsSync((process.env[game.slug.toUpperCase() + '_PUBLISH_ASSET_DIR'] ?? 'release-assets/' + game.slug) + '/' + archives!.game.name);
      if (archives && !localOnly) {
        resources.push(`games/${game.slug}/${archives.game.name}`);
        if (archives.bios) resources.push(`games/${archives.sharedBios ?? game.slug}/${archives.bios.name}`);
      }
      if (nes && !localOnly) resources.push(nes.cartridge);
      if (game.slug === pal.slug) resources.push('games/pal/dos.zip');
      if (Object.hasOwn(dosGames, game.slug)) {
        resources.push(`games/${game.slug}/dos.zip`, 'dos/8.5.4/emulators.js', 'dos/8.5.4/wdosbox.wasm');
      }

      await page.route('https://cloud.umami.is/**', route => route.abort());
      await page.goto('./');
      const link = page.locator(`main a[href="${new URL(url(game.slug + '/')).pathname}"]`);
      await expect(link).toBeVisible();
      await expect(link.locator('img'), `${game.title} 首页封面 ${cover}`).toHaveAttribute('src', new URL(url(cover)).pathname);
      for (const path of resources) {
        const response = await request.head(cdnArchive(path)?.url ?? url(path));
        expect(response.ok(), `${game.title} 缺少发布资源 ${path}`).toBe(true);
      }
      const response = await page.goto(url(game.slug + '/'));
      expect(response?.ok(), `${game.title} 直接访问失败`).toBe(true);
      await expect(page.getByRole('heading', { name: game.title, exact: true })).toBeVisible();
      if (localOnly) {
        await expect(page.getByRole('button', { name: '玩原创练习' })).toBeVisible();
        await expect(page.getByRole('status')).toHaveText(nes ? '等待卡带' : '等待本机文件');
        return;
      }
      if (game.slug === 'ssriders' || game.slug === 'twinspri') {
        await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 25000 });
      }
      if (game.slug === 'tetris') {
        await page.getByRole('button', { name: '开始', exact: true }).click();
        await expect(page.getByRole('status')).toHaveText('对局中');
      }
      if (nes) {
        await expect(page.getByRole('status')).toHaveText('运行中');
        await expect(page.locator('[data-cart]')).toHaveText(nes.cartridgeTitle);
      }
      if (game.slug === pal.slug && !cdnArchive('games/pal/dos.zip')) {
        await expect(page.getByRole('status')).toHaveText('DOS 版已就绪');
      }
    });
  }
});
