import { strToU8, zipSync } from 'fflate';
import { expect, test } from './catalog-fixtures';

const zip = (files: Record<string, Uint8Array>) => ({
  name: 'pal.zip', mimeType: 'application/zip', buffer: Buffer.from(zipSync(files)),
});

const minimalData = () => {
  const names = 'ABC BALL DATA F FBP FIRE GOP MAP MGO PAT RGM SSS'.split(' ');
  const files: Record<string, Uint8Array> = {};
  for (const name of names) files[`PAL/${name}.MKF`] = Uint8Array.of(8, 0, 0, 0, 12, 0, 0, 0, 89, 74, 95, 49);
  files['PAL/M.MSG'] = strToU8('message');
  files['PAL/WORD.DAT'] = strToU8('word');
  return zip(files);
};

test('PAL loads the local WASM, recovers from invalid ZIP, and remembers a local import', async ({ page, baseURL }) => {
  const requests: string[] = [];
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && (request.method() !== 'GET' || !request.url().startsWith(baseURL!))) {
      requests.push(request.url());
    }
  });
  await page.route('**/games/pal/dos.zip', route => route.fulfill({ status: 200, body: '' }));
  await page.goto('./');
  const entry = page.getByRole('link', { name: /仙剑奇侠传/ });
  await expect(entry).toBeVisible();
  const wasm = page.waitForResponse(response => response.url().endsWith('/sdlpal.wasm'));
  await entry.click();
  expect((await wasm).ok()).toBe(true);
  const upload = page.getByLabel('原作资源 ZIP');
  const status = page.getByRole('status');
  const play = page.getByRole('button', { name: '开始游戏' });
  await expect(status).toContainText('ZIP');
  await expect(play).toBeDisabled();
  await upload.setInputFiles({ name: 'bad.zip', mimeType: 'application/zip', buffer: Buffer.from('bad') });
  await expect(status).toContainText('无法解压');
  await upload.setInputFiles(zip({ 'm.msg': strToU8('partial') }));
  await expect(status).toContainText('缺少原作文件');
  await upload.setInputFiles(minimalData());
  await expect(status).toHaveText('DOS 版已就绪');
  await expect(play).toBeEnabled();
  await page.reload();
  await expect(status).toHaveText('DOS 版已就绪');
  await page.getByRole('button', { name: '下载存档' }).click();
  await expect(status).toContainText('还没有存档');
  await page.getByRole('link', { name: '返回合集' }).click();
  await page.locator('main.catalog details').evaluateAll(details => details.forEach(detail => detail.setAttribute('open', '')));
  await expect(entry).toBeVisible();
  expect(requests).toEqual([]);
});

test('PAL saves keyboard and touch layout settings and restores the defaults', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true });
  try {
    await page.goto('./pal/');
    const settings = page.getByRole('button', { name: '控制与画面', exact: true });
    await settings.tap();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const confirm = dialog.getByRole('button', { name: '修改确认' });
    await confirm.tap();
    await page.keyboard.press('KeyJ');
    await expect(confirm).toHaveText('J');
    await dialog.getByLabel('方向键放在右侧').check();
    await dialog.getByLabel('画面', { exact: true }).selectOption('smooth');
    await dialog.getByRole('button', { name: '完成' }).tap();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('button', { name: '确认', exact: true })).toHaveAttribute('aria-keyshortcuts', 'J');
    await page.reload();
    await settings.tap();
    await expect(confirm).toHaveText('J');
    await expect(dialog.getByLabel('方向键放在右侧')).toBeChecked();
    await expect(dialog.getByLabel('画面', { exact: true })).toHaveValue('smooth');
    await dialog.getByRole('button', { name: '恢复默认' }).tap();
    await expect(confirm).toHaveText('Enter');
    await expect(dialog.getByLabel('方向键放在右侧')).not.toBeChecked();
    await expect(dialog.getByLabel('画面', { exact: true })).toHaveValue('pixel');
    await dialog.getByRole('button', { name: '完成' }).tap();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  } finally {
    await page.close();
  }
});

test('PAL guide can be searched without importing game data', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./pal/');
  await page.getByText('主线攻略', { exact: true }).click();
  const search = page.getByRole('searchbox', { name: '搜索攻略' });
  await expect(page.getByText('余杭客栈', { exact: true })).toBeVisible();
  await expect(page.getByText('去大堂门口，走近坐在地上的醉道士并按确认。', { exact: true })).toBeHidden();
  await search.fill('仙靈島 破天鎚');
  await expect(page.getByText('敲碎六尊后', { exact: false })).toBeVisible();
  await expect(page.getByText('余杭客栈', { exact: true })).toBeHidden();
  await search.fill('不存在的地点');
  await expect(page.getByText('没有找到章节。', { exact: false })).toBeVisible();
  await search.clear();
  await expect(page.getByText('余杭客栈', { exact: true })).toBeVisible();
  await expect(page.getByText('存档与恢复', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('PAL opens the included DOS release and starts the original game', async ({ page }) => {
  const source = page.waitForResponse(response => response.url().endsWith('/games/pal/dos.zip'));
  await page.goto('./pal/');
  expect((await source).status()).toBe(200);
  await expect(page.getByRole('status')).toHaveText('DOS 版已就绪', { timeout: 25000 });
  await page.getByRole('button', { name: '开始游戏' }).click();
  await expect(page.getByRole('status')).toHaveText('正在运行 · DOS 版');
  await expect.poll(() => page.locator('canvas').evaluate(canvas => [canvas.width, canvas.height])).toEqual([640, 400]);
});
