import { expect, test } from '@playwright/test';

const trackerUrl = 'https://cloud.umami.is/script.js';
const configuredId = process.env.PUBLIC_UMAMI_WEBSITE_ID?.trim();
const websiteId = configuredId === 'off' ? undefined : configuredId;

test('analytics stays off when no website ID is configured', async ({ page }) => {
  test.skip(Boolean(websiteId), 'Requires an unconfigured preview build');
  await page.goto('./');
  await expect(page.locator('[data-analytics-site]')).toHaveCount(0);
  await page.goto('./tetris/');
  await expect(page.locator('[data-analytics-site]')).toHaveCount(0);
});

test.describe('configured analytics', () => {
  test.skip(!websiteId, 'Requires a preview build with a website ID and a localhost site origin');

  test('loads one tracker per public page and skips the arcade player frame', async ({ page }) => {
    await page.route(trackerUrl, route => route.fulfill({
      contentType: 'application/javascript',
      body: 'document.documentElement.dataset.trackerLoaded = "true";',
    }));

    for (const path of ['./?ref=demo#preview', './tetris/?lan=en#play', './contra/', './kof97/', './dino/', './wofa/']) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-tracker-loaded', 'true');
      const tracker = page.locator(`script[src="${trackerUrl}"]`);
      await expect(tracker).toHaveCount(1);
      await expect(tracker).toHaveAttribute('data-website-id', websiteId!);
      await expect(tracker).toHaveAttribute('data-domains', new URL(page.url()).hostname);
      await expect(tracker).toHaveAttribute('data-exclude-search', 'true');
      await expect(tracker).toHaveAttribute('data-exclude-hash', 'true');
    }

    for (const path of ['./kof97/player/', './dino/player/', './wofa/player/']) {
      await page.goto(path);
      await expect(page.locator('[data-analytics-site]')).toHaveCount(0);
    }
  });

  test('a delayed and blocked tracker does not stop a game from starting', async ({ page }) => {
    const uncaught: string[] = [];
    page.on('pageerror', error => uncaught.push(error.message));
    let unblock!: () => void;
    const hold = new Promise<void>(resolve => { unblock = resolve; });
    await page.route(trackerUrl, async route => {
      await hold;
      await route.abort('blockedbyclient');
    });

    try {
      const pendingRequest = page.waitForRequest(trackerUrl);
      await page.goto('./tetris/');
      await pendingRequest;
      await page.getByRole('button', { name: '开始', exact: true }).click();
      await expect(page.getByRole('status')).toHaveText('对局中');
      await page.keyboard.press('Space');
      await expect(page.locator('[data-value="score"]')).not.toHaveText('00000');
      const blocked = page.waitForEvent('requestfailed', request => request.url() === trackerUrl);
      unblock();
      await blocked;
      const score = page.locator('[data-value="score"]');
      const before = await score.textContent();
      await page.keyboard.press('Space');
      await expect(score).not.toHaveText(before!);
    } finally {
      unblock();
    }
    await expect(page.getByRole('status')).toHaveText('对局中');
    expect(uncaught).toEqual([]);
  });
});
