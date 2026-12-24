import { expect, test } from './fixtures';
import type { FrameLocator, Page } from '@playwright/test';

type Point = { x: number; y: number };
type Monster = Point & { name: string; exp: number };
type MapState = {
  map: string;
  dungeon: false | string;
  panel: string | null;
  boss: Monster | null;
  mobs: Monster[];
  drops: (Point & { name: string | null })[];
  mapRows: Point[];
  npcRows: Point[];
  shopRows: Point[];
  kills: number;
  gold: number;
  experience: number;
  potions: { hp: number };
  fieldKills: number;
  cleared: { tomb?: boolean };
  position: Point;
  target: string | null;
  skillLevels: number[];
};

async function openGame(page: Page) {
  await page.goto('./');
  await page.getByRole('link', { name: /热血传奇/ }).click();
  await page.getByRole('button', { name: '开始游戏' }).click();
  const game = page.frameLocator('iframe');
  await expect(page.locator('[data-frame-launch]')).toBeHidden();
  return game;
}

async function state(game: FrameLocator) {
  return game.locator('#cv').evaluate(() => {
    const world = window as Window & { readMir2World: () => MapState };
    return world.readMir2World();
  });
}

async function mapClick(game: FrameLocator, position: Point, touch = false) {
  const canvas = game.locator('#cv');
  if (touch) await canvas.tap({ position });
  else await canvas.click({ position });
}

test.beforeEach(async ({ page }) => {
  // Read the renderer's logical positions while driving the released controls.
  await page.route('**/games/mir2/game.mjs', async route => {
    const response = await route.fetch();
    const script = await response.text();
    await route.fulfill({ response, body: script + String.raw`
      if (window.westField) {
        const randomPosition = freeAround;
        freeAround = (...args) => window.westField.shift() ?? randomPosition(...args);
      }
      window.readMir2World = () => {
        const anchor = ({ x, y }, offset = 0) => ({
          x: ((x + .5) * CW - G.camX) * zoom * scale,
          y: ((y + offset) * CH - G.camY) * zoom * scale,
        });
        const row = ({ x, y, w, h }) => ({ x: (x + w / 2) * scale, y: (y + h / 2) * scale });
        const monster = m => ({ ...anchor(monsterPosition(m), -.5), name: m.name, exp: m.exp });
        return {
          map: MAPID, dungeon: G.dungeon, panel: G.panel, position: { x: G.x, y: G.y },
          boss: G.boss && !G.boss.dead ? monster(G.boss) : null,
          mobs: G.mobs.filter(m => !m.dead).map(monster),
          drops: G.drops.filter(d => localDrop(d) && !d.picked).map(d => ({ ...anchor(d, .5), name: ITEMS[d.item]?.name ?? null })),
          mapRows: mapRects.map(row), npcRows: npcDlgRects.map(row), shopRows: shopRects.map(row),
          kills: G.kills, gold: G.gold, experience: G.exp, potions: G.potions,
          fieldKills: G.fieldKills, cleared: G.cleared,
          target: G.autoAttack && !G.target?.dead ? G.target?.name : null,
          skillLevels: G.skLv,
        };
      };
    `});
  });
});

test('Mir2 desktop reaches the tomb, defeats the boss and resumes there', async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  // Exercise item pick-up without the random chance of an empty run.
  await page.route('**/games/mir2/rules.mjs', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('random = Math.random', 'random = () => 0.1') });
  });
  // worldClick gives monsters priority over loot. Use a repeatable west field
  // layout so that a fourth monster cannot spawn on the item being clicked.
  // All ten monsters still move, attack and drop items under the game rules.
  await page.addInitScript(() => {
    Object.assign(window, { westField: [
      [14, 8], [15, 7], [16, 8], [9, 3], [10, 4], [20, 3], [21, 4], [9, 11], [21, 11], [21, 10],
    ] });
  });
  const game = await openGame(page);
  await game.getByRole('button', { name: '新建角色' }).click();
  await expect(game.locator('#character')).toContainText('普通版 · 战士 Lv.1');
  expect((await state(game)).skillLevels).toEqual([1, 1]);

  async function visitNpc(index: number) {
    await game.getByRole('button', { name: '地图', exact: true }).click();
    await expect.poll(async () => (await state(game)).mapRows.length).toBeGreaterThan(index);
    await mapClick(game, (await state(game)).mapRows[index]);
    await expect.poll(async () => (await state(game)).panel, { timeout: 14000 }).toBe('npc');
    await expect.poll(async () => (await state(game)).npcRows.length).toBeGreaterThan(0);
  }

  await visitNpc(4);
  await mapClick(game, (await state(game)).npcRows[0]);
  await expect.poll(async () => (await state(game)).position).toEqual({ x: 15, y: 8 });
  const box = (await game.locator('#cv').boundingBox())!;
  const visible = (mob: Monster) => mob.x > 20 && mob.x < box.width - 20 && mob.y > 90 && mob.y < box.height - 220;
  for (let kill = 1; kill <= 3; kill++) {
    await expect.poll(async () => {
      const snapshot = await state(game);
      if (snapshot.fieldKills === kill || snapshot.target) return snapshot.fieldKills;
      const target = snapshot.mobs.filter(visible).sort((a, b) => Math.hypot(a.x - box.width / 2, a.y - 180) - Math.hypot(b.x - box.width / 2, b.y - 180))[0];
      if (target) await mapClick(game, target);
      return snapshot.fieldKills;
    }, { timeout: 13000 }).toBe(kill);
  }

  await expect(game.locator('#objective')).toContainText('进入兽人古墓');
  const loot = (await state(game)).drops.find(drop => drop.name && drop.x > 20 && drop.x < box.width - 20 && drop.y > 40 && drop.y < box.height - 200);
  expect(loot).toBeTruthy();
  await expect.poll(async () => {
    const snapshot = await state(game);
    const remaining = snapshot.drops.find(drop => drop.name === loot!.name);
    if (remaining) await mapClick(game, remaining);
    return snapshot.drops.some(drop => drop.name === loot!.name);
  }, { timeout: 12000 }).toBe(false);
  expect((await state(game)).fieldKills).toBe(3);
  await game.getByRole('button', { name: '背包', exact: true }).click();
  await expect(game.getByRole('dialog')).toContainText(loot!.name!);
  await game.getByRole('button', { name: '装备' + loot!.name }).click();
  await game.getByRole('button', { name: '关闭背包' }).click();

  await game.getByRole('button', { name: '回城', exact: true }).click();
  await visitNpc(1);
  await mapClick(game, (await state(game)).npcRows[0]);
  await expect.poll(async () => (await state(game)).shopRows.length).toBeGreaterThan(0);
  const potions = (await state(game)).potions.hp;
  await mapClick(game, (await state(game)).shopRows[0]);
  await expect.poll(async () => (await state(game)).potions.hp).toBe(potions + 1);
  await page.keyboard.press('Escape');

  await visitNpc(4);
  await mapClick(game, (await state(game)).npcRows[1]);
  await expect(game.locator('#objective')).toContainText('向北找骷髅精灵');
  await expect.poll(async () => (await state(game)).boss?.y).toBeGreaterThan(35);
  const boss = (await state(game)).boss!;
  await mapClick(game, boss);
  await expect.poll(async () => (await state(game)).cleared.tomb, { timeout: 30000 }).toBe(true);
  await expect(game.locator('#objective')).toContainText('拾取战利品');
  const experience = (await state(game)).experience;

  await page.reload();
  await page.getByRole('button', { name: '开始游戏' }).click();
  await game.getByRole('button', { name: '继续征程' }).click();
  await expect(game.locator('#character')).toContainText('普通版');
  await expect.poll(async () => (await state(game)).experience).toBe(experience);
  await expect(game.locator('#objective')).toContainText('拾取战利品');
  await expect.poll(async () => (await state(game)).dungeon).toBe('tomb');
  expect(errors).toEqual([]);
});

test.describe('Mir2 touch', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('starts and restores an independent super-mode save', async ({ page }) => {
    const game = await openGame(page);
    await game.getByRole('radio', { name: /超级版/ }).tap();
    await game.getByRole('button', { name: '新建角色' }).tap();
    await expect(game.locator('#character')).toContainText('超级版 · 战士 Lv.40');
    expect((await state(game)).skillLevels).toEqual([5, 5]);
    await game.getByRole('button', { name: '地图', exact: true }).tap();
    await expect.poll(async () => (await state(game)).mapRows.length).toBeGreaterThan(4);
    await mapClick(game, (await state(game)).mapRows[4], true);
    await expect.poll(async () => (await state(game)).panel).toBe('npc');
    await expect.poll(async () => (await state(game)).npcRows.length).toBeGreaterThan(0);
    await mapClick(game, (await state(game)).npcRows[0], true);
    await expect.poll(async () => (await state(game)).position).toEqual({ x: 15, y: 8 });
    await expect(game.locator('#objective')).toContainText('0/3');
    await expect.poll(async () => (await state(game)).mobs.filter(m => m.x > 30 && m.x < 325 && m.y > 100 && m.y < 290).length).toBeGreaterThan(0);
    await expect.poll(async () => {
      const options = (await state(game)).mobs.filter(m => m.x > 35 && m.x < 310 && m.y > 105 && m.y < 220);
      const closest = options.sort((a, b) => Math.hypot(a.x - 180, a.y - 170) - Math.hypot(b.x - 180, b.y - 170))[0];
      if (closest) await mapClick(game, closest, true);
      const data = await state(game);
      return Boolean(data.target || data.kills);
    }).toBe(true);
    await expect.poll(async () => (await state(game)).kills, { timeout: 12000 }).toBe(1);
    const experience = (await state(game)).experience;
    await page.reload();
    await page.getByRole('button', { name: '开始游戏' }).tap();
    await expect(game.getByRole('button', { name: '继续征程' })).toBeHidden();
    await game.getByRole('radio', { name: /超级版/ }).tap();
    await game.getByRole('button', { name: '继续征程' }).tap();
    await expect(game.locator('#character')).toContainText('超级版 · 战士 Lv.40');
    expect((await state(game)).skillLevels).toEqual([5, 5]);
    expect((await state(game)).experience).toBe(experience);
    await expect(game.locator('#objective')).toContainText('1/3');
  });
});
