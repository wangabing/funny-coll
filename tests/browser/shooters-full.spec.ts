import { expect, test } from './fixtures';
import type { Locator, Page } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

async function hold(page: Page, ...codes: string[]) {
  for (const code of codes) await page.keyboard.down(code);
  await page.waitForTimeout(7000);
  for (const code of [...codes].reverse()) await page.keyboard.up(code);
}

async function frameBytes(screen: Locator) {
  return screen.screenshot();
}

test('日落骑士完成开局、持续推进和二号输入', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('./ssriders/');
  await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 60000 });
  const screen = page.frameLocator('iframe[title="日落骑士游戏"]').locator('canvas.ejs_canvas');
  await expect(screen).toBeVisible();
  await page.getByRole('button', { name: '投币', exact: true }).click();
  await page.getByRole('button', { name: '开始游戏', exact: true }).click();
  await page.waitForTimeout(900);
  await page.keyboard.press('KeyX');
  await page.waitForTimeout(2500);
  const before = await frameBytes(screen);
  await hold(page, 'ArrowRight', 'KeyX');
  const after = await frameBytes(screen);
  expect(Buffer.compare(before, after)).not.toBe(0);
  await page.keyboard.press('KeyQ');
  await page.keyboard.press('KeyE');
  await hold(page, 'KeyD', 'KeyG');
  await page.getByRole('button', { name: '暂停', exact: true }).click();
  await expect(page.locator('[data-tool="pause"]')).toHaveAttribute('aria-label', '继续');
  await page.getByRole('button', { name: '继续', exact: true }).click();
  await page.getByRole('link', { name: '返回合集' }).click();
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
});

test('Twinkle Star Sprites 完成开局、移动射击和二号输入', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('./twinspri/');
  await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 60000 });
  const screen = page.frameLocator('iframe[title="Twinkle Star Sprites游戏"]').locator('canvas.ejs_canvas');
  await expect(screen).toBeVisible();
  await page.getByRole('button', { name: '投币', exact: true }).click();
  await page.getByRole('button', { name: '开始游戏', exact: true }).click();
  await page.waitForTimeout(1200);
  await page.keyboard.press('KeyX');
  await page.waitForTimeout(1800);
  const before = await frameBytes(screen);
  await hold(page, 'ArrowRight', 'KeyX');
  const after = await frameBytes(screen);
  expect(Buffer.compare(before, after)).not.toBe(0);
  await page.keyboard.press('KeyQ');
  await page.keyboard.press('KeyE');
  await hold(page, 'KeyD', 'KeyG');
  await page.getByRole('button', { name: '暂停', exact: true }).click();
  await expect(page.locator('[data-tool="pause"]')).toHaveAttribute('aria-label', '继续');
  await page.getByRole('button', { name: '继续', exact: true }).click();
  await page.getByRole('link', { name: '返回合集' }).click();
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
});

test('荒野大镖客完成开局、持续射击和暂停恢复', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('./gunsmoke/');
  await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 60000 });
  const screen = page.locator('canvas[aria-label="红白机游戏画面"]');
  await expect(screen).toBeVisible();
  await page.getByRole('button', { name: 'START', exact: true }).click();
  await page.waitForTimeout(2500);
  const before = await screen.screenshot();
  await hold(page, 'ArrowRight', 'KeyX', 'KeyZ');
  const after = await screen.screenshot();
  expect(Buffer.compare(before, after)).not.toBe(0);
  await page.getByRole('button', { name: '暂停', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('已暂停');
  await page.getByRole('button', { name: '继续', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('运行中');
  await page.getByRole('link', { name: '返回合集' }).click();
  await expect(page.getByRole('heading', { name: '有趣网站合集' })).toBeVisible();
});
