import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';

async function enter(page: Page, title: string) {
  await page.goto('./');
  await page.getByRole('link', { name: new RegExp(title) }).click();
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  await expect(page.getByRole('status')).not.toBeEmpty();
  await page.getByText('开局提示').click();
  await expect(page.locator('details')).toHaveAttribute('open', '');
  await page.getByText('开局提示').click();
}

test('贪吃蛇吃果、暂停、撞墙、重开和最高分', async ({ page }) => {
  await enter(page, '贪吃蛇');
  await page.getByRole('button', { name: '开始', exact: true }).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#score')).not.toHaveText('000');
  await page.keyboard.press('Space');
  await expect(page.getByRole('status')).toHaveText('已暂停');
  await page.keyboard.press('ArrowUp');
  await page.getByText('继续', { exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('撞到了！');
  await page.getByText('再来一局').click();
  await expect(page.locator('#score')).toHaveText('000');
  await page.reload();
  await expect(page.locator('#best')).not.toHaveText('000');
});

test('扫雷首击、右键、数字连开、触雷、重开与胜局', async ({ page }) => {
  await enter(page, '扫雷');
  const cells = page.locator('#board button');
  // Leave cell 8 for the last move. Mines occupy cells 0–7, 9 and 10.
  await page.evaluate(() => {
    let index = 0;
    Math.random = () => index++ % 10 < 8 ? 0 : 0.02;
  });
  await cells.first().click({ button: 'right' });
  await expect(page.locator('#left')).toHaveText('009');
  await cells.nth(80).click();
  await expect(cells.nth(80)).toHaveClass('open');
  await cells.nth(9).click();
  await expect(page.getByRole('status')).toHaveText('踩雷了！');
  await page.getByText('重开').click();
  await cells.nth(80).click();
  await expect(cells.nth(8)).not.toHaveClass('open');
  await cells.nth(7).click({ button: 'right' });
  await cells.nth(17).click();
  await expect(cells.nth(8)).toHaveClass('open');
  await expect(page.getByRole('status')).toHaveText('排雷成功！');
  await page.getByText('中级 · 22 雷').click();
  await expect(cells).toHaveCount(144);
  await expect(page.locator('#left')).toHaveText('022');
});

test('五子棋键盘对弈、悔棋、同屏胜负与重新开局', async ({ page }) => {
  await enter(page, '五子棋');
  const board = page.locator('#board button');
  await board.nth(112).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect(board.nth(113)).toHaveClass(/black/);
  await expect(page.locator('.white.last')).toHaveCount(1);
  await page.getByText('悔棋', { exact: true }).click();
  await expect(page.locator('#moves')).toHaveText('黑棋先行');
  await page.getByText('同屏双人').click();
  for (const i of [0, 15, 1, 16, 2, 17, 3, 18, 4]) await board.nth(i).click();
  await expect(page.getByRole('status')).toHaveText('黑棋胜！');
  await expect(page.locator('.win')).toHaveCount(5);
  await page.getByText('重新开局', { exact: true }).click();
  await expect(page.locator('.win')).toHaveCount(0);
});

test.describe('手机', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  for (const title of ['扫雷', '贪吃蛇', '五子棋']) {
    test(title + ' 窄屏触控与返回', async ({ page }) => {
      await enter(page, title);
      await expect(page.locator('.case')).toBeInViewport({ ratio: 0.99 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const cell = page.locator('#board button').first();
      if (title === '扫雷') {
        const point = await cell.boundingBox();
        const touch = await page.context().newCDPSession(page);
        await touch.send('Input.dispatchTouchEvent', {
          type: 'touchStart', touchPoints: [{ x: point!.x + 8, y: point!.y + 8 }],
        });
        await expect(cell).toHaveClass('marked');
        await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.getByRole('button', { name: '插旗', exact: true }).tap();
        await cell.tap();
        await expect(cell).not.toHaveClass('marked');
        await page.getByRole('button', { name: '插旗', exact: true }).tap();
        await cell.tap();
        await expect(cell).toHaveClass('open');
      } else if (title === '贪吃蛇') {
        await page.getByRole('button', { name: '向右' }).tap();
        await expect(page.locator('#score')).not.toHaveText('000');
        await page.getByRole('button', { name: '向上' }).tap();
        await expect(page.getByRole('status')).toHaveText('撞到了！');
      } else {
        await cell.tap();
        await expect(page.locator('.white.last')).toHaveCount(1);
      }
      await page.getByRole('link', { name: '返回合集' }).tap();
      await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
    });
  }
});
