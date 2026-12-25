import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

test('Slow Roads accelerates, pauses and resumes on a generated road', async ({ page }) => {
  test.setTimeout(120_000);
  // Use the game's low graphics preset and its saved low-FPS acknowledgement
  // only in this isolated context. Software WebGL can trigger the first-run stop.
  await page.setViewportSize({ width: 640, height: 400 });
  await page.addInitScript(() => {
    if (!location.pathname.endsWith('/replicas/slow-roads/index.html')) return;
    localStorage.setItem('config-antialias', 'false');
    localStorage.setItem('config-render-scale', '0');
    localStorage.setItem('config-view-lod-index', '0');
    localStorage.setItem('config-detail-lod-index', '0');
    localStorage.setItem('no_prompt_ha', 'true');
  });

  const missing: string[] = [];
  page.on('response', response => {
    if (response.status() >= 400) missing.push(response.url());
  });
  await page.goto('./slow-roads/');
  const game = page.frameLocator('iframe[title="Slow Roads 3D Driving Game"]');
  const begin = game.getByText('begin', { exact: true });
  await expect(begin).toBeVisible();
  expect(missing).toEqual([]);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(rule => rule.id)).toEqual([]);
  await begin.click();
  await expect(begin).toBeHidden();
  await expect(game.locator('#live-loader-bg')).toHaveCount(0, { timeout: 45_000 });
  const speed = game.locator('#ui-speed-val');
  await expect(speed).toHaveText(/^0(?:\.0)?$/, { timeout: 30_000 });
  const readSpeed = async () => Number(await speed.textContent());
  const paused = game.getByText('PAUSED', { exact: true });

  await page.keyboard.down('w');
  try {
    await expect.poll(readSpeed, { timeout: 30_000 }).toBeGreaterThan(2);
    await page.keyboard.press('p');
    await expect(paused).toBeVisible({ timeout: 15_000 });
    const stoppedAt = await readSpeed();
    await page.keyboard.press('p');
    await expect(paused).toBeHidden({ timeout: 15_000 });
    await expect.poll(readSpeed, { timeout: 30_000 }).toBeGreaterThan(stoppedAt);
  } finally {
    await page.keyboard.up('w');
  }
  expect(missing).toEqual([]);
});
