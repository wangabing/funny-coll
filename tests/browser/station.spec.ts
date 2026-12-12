import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test('the one-thumb game scores each train once, finishes and retains the high score', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await page.getByRole('link', { name: /准点进站/ }).tap();
  await page.getByRole('button', { name: '开始 45 秒' }).tap();
  const stop = page.getByRole('button', { name: '停车', exact: true });
  await expect(stop).toBeInViewport({ ratio: 1 });
  await page.clock.fastForward(1450);
  await stop.tap();
  await expect(page.getByRole('status')).toHaveText(/进站 \+[12]/);
  const points = await page.locator('[data-score]').textContent();
  await stop.tap();
  await expect(page.locator('[data-score]')).toHaveText(points!);
  await page.clock.fastForward(45000);
  await expect(page.getByRole('status')).toHaveText(`本局 ${points} 分`);
  await expect(page.locator('[data-best]')).toHaveText(points!);
  await page.getByRole('button', { name: '再玩一次' }).tap();
  await expect(page.locator('[data-score]')).toHaveText('0');
  await page.reload();
  await expect(page.locator('[data-best]')).toHaveText(points!);
});

test('the curated page credits its author and opens the original site in a new tab', async ({ page }) => {
  await page.context().route('https://patatap.com/', route => route.fulfill({ body: 'Patatap' }));
  await page.goto('./');
  const selection = page.getByRole('region', { name: '精选互动网页' });
  await expect(selection.getByText('Jono Brandel 与 Lullatone')).toBeVisible();
  const opened = page.waitForEvent('popup');
  await selection.getByRole('link', { name: /打开原站/ }).tap();
  const original = await opened;
  await expect(original).toHaveURL('https://patatap.com/');
  await original.close();
  await expect(selection.getByRole('heading', { name: 'Patatap' })).toBeVisible();
});
