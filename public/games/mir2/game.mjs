// Adapted from mir2-web-game (MIT). See LICENSE.
import { killReward, levelGains, maxSkillLevel, modes } from './rules.mjs';
import { openSaves, readCampaign, writeCampaign } from './saves.mjs';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const errBox = document.getElementById('err');
const assets = new URL('./assets/', import.meta.url);

function notifyFrame(status, message) {
  if (parent !== window) parent.postMessage({ type: 'game-frame', status, message }, location.origin);
}

function showErr(error) {
  console.error(error);
  errBox.textContent = '游戏发生错误，请返回合集后重新打开。';
  notifyFrame('error');
}

async function loadMap() {
  const response = await fetch(new URL('map.json', assets));
  if (!response.ok) throw new Error('地图加载失败');
  return response.json();
}

const PACK = await loadMap().catch(error => {
  showErr(error);
  throw error;
});

const IMG = { sheets: [], hud: null };
function img(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(file + ' 加载失败'));
    image.src = new URL(file, assets).href;
  });
}

/* ===== 常量 / 地图 ===== */
const CW = 48, CH = 32;
let MAPW = PACK.w, MAPH = PACK.h;
let CELLS = PACK.cells;
let DXY = {};
let CURFX = PACK.fx, CURBASE = PACK.base, MAPID = '0';
function buildDXY(list) { DXY = {}; for (const [x, y, l, dx, dy] of list) DXY[(y * MAPW + x) + ':' + l] = [dx, dy]; }
buildDXY(PACK.dxy);
const cellAt = (x, y) => (x < 0 || y < 0 || x >= MAPW || y >= MAPH) ? null : CELLS[y * MAPW + x];
const blocked = (x, y) => {
  if (G && G.dungeon) { const P = dgPos(); const dx = (x - P.x) / 6.2, dy = (y - P.y) / 6.2; return dx * dx + dy * dy > 1; }
  const c = cellAt(x, y); return !c || c[3] === 1;
};
const CLASSES = {
  warrior: { name: '战士', body: 'armour2', weapon: 'weapon2', hp: 400, mp: 60, atk: [11, 16], def: 6, range: 1.2, step: 330, tip: '近身格斗，血厚抗打',
    skills: [
      { name: '刺杀剑术', glyph: '刺', mp: 0, cd: 2.4, mul: 2.0, range: 2.4, kind: 'melee' },
      { name: '烈火剑法', glyph: '烈', mp: 12, cd: 5.5, mul: 3.2, range: 2.4, kind: 'fire' },
    ] },
  mage: { name: '法师', body: 'armour1', weapon: 'weapon8', hp: 240, mp: 190, atk: [14, 20], def: 2, range: 3.6, step: 360, tip: '远程火球，脆弱高攻',
    skills: [
      { name: '火球术', glyph: '火', mp: 8, cd: 1.1, mul: 1.5, range: 7, kind: 'ball' },
      { name: '雷电术', glyph: '雷', mp: 20, cd: 4.2, mul: 2.6, range: 7.5, kind: 'bolt' },
    ] },
  taoist: { name: '道士', body: 'armour2f', weapon: 'weapon19', hp: 310, mp: 140, atk: [10, 14], def: 4, range: 2.8, step: 350, tip: '远程施法，能自疗',
    skills: [
      { name: '灵魂火符', glyph: '符', mp: 10, cd: 1.6, mul: 1.7, range: 6, kind: 'talisman' },
      { name: '治愈术', glyph: '愈', mp: 16, cd: 4.5, kind: 'heal', heal: 0.34 },
    ] },
};

let G = null, scene = 'select';

/* ===== 资源加载 ===== */
async function loadAll() {
  const [hud, ...sheets] = await Promise.all([
    img('hud.webp'),
    ...Array.from({ length: 8 }, (_, index) => img('world-' + index + '.webp')),
  ]);
  Object.assign(IMG, { hud, sheets });
}

/* ===== 绘制基础 ===== */
function frameOf(key) {
  const id = PACK.actorFrames[key];
  if (id == null) return null;
  return PACK.frames[id];
}
function atlasFrame(actor, anim, dir, idx) {
  const a = PACK.actors[actor];
  if (!a || !a[anim]) return null;
  const rows = a[anim];
  const row = rows[((dir % 8) + 8) % 8];
  if (!row || !row.length) return null;
  return frameOf(row[Math.floor(idx) % row.length]);
}
function drawF(f, px, py, flash, scale, ex) {
  if (!f) return;
  const s = scale || 1;
  ctx.drawImage(IMG.sheets[f[0]], f[1], f[2], f[3], f[4], Math.round(px), Math.round(py), Math.round(f[3] * s) + (ex ? 1 : 0), Math.round(f[4] * s) + (ex ? 1 : 0));
  if (flash > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.85, flash * 3);
    ctx.drawImage(IMG.sheets[f[0]], f[1], f[2], f[3], f[4], Math.round(px), Math.round(py), Math.round(f[3] * s), Math.round(f[4] * s));
    ctx.restore();
  }
}
let AC = null, MUTE = false;
function audioInit() {
  if (AC) {
    if (AC.state === 'suspended') AC.resume().catch(() => {});
    return;
  }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; }
}
addEventListener('message', ({ origin, source, data }) => {
  if (origin === location.origin && source === parent && data?.type === 'game-audio') MUTE = data.muted === true;
});

function noise(dur, vol, freq) {
  if (!AC) return;
  const t0 = AC.currentTime;
  const buf = AC.createBuffer(1, Math.max(1, AC.sampleRate * dur), AC.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = AC.createBufferSource(); src.buffer = buf;
  const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq || 900; bp.Q.value = 1.2;
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(bp); bp.connect(g); g.connect(AC.destination); src.start(t0);
}
function tone(freq, dur, vol, type, slideTo) {
  if (!AC) return;
  const t0 = AC.currentTime;
  const o = AC.createOscillator(); o.type = type || 'square';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function sfx(k) {
  if (!AC || MUTE) return;
  if (k === 'hit') { noise(0.11, .22, 1400); tone(200, .09, .12, 'square', 70); }
  else if (k === 'crit') { noise(0.16, .3, 900); tone(320, .16, .18, 'sawtooth', 60); tone(680, .1, .1, 'square', 240); }
  else if (k === 'swing') { noise(0.14, .12, 2600); }
  else if (k === 'cast') { tone(520, .22, .1, 'sine', 1200); noise(.18, .07, 3000); }
  else if (k === 'bolt') { noise(.3, .28, 4200); tone(1400, .2, .12, 'sawtooth', 200); }
  else if (k === 'hurt') { tone(140, .14, .16, 'square', 60); noise(.1, .12, 500); }
  else if (k === 'level') { tone(523, .5, .12, 'triangle'); setTimeout(() => tone(784, .5, .12, 'triangle'), 140); setTimeout(() => tone(1046, .6, .12, 'triangle'), 300); }
  else if (k === 'coin') { tone(1180, .09, .1, 'square', 1600); }
  else if (k === 'die') { noise(.45, .3, 300); tone(180, .4, .16, 'sawtooth', 50); }
  else if (k === 'portal') { tone(300, .5, .12, 'sine', 1200); noise(.5, .12, 1800); }
}

function drawActor(actor, x, y, dir, anim, idx, opt) {
  const f = atlasFrame(actor, anim, dir, idx);
  if (!f) return;
  drawF(f, x * CW + f[5], y * CH + f[6], opt && opt.flash, opt && opt.scale);
}
function actorLen(actor, anim) {
  const a = PACK.actors[actor];
  if (!a || !a[anim] || !a[anim][0]) return 1;
  return a[anim][0].length;
}

/* ===== 装备加成 ===== */
function eqAtk() {
  let a = 0;
  for (const k in G.equip) if (G.equip[k]) a += G.equip[k].atk || 0;
  return a;
}
function eqDef() {
  let d = 0;
  for (const k in G.equip) if (G.equip[k]) d += G.equip[k].def || 0;
  return d;
}

/* ===== 游戏初始化 ===== */
function expNeed(lv) { return Math.round(60 * Math.pow(lv, 1.25)); }

const MOB_DEFS = {
  chicken:   { actor: 'monster3',  name: '鸡',       hp: 16,  atk: 2,  exp: 8,  step: 0.85, scale: 1,    aggro: 2.2 },
  deer:      { actor: 'monster4',  name: '鹿',       hp: 30,  atk: 3,  exp: 12, step: 0.8,  scale: 1,    aggro: 2.6 },
  toad:      { actor: 'monster8',  name: '蛤蟆',     hp: 42,  atk: 4,  exp: 15, step: 0.85, scale: 1,    aggro: 3.2 },
  scarecrow: { actor: 'monster7',  name: '稻草人',   hp: 48,  atk: 5,  exp: 18, step: 0.85, scale: 1,    aggro: 3.4 },
  orc:       { actor: 'monster9',  name: '半兽人',   hp: 78,  atk: 7,  exp: 26, step: 0.8,  scale: 1,    aggro: 4.6 },
  skel:      { actor: 'monster5',  name: '骷髅',     hp: 120, atk: 9,  exp: 38, step: 0.75, scale: 1,    aggro: 5.0 },
  ghoul:     { actor: 'monster6',  name: '僵尸',     hp: 135, atk: 10, exp: 42, step: 0.85, scale: 1,    aggro: 4.8 },
  spider:    { actor: 'monster12', name: '剧毒蜘蛛', hp: 165, atk: 12, exp: 54, step: 0.7,  scale: 0.9,  aggro: 5.2 },
  eater:     { actor: 'monster10', name: '食人花',   hp: 210, atk: 14, exp: 68, step: 1.1,  scale: 0.85, aggro: 3.6 },
  yeti:      { actor: 'monster11', name: '森林雪人', hp: 270, atk: 16, exp: 88, step: 0.75, scale: 1,    aggro: 5.4 },
  boss:      { actor: 'monster5',  name: '骷髅精灵', hp: 440, atk: 14, exp: 150, step: 0.7, scale: 1.15, aggro: 4.4 },
};
// 野外刷怪区（比奇省北部荒原）
const SPAWN_ZONES = [
  { name: '西荒原', cx: 15, cy: 7, r: 6, table: [['deer', 3], ['chicken', 3], ['scarecrow', 2], ['toad', 2]] },
  { name: '东荒原', cx: 60, cy: 7, r: 7, table: [['orc', 3], ['ghoul', 2], ['toad', 2], ['spider', 1]] },
  { name: '北岭',   cx: 79, cy: 6, r: 5, table: [['yeti', 2], ['eater', 1], ['orc', 2], ['skel', 1]] },
];
const DOORS = [
  { x: 21, y: 33, map: '0108', name: '药店' },
  { x: 37, y: 32, map: '0105', name: '首饰店' },
  { x: 41, y: 36, map: '0106', name: '服装店' },
];
const NPC_DEFS = [
  { actor: 'npc0', name: '杂货商',     kind: 'shop', shopList: 'general', cell: [37, 36], line: '刀枪剑戟、药水杂货，应有尽有。' },
  { actor: 'npc1', name: '药店老板',   kind: 'shop', shopList: 'potions', cell: [25, 39], interior: '0108', line: '金创药、魔法药，保命要紧。' },
  { actor: 'npc4', name: '首饰商',     kind: 'shop', shopList: 'jewelry', cell: [24, 40], interior: '0105', line: '戒指项链，添几分攻气。' },
  { actor: 'npc5', name: '服装商',     kind: 'shop', shopList: 'armour',  cell: [30, 37], interior: '0106', line: '战甲头盔靴子，结实耐打。' },
  { actor: 'npc7', name: '传送员',     kind: 'teleport', cell: [34, 34], line: '玛法大陆各处，我都能送你去。' },
  { actor: 'npc9', name: '马倌',       kind: 'mount', cell: [22, 38], line: '灵鹿日行千里，骑上它赶路如飞。' },
  { actor: 'npc2', name: '仓库管理员', kind: 'talk', cell: [26, 42], line: '仓库保管着你的家当，改日再来取吧。' },
  { actor: 'npc6', name: '村民',       kind: 'talk', cell: [23, 39], line: '北边荒原怪物成群，稻草人、僵尸、剧毒蜘蛛……组队再去。' },
];

function newGame(cls, mode) {
  const c = CLASSES[cls];
  const { level, skillLevel } = modes[mode];
  const levelsGained = level - 1;
  const hp = c.hp + levelsGained * levelGains.hp;
  const mp = c.mp + levelsGained * levelGains.mp;
  G = {
    cls, mode, clsName: c.name, body: c.body, weapon: c.weapon,
    bag: [], cleared: {},
    lv: level, exp: 0, gold: 120,
    hpMax: hp, hp, mpMax: mp, mp,
    atkMin: c.atk[0] + levelsGained * levelGains.atkMin,
    atkMax: c.atk[1] + levelsGained * levelGains.atkMax,
    def: c.def + levelsGained * levelGains.def, range: c.range, stepMs: c.step,
    x: PACK.start.x, y: PACK.start.y, dir: 1,
    moveT: 0, moving: false, path: [], attack: null, target: null, autoAttack: false,
    potions: { hp: 5, mp: 3, sun: 1 },
    kills: 0, fieldKills: 0, questGoal: 3, questDone: false,
    mobs: [], npcs: [], drops: [], log: [], floats: [],
    time: 0, dead: false, deadT: 0, camX: 0, camY: 0, panel: null, shopMsg: '',
    skills: c.skills, scd: [0, 0], projs: [], effs: [], flashA: 0, townCd: 0,
    equip: { weapon: null, armour: null, helmet: null, necklace: null, ring: null, boots: null },
    sp: skillLevel === maxSkillLevel ? 0 : 1, skLv: c.skills.map(() => skillLevel),
    shake: 0, hitStop: 0, dmgA: 0, parts: [],
    dungeon: false, boss: null, bossIntro: 0,
    mapId: '0', mount: { owned: false, active: false }, spawns: [],
    zoneName: '', zoneT: 0, npcTarget: null, doorTarget: null,
    shopList: 'general', shopTitle: '杂货商', npcDlg: null,
    vx: PACK.start.x, vy: PACK.start.y, fx: PACK.start.x, fy: PACK.start.y, regenT: 0,
  };
  enterMap('0', PACK.start.x, PACK.start.y);
  log('欢迎来到比奇城，' + c.name + '。' + c.tip + '。');
  log('点击地面移动，点击怪物攻击。3 / 4 释放技能，T 回城卷。');
  scene = 'game';
  startScreen.hidden = true;
  progress.hidden = false;
  actions.hidden = false;
  actions.querySelector('[data-action="skill0"]').textContent = G.skills[0].name;
  actions.querySelector('[data-action="skill1"]').textContent = G.skills[1].name;
  resize();
  updateProgress();
}

function freeAround(cx, cy, rx, ry) {
  for (let i = 0; i < 60; i++) {
    const x = Math.round(cx + (Math.random() * 2 - 1) * rx);
    const y = Math.round(cy + (Math.random() * 2 - 1) * ry);
    if (!blocked(x, y)) return [x, y];
  }
  return [cx, cy];
}
function makeMob(k, x, y, extra) {
  const d = MOB_DEFS[k];
  return { ...d, ...extra, kind: k, x, y, hx: x, hy: y, dir: 4, hpMax: (extra && extra.hp) || d.hp, hp: (extra && extra.hp) || d.hp,
           cd: 0, act: null, movingT: 0, walkT: 1 + Math.random(), dead: false, deadT: 0, flash: 0 };
}
function spawnWorld() {
  G.npcs = NPC_DEFS.map(d => ({ ...d, x: d.cell[0], y: d.cell[1], dir: 4 }));
  G.mobs = [];
  G.spawns = [];
  for (const z of SPAWN_ZONES) {
    for (const [k, n] of z.table) {
      for (let i = 0; i < n; i++) {
        let x = z.cx, y = z.cy, tries = 0;
        while (tries++ < 60) {
          [x, y] = freeAround(z.cx, z.cy, z.r, z.r * 0.7);
          if (!blocked(x, y) && !inTown(x, y)) break;
        }
        const sp = { x, y, kind: k, zone: z.name, t: 0, delay: 22 + Math.random() * 14, mob: null };
        sp.mob = makeMob(k, x, y);
        G.mobs.push(sp.mob);
        G.spawns.push(sp);
      }
    }
  }
}
function stepDur() { return (G.mount && G.mount.active ? G.stepMs * 0.55 : G.stepMs) / 1000; }

/* ===== 地图切换 ===== */
function enterMap(id, x, y) {
  MAPID = id; G.mapId = id;
  if (id === '0') {
    MAPW = PACK.w; MAPH = PACK.h; CELLS = PACK.cells; CURFX = PACK.fx; CURBASE = PACK.base;
    buildDXY(PACK.dxy);
    G.npcs = NPC_DEFS.map(d => ({ ...d, x: d.cell[0], y: d.cell[1], dir: 4 }));
    if (!G.spawns.length) spawnWorld();
    else { G.mobs = G.spawns.filter(sp => sp.mob && !sp.mob.dead).map(sp => sp.mob); }
  } else {
    const m = PACK.maps[id];
    MAPW = m.w; MAPH = m.h; CELLS = m.cells; CURFX = m.fx; CURBASE = m.base;
    buildDXY(m.dxy);
    const npcActor = { '0108': 'npc1', '0105': 'npc4', '0106': 'npc5' }[id];
    const npcName = { '0108': '药店老板', '0105': '首饰商', '0106': '服装商' }[id];
    const shopList = { '0108': 'potions', '0105': 'jewelry', '0106': 'armour' }[id];
    G.npcs = [{ actor: npcActor, name: npcName, kind: 'shop', shopList, x: m.npcCell[0], y: m.npcCell[1], dir: 4, line: '店里说话，外头听不见。' }];
    G.mobs = [];
  }
  G.x = x; G.y = y; G.vx = x; G.vy = y; G.fx = x; G.fy = y;
  G.path = []; G.target = null; G.autoAttack = false; G.moveT = 0; G.camX = 0;
  G.npcTarget = null; G.doorTarget = null; G.panel = null; G.npcDlg = null;
  G.flashA = 0.45; sfx('portal');
  G.zoneName = curZoneName(); G.zoneT = 2.6;
}
function curZoneName() {
  if (MAPID !== '0') return PACK.maps[MAPID].name;
  if (G.dungeon === 'tomb') return '兽人古墓 · 秘境';
  if (G.dungeon === 'woma') return '沃玛寺庙 · 二层';
  return inTown(G.x, G.y) ? '比奇城' : '比奇省 · 野外';
}
function updateWorld(dt) {
  G.saveT = (G.saveT || 0) + dt;
  if (G.saveT > 8) { G.saveT = 0; saveGame(true); }
  // 刷怪重生
  if (MAPID === '0' && !G.dungeon) {
    for (const sp of G.spawns) {
      if (sp.mob && !sp.mob.dead) continue;
      if (sp.mob && sp.mob.dead) { sp.mob = null; sp.t = sp.delay; }
      sp.t -= dt;
      if (sp.t <= 0 && !(G.x === sp.x && G.y === sp.y) && Math.hypot(G.x - sp.x, G.y - sp.y) > 6) {
        sp.mob = makeMob(sp.kind, sp.x, sp.y);
        G.mobs.push(sp.mob);
      }
    }
  }
  // 区域横幅
  const zn = curZoneName();
  if (zn !== G.zoneName) { G.zoneName = zn; G.zoneT = 2.6; }
  G.zoneT = Math.max(0, G.zoneT - dt);
  // 走向 NPC / 门口后自动交互
  if (G.npcTarget && !G.path.length && G.moveT <= 0) {
    const n = G.npcTarget; G.npcTarget = null;
    if (Math.hypot(n.x - G.x, n.y - G.y) <= 2.2) openNpcDlg(n);
  }
  if (G.doorTarget && !G.path.length && G.moveT <= 0) {
    const d = G.doorTarget; G.doorTarget = null;
    if (Math.hypot(d.x - G.x, d.y - G.y) <= 1.6) {
      const m = PACK.maps[d.map];
      enterMap(d.map, m.start[0], m.start[1]);
      log('你走进了' + m.name + '。');
    }
  }
  // 室内出口
  if (MAPID !== '0') {
    const ex = PACK.maps[MAPID].exit;
    if (G.x === ex[0] && G.y === ex[1]) {
      const door = DOORS.find(d => d.map === MAPID);
      enterMap('0', door ? door.x : PACK.start.x, door ? door.y + 1 : PACK.start.y);
      log('你回到了比奇城。');
    }
  }
}
function log(s) { if (!G) return; G.log.push(s); if (G.log.length > 40) G.log.shift(); }
function addFloat(x, y, text, color, big) { G.floats.push({ x, y, text, color, t: 0, big }); }

/* ===== 摄像机 ===== */
let zoom = 1;
let scale = 1;
function dpr() { return Math.min(2, devicePixelRatio || 1) * scale; }

function resize() {
  const height = innerHeight - (actions.hidden ? 0 : actions.offsetHeight);
  scale = Math.min(1, innerWidth / 670);
  const density = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(innerWidth * density);
  cv.height = Math.round(height * density);
  cv.style.width = innerWidth + 'px';
  cv.style.height = height + 'px';
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
}
addEventListener('resize', resize);

function view() { return { w: cv.width / dpr(), h: cv.height / dpr() }; }

function camFor() {
  const { w, h } = view();
  zoom = Math.max(1.0, Math.min(1.9, Math.min(w / 1280, h / 620)));
  const viewH = Math.max(180, h - hudHeight(h));   // HUD 上方可视高度
  const px = (G.vx !== undefined ? G.vx : G.x), py = (G.vy !== undefined ? G.vy : G.y);
  let cx = px * CW + CW / 2 - w / (2 * zoom);
  let cy = py * CH + CH / 2 - viewH / (2 * zoom) * 1.24;
  const mwPx = MAPW * CW, mhPx = MAPH * CH;
  if (mwPx <= w / zoom && mhPx <= h / zoom) {
    zoom = Math.max(0.7, Math.min(zoom, (viewH * 0.96) / mhPx, (w * 0.96) / mwPx));
    cx = (mwPx - w / zoom) / 2;
    cy = (mhPx - viewH / zoom) / 2;
  } else {
    cx = Math.max(0, Math.min(cx, mwPx - w / zoom));
    cy = Math.max(0, Math.min(cy, mhPx - viewH / zoom));
  }
  return { x: cx, y: cy };
}

/* ===== 输入 ===== */
const keys = {};
addEventListener('keydown', e => {
  audioInit();
  const k = e.key.toLowerCase();
  if (!G || inventory.open) return;
  keys[k] = true;
  if (e.repeat) return;
  if (k === 'b') { openInventory(); e.preventDefault(); }
  if (k === 'c') { G.panel = G.panel === 'status' ? null : 'status'; e.preventDefault(); }
  if (k === 's') { G.panel = G.panel === 'skills' ? null : 'skills'; e.preventDefault(); }
  if (k === 'g') {
    if (G.panel === 'shop') { G.panel = null; }
    else {
      const n = G.npcs.filter(o => o.kind === 'shop').sort((a, b) => (Math.abs(a.x - G.x) + Math.abs(a.y - G.y)) - (Math.abs(b.x - G.x) + Math.abs(b.y - G.y)))[0];
      if (n && Math.abs(n.x - G.x) + Math.abs(n.y - G.y) <= 9) { G.panel = 'shop'; G.shopList = n.shopList; G.shopTitle = n.name; G.shopMsg = ''; }
      else log('走近商人再打开商店。');
    }
  }
  if (k === '1') usePotion('hp');
  if (k === '2') usePotion('mp');
  if (k === '5') usePotion('sun');
  if (k === 'h') {
    if (!G.mount.owned) log('还没有坐骑，去找马倌买一只灵鹿。');
    else if (MAPID !== '0') log('屋里骑不开鹿。');
    else { G.mount.active = !G.mount.active; log(G.mount.active ? '你骑上灵鹿，脚程快了近一倍。' : '你下了鹿。'); }
    e.preventDefault();
  }
  if (k === '3') { castSkill(0); e.preventDefault(); }
  if (k === '4') { castSkill(1); e.preventDefault(); }
  if (k === 'm') {
    if (MAPID !== '0' || G.dungeon) log('这地方没有地图。');
    else G.panel = G.panel === 'map' ? null : 'map';
    e.preventDefault();
  }
  if (k === 't') { returnTown(); e.preventDefault(); }
  if (k === 'escape') G.panel = null;
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const key in keys) keys[key] = false; });

function uiRects() { return HUD.rects || []; }
cv.addEventListener('pointermove', e => { HUD.mx = e.offsetX / scale; HUD.my = e.offsetY / scale; });
cv.addEventListener('pointerleave', () => { HUD.mx = -1; HUD.my = -1; });
cv.addEventListener('pointerdown', e => {
  if (e.button !== 0 || scene !== 'game') return;
  e.preventDefault();
  cv.focus({ preventScroll: true });
  audioInit();
  const p = { x: e.offsetX / scale, y: e.offsetY / scale };
  try {
  if (G.dead) { revive(); return; }
  // 面板按钮
  for (const r of uiRects()) if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { r.fn(); return; }
  if (G.panel === 'map') {
    for (const r of mapRects) if (inside(r, p)) { r.fn(); return; }
    if (!mapPanelRect || !inside(mapPanelRect, p)) G.panel = null;
    return;
  }
  for (const r of skillRects) if (inside(r, p)) { r.fn(); return; }
  if (G.panel === 'shop') {
    const hit = shopHit(p.x, p.y);
    if (hit) { buy(hit); return; }
    if (!shopPanelRect || !inside(shopPanelRect, p)) { G.panel = null; }
    return;
  }
  if (G.panel === 'status' && !inside(statusRect, p)) { G.panel = null; return; }
  if (G.panel === 'skills') {
    for (const r of skillPanelRects) if (inside(r, p)) { r.fn(); return; }
    if (!skillPanelRect || !inside(skillPanelRect, p)) { G.panel = null; }
    return;
  }
  if (G.panel === 'npc') {
    for (const r of npcDlgRects) if (inside(r, p)) { r.fn(); return; }
    if (!npcDlgRect || !inside(npcDlgRect, p)) { G.panel = null; G.npcDlg = null; }
    return;
  }
  if (G.panel) return;
  if (HUD.top && p.y > HUD.top) return;   // 点在底栏上：不移动
  if (miniRect && inside(miniRect, p)) { G.panel = 'map'; return; }
  worldClick(p.x, p.y);
  } catch (err) { showErr(err); }
});
function inside(r, p) { return r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

function worldClick(sx, sy) {
  const wx = sx / zoom + G.camX, wy = sy / zoom + G.camY;
  // 店铺门口
  if (MAPID === '0' && !G.dungeon) {
    for (const d of DOORS) {
      const dx = d.x * CW + CW / 2, dy = d.y * CH + CH / 2;
      if (Math.hypot(wx - dx, wy - dy) < 30) {
        if (Math.hypot(d.x - G.x, d.y - G.y) <= 1.6) {
          const m = PACK.maps[d.map];
          enterMap(d.map, m.start[0], m.start[1]);
          log('你走进了' + m.name + '。');
        } else {
          G.doorTarget = d;
          const p = pathTo(G.x, G.y, d.x, d.y);
          G.path = p || [];
        }
        return;
      }
    }
  }
  // NPC
  for (const n of G.dungeon ? [] : G.npcs) {
    const nx = n.x * CW + CW / 2, ny = n.y * CH;
    if (Math.hypot(wx - nx, wy - ny) < 34) { interact(n); return; }
  }
  // 怪物
  let best = null, bd = 1e9;
  for (const m of G.mobs) {
    if (m.dead) continue;
    const position = monsterPosition(m);
    const nx = position.x * CW + CW / 2, ny = position.y * CH - CH / 2;
    const d = Math.hypot(wx - nx, wy - ny);
    if (d < 42 && d < bd) { bd = d; best = m; }
  }
  if (best) {
    G.target = best; G.autoAttack = true;
    const p = pathTo(G.x, G.y, best.x, best.y);
    G.path = p || [];
    return;
  }
  G.target = null; G.autoAttack = false;
  const drop = G.drops.find(d => localDrop(d) && Math.hypot(wx - (d.x + .5) * CW, wy - (d.y + .5) * CH) < 25);
  const cx = drop?.x ?? Math.floor(wx / CW), cy = drop?.y ?? Math.floor(wy / CH);
  const p = pathTo(G.x, G.y, cx, cy);
  if (p) G.path = p;
}

function interact(n) {
  G.doorTarget = null; G.npcTarget = null;
  G.target = null; G.autoAttack = false;
  G.dir = dirIndex(n.x - G.x, n.y - G.y);
  if (Math.hypot(n.x - G.x, n.y - G.y) <= 2.2) { openNpcDlg(n); return; }
  const candidates = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  for (const [dx, dy] of candidates) {
    const x = n.x + dx, y = n.y + dy;
    if (blocked(x, y)) continue;
    const path = pathTo(G.x, G.y, x, y);
    if (!path) continue;
    G.npcTarget = n;
    G.path = path;
    return;
  }
  log('暂时无法走到' + n.name + '身边。');
}
function openNpcDlg(n) {
  G.npcDlg = n; G.panel = 'npc';
  G.dir = dirIndex(n.x - G.x, n.y - G.y);
}

/* ===== 寻路 ===== */
function pathTo(sx, sy, tx, ty) {
  if (sx === tx && sy === ty) return [];
  if (blocked(tx, ty)) {
    // 目标不可走：找最近可走格
    let found = null;
    for (let r = 1; r <= 3 && !found; r++)
      for (let dx = -r; dx <= r && !found; dx++)
        for (let dy = -r; dy <= r && !found; dy++)
          if (!blocked(tx + dx, ty + dy)) found = [tx + dx, ty + dy];
    if (!found) return null;
    tx = found[0]; ty = found[1];
  }
  const W = MAPW;
  const start = sy * W + sx, goal = ty * W + tx;
  const q = [start], prev = new Int32Array(MAPW * MAPH).fill(-2);
  prev[start] = -1;
  let head = 0, guard = 0;
  while (head < q.length && guard++ < 6000) {
    const cur = q[head++];
    if (cur === goal) break;
    const cx = cur % W, cy = (cur / W) | 0;
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (blocked(nx, ny)) continue;
      if ((nx !== tx || ny !== ty) && G.mobs.some(m => !m.dead && m.x === nx && m.y === ny)) continue;
      const k = ny * W + nx;
      if (prev[k] !== -2) continue;
      prev[k] = cur;
      q.push(k);
    }
  }
  if (prev[goal] === -2) return null;
  const path = [];
  let cur = goal;
  while (cur !== start) { path.push([cur % W, (cur / W) | 0]); cur = prev[cur]; }
  return path.reverse();
}

/* ===== 战斗 ===== */
function rnd(a, b) { return a + Math.random() * (b - a); }
function dirIndex(dx, dy) {
  if (dy > 0) return dx > 0 ? 3 : dx < 0 ? 5 : 4;
  if (dy < 0) return dx > 0 ? 1 : dx < 0 ? 7 : 0;
  return dx > 0 ? 2 : 6;
}
function distCells(m) { return Math.hypot(m.x - G.x, (m.y - G.y) * 0.62); }
// 城内安全区：野怪不进城
function inTown(x, y) { const s = PACK.start; return Math.hypot(x - s.x, (y - s.y) * 0.75) < 9.5; }

function tryAttack() {
  if (!G.target || G.target.dead) { G.autoAttack = false; return; }
  if (G.mount.active && distCells(G.target) <= G.range) { G.mount.active = false; log('你翻身下鹿，准备战斗。'); }
  const d = distCells(G.target);
  if (d > G.range) {
    if (!G.path.length && !G.moveT && G.autoAttack) {
      const p = pathTo(G.x, G.y, G.target.x, G.target.y);
      if (p) G.path = p;
    }
    return;
  }
  G.path.length = 0;
  if (G.attack) return;
  const cost = G.cls === 'warrior' ? 0 : (G.cls === 'mage' ? 8 : 5);
  if (G.mp < cost) { log('魔法值不足。'); G.autoAttack = false; return; }
  G.mp -= cost;
  G.dir = dirIndex(G.target.x - G.x, G.target.y - G.y);
  G.attack = { t: 0, dur: 0.48, target: G.target, hit: false };
}
function hitTarget(m) {
  if (m.dead) return;
  const dmg = Math.round((rnd(G.atkMin, G.atkMax) + eqAtk()) * (1 + (G.lv - 1) * 0.10) + G.lv * 1.5) - Math.round(m.def || 0);
  const d = Math.max(1, dmg);
  m.hp -= d;
  m.flash = 0.3;
  m.hitT = 0.18;
  G.shake = Math.min(6, G.shake + 1.8);
  G.hitStop = Math.max(G.hitStop, 0.035);
  G.effs.push({ type: 'spark', x: m.x, y: m.y, t: 0, dur: 0.18 });
  G.effs.push({ type: 'blood', x: m.x, y: m.y, t: 0, dur: 0.42, n: 7, seed: Math.random() * 99 });
  sfx('hit');
  addFloat(m.x, m.y, '-' + d, '#ff8a52');
  if (m.hp <= 0) killMob(m);
}
function hitMul(m, mul) {
  if (!m || m.dead) return;
  const crit = Math.random() < 0.18;
  const dmg = Math.max(1, Math.round(((rnd(G.atkMin, G.atkMax) + eqAtk()) * mul * (1 + (G.lv - 1) * 0.1) + G.lv * 1.5) * (crit ? 1.7 : 1) - (m.def || 0)));
  m.hp -= dmg; m.flash = crit ? 0.5 : 0.32;
  m.hitT = 0.22;
  addFloat(m.x, m.y, (crit ? '暴击 -' : '-') + dmg, crit ? '#ff6a2a' : '#ffd24a', crit);
  G.effs.push({ type: 'spark', x: m.x, y: m.y, t: 0, dur: 0.22, crit });
  G.effs.push({ type: 'blood', x: m.x, y: m.y, t: 0, dur: crit ? 0.6 : 0.42, n: crit ? 14 : 7, crit, seed: Math.random() * 99 });
  if (crit) G.flashA = Math.max(G.flashA, 0.16);
  G.shake = Math.min(9, G.shake + (crit ? 5.5 : 2.6));
  G.hitStop = Math.max(G.hitStop, crit ? 0.075 : 0.045);
  if (crit && !m.boss && m.hpMax < 1000) {
    const dx = Math.sign(m.x - G.x), dy = Math.sign(m.y - G.y);
    if (!blocked(m.x + dx, m.y + dy)) { m.fx = m.x; m.fy = m.y; m.x += dx; m.y += dy; m.movingT = 0.3; }
  }
  sfx(crit ? 'crit' : 'hit');
  if (m.hp <= 0) killMob(m);
}

function nearestMob(range) {
  let best = null, bd = 1e9;
  for (const m of G.mobs) {
    if (m.dead) continue;
    const d = distCells(m);
    if (d <= range && d < bd) { bd = d; best = m; }
  }
  return best;
}

function skMul(i) { const b = G.skills[i].mul || 1; return b * (1 + 0.22 * ((G.skLv[i] || 1) - 1)); }
function skCd(i) { const b = G.skills[i].cd; return b * (1 - 0.05 * ((G.skLv[i] || 1) - 1)); }

function castSkill(i) {
  if (G.mount && G.mount.active) { G.mount.active = false; }
  if (!G || G.dead || scene !== 'game') return;
  const sk = G.skills[i];
  if (!sk) return;
  if (G.scd[i] > 0) { addFloat(G.x, G.y, '冷却中', '#9fb0c8'); return; }
  if (G.mp < sk.mp) { log('魔法不足，无法施放 ' + sk.name + '。'); return; }

  if (sk.kind === 'heal') {
    if (G.hp >= G.hpMax) { log('生命已满。'); return; }
    G.mp -= sk.mp; G.scd[i] = skCd(i);
    const h = Math.round(G.hpMax * sk.heal * (1 + 0.18 * ((G.skLv[i] || 1) - 1)));
    G.hp = Math.min(G.hpMax, G.hp + h);
    addFloat(G.x, G.y, '+' + h, '#8bf08b');
    G.effs.push({ type: 'heal', x: G.x, y: G.y, t: 0, dur: 0.8 });
    log('施放 治愈术，恢复 ' + h + ' 点生命。');
    return;
  }

  const tgt = (G.target && !G.target.dead && distCells(G.target) <= sk.range) ? G.target : nearestMob(sk.range);
  if (!tgt) { const nw = performance.now(); if (!G.ntAt || nw - G.ntAt > 2500) { G.ntAt = nw; log('附近没有目标。'); } return; }
  G.mp -= sk.mp; G.scd[i] = skCd(i);
  G.dir = dirIndex(tgt.x - G.x, tgt.y - G.y);
  G.attack = { t: 0, dur: 0.42, target: tgt, hit: true };
  G.shake = Math.min(10, G.shake + 4);
  sfx(sk.kind === 'bolt' ? 'bolt' : 'cast');

  if (sk.kind === 'melee') {
    hitMul(tgt, skMul(i));
    G.effs.push({ type: 'slash', x: tgt.x, y: tgt.y, dir: G.dir, t: 0, dur: 0.28 });
  } else if (sk.kind === 'fire') {
    hitMul(tgt, skMul(i));
    G.effs.push({ type: 'burst', x: tgt.x, y: tgt.y, t: 0, dur: 0.5 });
  } else {
    G.projs.push({ sk: sk.name, kind: sk.kind, mul: skMul(i), x: G.x, y: G.y - 0.3, tx: tgt.x, ty: tgt.y - 0.3, t: 0, dur: 0.42, m: tgt });
    G.effs.push({ type: sk.kind === 'bolt' ? 'cast' : 'cast', x: G.x, y: G.y, t: 0, dur: 0.25 });
  }
  log('施放 ' + sk.name + '。');
}

function updateProjs(dt) {
  for (const p of G.projs) {
    p.t += dt;
    if (p.t >= p.dur && !p.done) {
      p.done = true;
      if (p.m && !p.m.dead) {
        hitMul(p.m, p.mul || 1.5);
        if (p.kind === 'bolt') G.effs.push({ type: 'bolt', x: p.m.x, y: p.m.y, t: 0, dur: 0.3 });
        else G.effs.push({ type: 'burst', x: p.m.x, y: p.m.y, t: 0, dur: 0.45 });
      }
    }
  }
  G.projs = G.projs.filter(p => p.t < p.dur + 0.15);
}
function updateEffs(dt) {
  for (const e of G.effs) e.t += dt;
  G.effs = G.effs.filter(e => e.t < e.dur);
}

const DUNGEON = { x: 26, y: 12 };
const WOMA = { x: 63, y: 8 };
function dgPos() { return G.dungeon === 'woma' ? WOMA : DUNGEON; }

function enterDungeon(kind) {
  if (!G || G.dead) return;
  if (MAPID !== '0') { log('先回到城里再传送。'); return; }
  if (G.dungeon) { log('已经在古墓中，可点回城离开。'); return; }
  kind = kind || 'tomb';
  if (!G.questDone) { log('先在西荒原击败 ' + G.questGoal + ' 只怪物。'); return; }
  G.dungeon = kind;
  const P = kind === 'woma' ? WOMA : DUNGEON;
  G.x = P.x; G.y = P.y;
  G.vx = G.x; G.vy = G.y; G.fx = G.x; G.fy = G.y;
  G.path = []; G.target = null; G.autoAttack = false; G.moveT = 0;
  G.attack = null; G.projs = []; G.effs = [];
  G.camX = 0;
  G.attack = null; G.projs = []; G.effs = [];
  G.flashA = 0.55; sfx('portal');
  G.safeT = 1.6;
  spawnBoss(kind);
  G.zoneName = curZoneName(); G.zoneT = 2.6;
  log('进入兽人古墓，向北寻找骷髅精灵。');
  saveGame(true);
}

function spawnBoss(kind) {
  G.mobs = [];
  const P = kind === 'woma' ? WOMA : DUNGEON;
  const ring = [[-4, -3], [4, -3], [-4, 3], [4, 3]];
  const types = kind === 'woma' ? ['ghoul', 'spider', 'skel', 'ghoul'] : ['skel', 'orc', 'skel', 'orc'];
  ring.forEach((r, i) => {
    const m = makeMob(types[i], P.x + r[0], P.y + r[1], { temp: true, rareEquipment: i === 0, aggro: 4.5, atk: 8 });
    G.mobs.push(m);
  });
  const b = kind === 'woma'
    ? makeMob('yeti', P.x, P.y - 6, { kind: 'boss', bossKind: 'woma', name: '沃玛教主', hp: 3600, exp: 2200, atk: 20, scale: 1.7, aggro: 13, def: 9, temp: true })
    : makeMob('boss', P.x, P.y - 6, { kind: 'boss', bossKind: 'tomb', name: '骷髅精灵·古墓之主', hp: 520, exp: 150, atk: 13, scale: 1.55, aggro: 7, def: 4, temp: true, rareEquipment: true });
  G.mobs.push(b);
  G.boss = b;
  G.bossIntro = 2.2;
}

function leaveDungeon() {
  G.dungeon = false; G.boss = null;
  G.drops = G.drops.filter(d => !d.dungeon);
  enterMap('0', PACK.start.x, PACK.start.y);
}

function returnTown() {
  if (!G || G.dead) return;
  if (G.townCd > 0) { log('回城卷还在冷却（' + Math.ceil(G.townCd) + ' 秒）。'); return; }
  G.townCd = 20;
  if (G.dungeon) { leaveDungeon(); log('你离开了古墓，回到比奇城。'); saveGame(true); return; }
  if (MAPID !== '0') { enterMap('0', PACK.start.x, PACK.start.y); log('你回到了比奇城。'); saveGame(true); return; }
  G.x = PACK.start.x; G.y = PACK.start.y;
  G.vx = G.x; G.vy = G.y; G.fx = G.x; G.fy = G.y;
  G.path = []; G.target = null; G.autoAttack = false; G.moveT = 0;
  G.flashA = 0.5;
  G.attack = null; G.projs = []; G.effs = [];
  log('使用回城卷，你回到了比奇城。');
  saveGame(true);
}

function killMob(m) {
  m.dead = true; m.deadT = 1.0;
  const sp = G.spawns.find(q => q.mob === m);
  if (sp) { sp.mob = null; sp.t = sp.delay; }
  G.kills++;
  if (sp) G.fieldKills++;
  const reward = killReward(G.mode, m);
  G.exp += reward.experience;
  addFloat(m.x, m.y, '+' + reward.experience + ' 经验', '#ffe27a');
  const gold = Math.round(rnd(4, 10) + m.exp * 0.5);
  G.drops.push({ x: m.x, y: m.y, gold, item: reward.item, map: MAPID, dungeon: G.dungeon, t: 0 });
  log('击败 ' + m.name + '，获得经验 ' + reward.experience + '。');
  if (reward.item) log(ITEMS[reward.item].name + ' 掉在地上。');
  if (m.bossKind && !G.cleared[m.bossKind]) {
    G.cleared[m.bossKind] = true;
    G.gold += 150;
    log('首次击败骷髅精灵，获得 150 金币。');
  }
  while (G.exp >= expNeed(G.lv)) {
    G.exp -= expNeed(G.lv); G.lv++;
    G.hpMax += levelGains.hp; G.mpMax += levelGains.mp;
    G.hp = G.hpMax; G.mp = G.mpMax;
    G.atkMin += levelGains.atkMin; G.atkMax += levelGains.atkMax; G.def += levelGains.def;
    G.sp = (G.sp || 0) + 1;
    sfx('level');
    log('★ 升级！当前等级 ' + G.lv);
    addFloat(G.x, G.y, '升级！', '#fff0a0');
  }
  if (!G.questDone && G.fieldKills >= G.questGoal) {
    G.questDone = true; G.gold += 300;
    log('任务完成：清剿郊外怪物 ' + G.questGoal + ' 只，赏金 300。');
  }
  saveGame(true);
}

function localDrop(drop) {
  return drop.map === MAPID && drop.dungeon === G.dungeon;
}

function usePotion(kind) {
  if (!G || G.dead) return;
  if (kind === 'hp' && G.potions.hp > 0) { G.potions.hp--; G.hp = Math.min(G.hpMax, G.hp + Math.round(G.hpMax * 0.35)); log('饮下金创药。'); }
  else if (kind === 'mp' && G.potions.mp > 0) { G.potions.mp--; G.mp = Math.min(G.mpMax, G.mp + Math.round(G.mpMax * 0.45)); log('饮下魔法药。'); }
  else if (kind === 'sun' && G.potions.sun > 0) { G.potions.sun--; G.hp = G.hpMax; G.mp = G.mpMax; G.flashA = 0.3; log('太阳水入喉，气血尽复！'); }
  else return;
  saveGame(true);
}
function revive() {
  if (!G || !G.dead) return;
  G.dead = false; G.gold = Math.floor(G.gold / 2);
  G.hp = G.hpMax; G.mp = Math.max(G.mp, G.mpMax * 0.5);
  leaveDungeon();
  log('你在比奇城复活了。');
  saveGame(true);
}

/* ===== 移动 ===== */
function tryStep() {
  if (!G || G.dead || G.attack) return;
  if (G.moveT > 0) return;
  let next = null;
  const k = { w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
              arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] };
  for (const key in k) if (keys[key]) { next = [G.x + k[key][0], G.y + k[key][1]]; G.path = []; break; }
  if (!next && G.path.length) next = G.path.shift();
  if (!next) return;
  if (blocked(next[0], next[1]) || G.mobs.some(m => !m.dead && m.x === next[0] && m.y === next[1])) {
    G.path.length = 0;
    return;
  }
  G.dir = dirIndex(next[0] - G.x, next[1] - G.y);
  G.fx = G.x; G.fy = G.y;
  G.x = next[0]; G.y = next[1];
  G.moveT = stepDur();
  G.walkPhase = 0;
}

/* ===== 主循环 ===== */
let lastT = performance.now();
function loop(now) {
  try {
    let dt = Math.min(0.06, (now - lastT) / 1000); lastT = now;
    if (G && G.hitStop > 0) { G.hitStop -= dt; dt *= 0.13; }
    if (scene === 'game') {
      if (!document.hidden && !inventory.open) update(dt);
      updateProgress();
      render(now / 1000);
    }
  } catch (e) { showErr(e); return; }
  requestAnimationFrame(loop);
}

function update(dt) {
  G.time += dt;
  G.moveT = Math.max(0, G.moveT - dt);
  if (G.dead) { G.deadT += dt; return; }
  updateWorld(dt);

  // 自然回复
  G.regenT = (G.regenT || 0) + dt;
  if (G.regenT > 1.1) {
    G.regenT = 0;
    if (G.hp < G.hpMax) G.hp = Math.min(G.hpMax, G.hp + Math.round(G.hpMax * 0.015) + 1);
    if (G.mp < G.mpMax) G.mp = Math.min(G.mpMax, G.mp + Math.round(G.mpMax * 0.02) + 1);
  }

  // 走路插值：按格子间匀速推进，避免一格一格“跳”
  const sp = stepDur();
  const fr = G.moveT > 0 ? Math.min(1, 1 - G.moveT / sp) : 1;
  G.vx = G.fx + (G.x - G.fx) * fr;
  G.vy = G.fy + (G.y - G.fy) * fr;
  // 技能冷却 / 回城冷却
  for (let i = 0; i < G.scd.length; i++) G.scd[i] = Math.max(0, G.scd[i] - dt);
  G.townCd = Math.max(0, G.townCd - dt);
  G.flashA = Math.max(0, G.flashA - dt * 2);
  G.shake = Math.max(0, G.shake - dt * 26);
  G.dmgA = Math.max(0, (G.dmgA || 0) - dt * 1.5);
  G.bossIntro = Math.max(0, G.bossIntro - dt);
  for (const m of G.mobs) if (m.hitT > 0) m.hitT = Math.max(0, m.hitT - dt);
  updateProjs(dt); updateEffs(dt);

  if (!G.moving) tryStep();
  if (G.autoAttack) tryAttack();
  if (G.attack) {
    const a = G.attack;
    a.t += dt;
    if (!a.hit && a.t > a.dur * 0.5) { a.hit = true; if (a.target && !a.target.dead) hitTarget(a.target); }
    if (a.t > a.dur) G.attack = null;
  }

  G.safeT = Math.max(0, (G.safeT || 0) - dt);
  for (const m of G.mobs) {
    m.flash = Math.max(0, m.flash - dt);
    if (m.dead) { m.deadT -= dt; continue; }
    m.cd = Math.max(0, m.cd - dt);
    if (G.safeT > 0) { m.movingT = 0; m.act = null; continue; }
    const d = distCells(m);
    if (d < 1.05 && m.cd <= 0 && !G.dead) {
      const dmg = Math.max(1, Math.round(rnd(m.atk * 0.7, m.atk * 1.25) - (G.def + eqDef()) * 0.55));
      G.hp -= dmg; m.cd = 1.7; m.act = { t: 0, dur: 0.5 };
      G.dmgA = 0.4;
      m.dir = dirIndex(G.x - m.x, G.y - m.y);
      addFloat(G.x, G.y, '-' + dmg, '#ff4d4d');
      G.shake = Math.min(8, G.shake + 3); sfx('hurt');
      if (G.hp <= 0) { G.hp = 0; G.dead = true; G.deadT = 0; G.attack = null; log('你被击败了……点击画面复活。'); }
    } else if (d < (m.aggro || 4.5)) {
      if (m.walkT <= 0) {
        const dx = Math.sign(G.x - m.x), dy = Math.sign(G.y - m.y);
        let sx = Math.abs(G.x - m.x) > Math.abs(G.y - m.y) ? dx : 0;
        let sy = sx === 0 ? dy : 0;
        if (!sx && !sy) { sx = dx; sy = dy; }
        const nx = m.x + sx, ny = m.y + sy;
        if (!blocked(nx, ny) && !inTown(nx, ny) && !(nx === G.x && ny === G.y) && !G.mobs.some(o => o !== m && !o.dead && o.x === nx && o.y === ny)) {
          m.fx = m.x; m.fy = m.y; m.dir = dirIndex(sx, sy); m.x = nx; m.y = ny; m.movingT = 0.55; m.walkT = 0.62;
        } else m.walkT = 0.7;
      } else m.walkT -= dt;
    } else {
      if (m.walkT <= 0) {
        const a = Math.random() * Math.PI * 2;
        const sx = Math.round(Math.cos(a)), sy = Math.round(Math.sin(a) * 1.2);
        const nx = m.x + (sx || (Math.random() < 0.5 ? 1 : -1)), ny = m.y + (sy || 0);
        if (!blocked(nx, ny) && !inTown(nx, ny) && Math.hypot(nx - (m.hx ?? nx), (ny - (m.hy ?? ny)) * 0.8) < 8 && !(nx === G.x && ny === G.y)) { m.fx = m.x; m.fy = m.y; m.dir = dirIndex(nx - m.x, ny - m.y); m.x = nx; m.y = ny; m.movingT = 0.5; }
        m.walkT = 1.6 + Math.random() * 1.8;
      } else m.walkT -= dt;
    }
    if (m.act) { m.act.t += dt; if (m.act.t > m.act.dur) m.act = null; }
    m.movingT = Math.max(0, m.movingT - dt);
  }

  G.mobs = G.mobs.filter(m => !m.dead || m.deadT > 0);

  // 拾取
  for (const d of G.drops) {
    if (!localDrop(d)) continue;
    d.t += dt;
    if (!d.picked && d.t > 0.2 && d.x === G.x && d.y === G.y) {
      d.picked = true;
      G.gold += d.gold;
      addFloat(G.x, G.y, '+' + d.gold + ' 金币', '#ffd45e');
      if (d.item) {
        G.bag.push(d.item);
        log('拾取 ' + ITEMS[d.item].name + '，打开背包可装备。');
      }
      saveGame(true);
    }
  }
  G.drops = G.drops.filter(d => !d.picked && d.t < 90);
  for (const f of G.floats) f.t += dt;
  G.floats = G.floats.filter(f => f.t < 1.3);

  // 自然恢复
  G.mp = Math.min(G.mpMax, G.mp + dt * 3);
  G.hp = Math.min(G.hpMax, G.hp + dt * 0.8);

  // 摄像机
  const t = camFor();
  G.camX += (t.x - G.camX) * Math.min(1, dt * 18);
  G.camY += (t.y - G.camY) * Math.min(1, dt * 18);
}

/* ===== 渲染 ===== */
function tile(id, x, y, layer) {
  if (!id) return;
  const f = PACK.frames[id - 1];
  if (!f) return;
  const d = DXY[(y * MAPW + x) + ':' + layer];
  drawF(f, x * CW + f[5] + (d ? d[0] : 0), y * CH + f[6] + (d ? d[1] : 0), 0, 1, layer === 0 ? 1 : 0);
}

function drawFx(t, vx0, vy0, vx1, vy1) {
  const list = CURFX;
  if (!list) return;
  ctx.save();
  for (const it of list) {
    const [x, y, blend, ox, oy, idx, ids] = it;
    if (x < vx0 - 2 || x > vx1 + 2 || y < vy0 - 4 || y > vy1 + 4) continue;
    // 每组火焰按自己的相位跳动
    const ph = ((t * 12 + idx * 0.37) | 0) % ids.length;
    const f = PACK.frames[ids[ph] - 1];
    if (!f) continue;
    if (blend) ctx.globalCompositeOperation = 'lighter';
    drawF(f, x * CW + ox, y * CH + oy, 0, 1);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

function monsterPosition(monster) {
  const remaining = Math.max(0, monster.movingT) / .55;
  return {
    x: monster.x + ((monster.fx ?? monster.x) - monster.x) * remaining,
    y: monster.y + ((monster.fy ?? monster.y) - monster.y) * remaining,
  };
}

function drawEnt(e, t) {
  if (e.kind === 'npc') {
    const n = e.o;
    const nr = ((PACK.actors[n.actor] || {}).stand || []).length;
    const nd = nr >= 8 ? n.dir : Math.min(1, nr - 1);
    drawActor(n.actor, n.x, n.y, nd, 'stand', Math.floor(t * 5) % 4, {});
    nameTag(n.name, n.x, n.y, '#96e6a0', '');
  } else if (e.kind === 'mob') {
    const m = e.o;
    if (m.dead) {
      if (m.deadT > 0) {
        const n = actorLen(m.actor, 'die');
        const idx = Math.min(n - 1, Math.floor((1 - m.deadT) / 0.09));
        ctx.globalAlpha = Math.max(0, Math.min(1, m.deadT / 0.32));
        drawActor(m.actor, m.x, m.y, m.dir, 'die', idx, {});
        ctx.globalAlpha = 1;
      }
      return;
    }
    let anim = 'stand', idx;
    if (m.act) {
      anim = 'attack';
      idx = Math.min(actorLen(m.actor, 'attack') - 1, Math.floor((m.act.t / m.act.dur) * actorLen(m.actor, 'attack')));
    } else if (m.movingT > 0) {
      anim = 'walk';
      idx = Math.floor(t * 7) % actorLen(m.actor, 'walk');
    } else idx = Math.floor(t * 4) % actorLen(m.actor, 'stand');
    if (m.hitT > 0) ctx.translate(0, 0);
    const position = monsterPosition(m);
    drawActor(m.actor, position.x, position.y, m.dir, anim, idx, { flash: m.flash, scale: m.scale });
    if (m.hp < m.hpMax) hpBar(m.x, m.y, m.hp / m.hpMax);
    if (m.kind === 'boss' || G.target === m) nameTag(m.name, m.x, m.y, m.kind === 'boss' ? '#ffb2b2' : '#e9e2bd', m.kind === 'boss' ? '★' : '');
  } else {
    let anim = 'stand', idx = Math.floor(t * 4) % actorLen(G.body, 'stand');
    if (G.attack) { anim = 'attack'; idx = Math.min(actorLen(G.body, 'attack') - 1, Math.floor((G.attack.t / G.attack.dur) * actorLen(G.body, 'attack'))); }
    if (G.moveT > 0 && !G.attack) { anim = 'walk'; idx = Math.floor((1 - G.moveT / stepDur()) * actorLen(G.body, 'walk')) % actorLen(G.body, 'walk'); }
    if (G.mount && G.mount.active) {
      const ma = G.moveT > 0 ? 'walk' : 'stand';
      const mi = G.moveT > 0 ? Math.floor((1 - G.moveT / stepDur()) * actorLen('monster4', 'walk')) % actorLen('monster4', 'walk') : Math.floor(t * 4) % actorLen('monster4', 'stand');
      drawActor('monster4', G.vx, G.vy, G.dir, ma, mi, {});
      drawActor(G.body, G.vx, G.vy - 0.78, G.dir, 'stand', Math.floor(t * 4) % actorLen(G.body, 'stand'), { scale: 0.82 });
      if (G.weapon) drawActor(G.weapon, G.vx, G.vy - 0.78, G.dir, 'stand', Math.floor(t * 4) % actorLen(G.weapon, 'stand'), { scale: 0.82 });
    } else {
      drawActor(G.body, G.vx, G.vy, G.dir, anim, idx, {});
      if (G.weapon) drawActor(G.weapon, G.vx, G.vy, G.dir, anim, idx, {});
    }
    // 挥砍刀光
    if (G.attack && (G.cls === 'warrior' || G.cls === 'taoist')) {
      const pr = G.attack.t / G.attack.dur;
      if (pr > 0.12 && pr < 0.78) {
        const k = (pr - 0.12) / 0.66;
        const DV = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
        const dv = DV[G.dir] || [0, 1];
        const ang = Math.atan2(dv[1] * 0.55, dv[0]);
        const px = G.vx * CW + CW / 2, py = G.vy * CH - 16;
        const fade = Math.sin(Math.PI * k);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + (k - 0.5) * 1.5);
        ctx.globalAlpha = 0.72 * fade;
        for (let i = 0; i < 4; i++) {
          ctx.strokeStyle = i === 0 ? 'rgba(255,255,240,.85)' : 'rgba(180,225,255,' + (0.5 - i * 0.1) + ')';
          ctx.lineWidth = (7 - i * 1.6) * (0.6 + fade * 0.6);
          ctx.beginPath();
          ctx.arc(0, 0, 24 + i * 1.4, -0.72 + 0.1 * i, 0.72 - 0.1 * i);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    if (G.cls === 'mage') { // 法杖光点
      const px = G.x * CW + CW / 2 + (G.dir === 2 || G.dir === 3 || G.dir === 1 ? 12 : -12), py = G.y * CH - 26;
      const glow = ctx.createRadialGradient(px, py, 1, px, py, 14);
      glow.addColorStop(0, 'rgba(150,220,255,.9)'); glow.addColorStop(1, 'rgba(60,140,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fill();
    }
  }
}

function drawProjs(t) {
  for (const p of G.projs) {
    const f = Math.min(1, p.t / p.dur);
    const px = (p.x + (p.tx - p.x) * f) * CW + CW / 2;
    const py = (p.y + (p.ty - p.y) * f) * CH + CH / 2;
    if (p.kind === 'ball') {
      // 拖尾
      for (let k = 4; k >= 1; k--) {
        const ff = Math.max(0, f - k * 0.06);
        const tx = (p.x + (p.tx - p.x) * ff) * CW + CW / 2;
        const ty = (p.y + (p.ty - p.y) * ff) * CH + CH / 2;
        ctx.globalAlpha = 0.16 * (5 - k);
        ctx.fillStyle = '#ff9a2e';
        ctx.beginPath(); ctx.arc(tx, ty - 6, 5 - k * 0.5, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      const g = ctx.createRadialGradient(px, py - 6, 1, px, py - 6, 16);
      g.addColorStop(0, 'rgba(255,255,220,1)'); g.addColorStop(.35, 'rgba(255,180,60,.95)');
      g.addColorStop(.7, 'rgba(230,80,20,.6)'); g.addColorStop(1, 'rgba(120,20,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py - 6, 16, 0, 7); ctx.fill();
    } else if (p.kind === 'talisman') {
      ctx.save();
      ctx.translate(px, py - 8); ctx.rotate(t * 6 + f * 4);
      ctx.fillStyle = 'rgba(255,240,180,.95)'; ctx.fillRect(-7, -10, 14, 20);
      ctx.strokeStyle = 'rgba(190,40,30,.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(px, py - 8, 12, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    } else if (p.kind === 'bolt') {
      ctx.strokeStyle = 'rgba(180,225,255,.95)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px - 3, py - 40); ctx.lineTo(px + 4, py - 18); ctx.lineTo(px - 2, py - 16); ctx.stroke();
      const g = ctx.createRadialGradient(px, py - 8, 1, px, py - 8, 14);
      g.addColorStop(0, 'rgba(230,245,255,1)'); g.addColorStop(1, 'rgba(90,160,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py - 8, 14, 0, 7); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawEffs(t) {
  for (const e of G.effs) {
    const f = e.t / e.dur;
    const px = e.x * CW + CW / 2, py = e.y * CH + CH / 2;
    if (e.type === 'slash') {
      ctx.save(); ctx.globalAlpha = 1 - f;
      ctx.strokeStyle = 'rgba(255,244,200,.95)'; ctx.lineWidth = 4;
      const a = (e.dir - 2) * Math.PI / 4;
      ctx.beginPath();
      ctx.arc(px, py - 10, 26 + f * 6, a - 0.7 + f * 0.5, a + 0.7 + f * 0.5);
      ctx.stroke(); ctx.restore();
    } else if (e.type === 'fire') {
      ctx.save(); ctx.globalAlpha = 1 - f;
      ctx.strokeStyle = 'rgba(255,120,40,.9)'; ctx.lineWidth = 5;
      const a = (e.dir - 2) * Math.PI / 4;
      ctx.beginPath(); ctx.arc(px, py - 10, 28 + f * 10, a - 0.8, a + 0.8); ctx.stroke(); ctx.restore();
    } else if (e.type === 'burst') {
      ctx.save(); ctx.globalAlpha = 1 - f;
      const r = 10 + f * 26;
      const g = ctx.createRadialGradient(px, py - 8, 2, px, py - 8, r);
      g.addColorStop(0, 'rgba(255,250,220,.95)'); g.addColorStop(.4, 'rgba(255,170,60,.8)');
      g.addColorStop(1, 'rgba(200,60,10,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py - 8, r, 0, 7); ctx.fill();
      ctx.restore();
    } else if (e.type === 'bolt') {
      ctx.save(); ctx.globalAlpha = 1 - f;
      ctx.strokeStyle = 'rgba(200,235,255,.95)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, py - 90); ctx.lineTo(px - 8, py - 52); ctx.lineTo(px + 7, py - 34);
      ctx.lineTo(px - 5, py - 14); ctx.stroke();
      ctx.restore();
    } else if (e.type === 'heal') {
      ctx.save(); ctx.globalAlpha = 1 - f;
      for (let i = 0; i < 7; i++) {
        const ang = i / 7 * Math.PI * 2 + t * 2, rr = 14 + f * 22;
        ctx.fillStyle = 'rgba(150,255,180,.9)';
        ctx.beginPath(); ctx.arc(px + Math.cos(ang) * rr, py - 6 + Math.sin(ang) * rr * 0.5 - f * 18, 2.6, 0, 7); ctx.fill();
      }
      ctx.restore();
    } else if (e.type === 'spark') {
      ctx.save(); ctx.globalAlpha = 1 - f;
      const n = e.crit ? 9 : 5;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + e.x * 1.7;
        const rr = 4 + f * (e.crit ? 26 : 18);
        ctx.fillStyle = e.crit ? '#ffd24a' : '#fff3c4';
        ctx.beginPath();
        ctx.arc(px + Math.cos(a) * rr, py - 10 + Math.sin(a) * rr * .6, (e.crit ? 3.2 : 2.2) * (1 - f), 0, 7);
        ctx.fill();
      }
      if (e.crit) {
        ctx.strokeStyle = 'rgba(255,180,60,.9)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px, py - 8, 8 + f * 26, 0, 7); ctx.stroke();
      }
      ctx.restore();
    } else if (e.type === 'blood') {
      const life = 1 - f;
      ctx.save();
      for (let i = 0; i < (e.n || 7); i++) {
        const a = (i / (e.n || 7)) * Math.PI * 2 + (e.seed || 0) * 0.7;
        const sp = (e.crit ? 46 : 32) * (0.55 + ((e.seed || 0) % 1) * 0.5);
        const vx = Math.cos(a) * sp * f * 0.85;
        const vy = Math.sin(a) * sp * f * 0.5 - 6 * f + 26 * f * f;
        const rr = (2.4 + (i % 3) * 0.9) * (1 - f * 0.6);
        ctx.globalAlpha = life * (i % 2 ? 0.75 : 0.95);
        ctx.fillStyle = i % 3 === 0 ? '#8c1414' : '#b31c22';
        ctx.beginPath();
        ctx.ellipse(px + vx, py - 12 + vy, rr * 1.25, rr, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
    } else if (e.type === 'cast') {
      ctx.save(); ctx.globalAlpha = (1 - f) * .8;
      const g = ctx.createRadialGradient(px, py - 20, 2, px, py - 20, 22);
      g.addColorStop(0, 'rgba(190,230,255,.9)'); g.addColorStop(1, 'rgba(80,140,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py - 20, 22, 0, 7); ctx.fill(); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

let stonePat = null, stonePatTheme = null, tombImg = null;
function makeStonePattern(theme) {
  const cv = document.createElement('canvas');
  cv.width = 96; cv.height = 64;
  const g = cv.getContext('2d');
  g.fillStyle = theme === 'woma' ? '#3c2f2a' : '#343a34'; g.fillRect(0, 0, 96, 64);
  for (let i = 0; i < 700; i++) {
    const v = 34 + Math.random() * 30;
    g.fillStyle = theme === 'woma'
      ? 'rgba(' + (v + 22) + ',' + (v + 6) + ',' + v + ',' + (0.2 + Math.random() * 0.45) + ')'
      : 'rgba(' + (v + 8) + ',' + (v + 10) + ',' + v + ',' + (0.2 + Math.random() * 0.45) + ')';
    g.fillRect(Math.random() * 96, Math.random() * 64, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  return ctx.createPattern(cv, 'repeat');
}

function buildTombImage(theme) {
  if (!stonePat || stonePatTheme !== theme) { stonePat = makeStonePattern(theme); stonePatTheme = theme; }
  const rx = 6.4 * CW, ry = 6.4 * CH, pad = 70;
  const W = Math.ceil(rx * 2 + pad * 2), H = Math.ceil(ry * 2 + pad * 2);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const cx = W / 2, cy = H / 2;

  g.save();
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.clip();
  g.fillStyle = stonePat; g.fillRect(0, 0, W, H);

  // 石板缝：沿等距网格切砖
  g.strokeStyle = 'rgba(10,12,10,.50)'; g.lineWidth = 1.2;
  for (let i = -16; i <= 16; i++) {
    const yy = cy + i * CH / 2;
    g.beginPath(); g.moveTo(cx - rx, yy); g.lineTo(cx + rx, yy); g.stroke();
  }
  for (let i = -12; i <= 12; i++) {
    const xx = cx + i * CW;
    g.beginPath(); g.moveTo(xx, cy - ry); g.lineTo(xx + ry * 0.8, cy + ry); g.stroke();
  }
  g.strokeStyle = 'rgba(96,104,86,.18)'; g.lineWidth = 1;
  for (let i = -16; i <= 16; i++) {
    const yy = cy + i * CH / 2 + 1;
    g.beginPath(); g.moveTo(cx - rx, yy); g.lineTo(cx + rx, yy); g.stroke();
  }

  // 光照：中心略亮，外圈压暗
  const rg = g.createRadialGradient(cx, cy - ry * 0.15, 30, cx, cy, rx);
  rg.addColorStop(0, 'rgba(150,160,132,.13)');
  rg.addColorStop(0.5, 'rgba(14,16,13,.30)');
  rg.addColorStop(1, 'rgba(2,3,2,.72)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);

  // 血迹（小而暗）
  const stains = [[-2.1, 1.4, 1.0], [2.0, 2.2, 0.8], [0.3, -2.3, 1.3], [3.0, -1.2, 0.65], [-3.4, -1.9, 0.55], [1.1, 3.3, 0.5]];
  for (const s0 of stains) {
    const bx = cx + s0[0] * CW, by = cy + s0[1] * CH;
    const br = 18 * s0[2];
    g.fillStyle = 'rgba(46,7,9,.42)';
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9 + s0[0] * 2.1;
      const dx = Math.cos(a) * br * (0.25 + Math.random() * 0.55);
      const dy = Math.sin(a) * br * 0.4 * (0.25 + Math.random() * 0.55);
      g.beginPath();
      g.ellipse(bx + dx, by + dy, br * (0.35 + Math.random() * 0.6), br * 0.3 * (0.35 + Math.random() * 0.6), Math.random() * 3, 0, 7);
      g.fill();
    }
    g.fillStyle = 'rgba(70,10,12,.22)';
    g.beginPath(); g.ellipse(bx, by, br * 1.1, br * 0.55, 0, 0, 7); g.fill();
  }
  g.restore();

  // 边缘柔化
  g.save();
  g.globalCompositeOperation = 'destination-in';
  g.translate(cx, cy); g.scale(1, ry / rx);
  const m = g.createRadialGradient(0, 0, rx * 0.80, 0, 0, rx * 1.02);
  m.addColorStop(0, 'rgba(0,0,0,1)');
  m.addColorStop(0.75, 'rgba(0,0,0,.92)');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m; g.beginPath(); g.arc(0, 0, rx * 1.02, 0, 7); g.fill();
  g.restore();

  tombImg = { cv, W, H, theme };
}

function drawTombFloor(t) {
  const theme = G.dungeon === 'woma' ? 'woma' : 'tomb';
  if (!tombImg || tombImg.theme !== theme) buildTombImage(theme);
  // 洞窟背景：盖住地表，石殿之外是岩壁 darkness
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = theme === 'woma' ? '#2a1c16' : '#1e221c';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.globalAlpha = 0.5; ctx.fillStyle = stonePat;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.globalAlpha = 1;
  const vg = ctx.createRadialGradient(ctx.canvas.width / 2, ctx.canvas.height / 2, ctx.canvas.height * 0.25, ctx.canvas.width / 2, ctx.canvas.height / 2, ctx.canvas.height * 0.85);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.62)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  const P = dgPos();
  const cx = P.x * CW + CW / 2, cy = P.y * CH + CH / 2;
  ctx.drawImage(tombImg.cv, cx - tombImg.W / 2, cy - tombImg.H / 2);
  // 骨堆
  const bones = [[-2.9, 2.9], [3.1, 0.9], [-1.0, 3.6], [3.4, 2.7]];
  for (const b of bones) {
    const bx = cx + b[0] * CW, by = cy + b[1] * CH;
    ctx.save();
    ctx.fillStyle = 'rgba(198,192,162,.5)';
    for (let i = 0; i < 4; i++) {
      const a = i * 1.5 + b[0];
      ctx.save(); ctx.translate(bx + Math.cos(a) * 11, by + Math.sin(a) * 5);
      ctx.rotate(a); ctx.fillRect(-6, -1.2, 12, 2.4); ctx.restore();
    }
    ctx.fillStyle = 'rgba(214,208,180,.62)';
    ctx.beginPath(); ctx.arc(bx + 1, by - 2, 4.6, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(16,18,14,.75)';
    ctx.beginPath(); ctx.arc(bx - 0.6, by - 3, 1.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(bx + 3.2, by - 3, 1.3, 0, 7); ctx.fill();
    ctx.restore();
  }
  // 六盏火盆
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.35;
    const fx2 = cx + Math.cos(a) * 6.4 * CW * 0.78, fy2 = cy + Math.sin(a) * 6.4 * CH * 0.78;
    const fl = 0.82 + Math.sin(t * 7 + i * 1.7) * 0.18 + Math.sin(t * 13 + i) * 0.07;
    const g2 = ctx.createRadialGradient(fx2, fy2, 2, fx2, fy2, 44 * fl);
    if (G.dungeon === 'woma') { g2.addColorStop(0, 'rgba(255,120,70,.45)'); g2.addColorStop(0.45, 'rgba(200,40,20,.18)'); }
    else { g2.addColorStop(0, 'rgba(255,198,92,.42)'); g2.addColorStop(0.45, 'rgba(222,104,28,.16)'); }
    g2.addColorStop(1, 'rgba(110,36,0,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(fx2, fy2, 44 * fl, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,222,142,' + (0.62 * fl) + ')';
    ctx.beginPath(); ctx.ellipse(fx2, fy2 - 5, 3.4 * fl, 7 * fl, 0, 0, 7); ctx.fill();
  }
}

function playerOccluded() {
  if (G.dungeon) return false;
  const hx = G.vx * CW + CW / 2, hy = G.vy * CH + CH / 2 - 26;
  const py = Math.floor(G.vy), px = Math.floor(G.vx);
  for (let y = py; y <= py + 4; y++) {
    for (let x = px - 2; x <= px + 2; x++) {
      const c = cellAt(x, y);
      if (!c || !c[2]) continue;
      const f = PACK.frames[c[2] - 1];
      if (!f) continue;
      const bx = x * CW + f[5], by = y * CH + f[6];
      if (hx >= bx && hx <= bx + f[3] && hy >= by && hy <= by + f[4]) return true;
    }
  }
  return false;
}

function render(t) {
  const { w, h } = view();
  ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  if (!G.camX) { const c = camFor(); G.camX = c.x; G.camY = c.y; }

  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.translate(-G.camX | 0, -G.camY | 0);
  if (G.shake > 0) ctx.translate((Math.random() - .5) * G.shake, (Math.random() - .5) * G.shake);

  const vx0 = Math.floor(G.camX / CW) - 1, vy0 = Math.floor(G.camY / CH) - 1;
  const vx1 = Math.ceil((G.camX + w / zoom) / CW) + 1, vy1 = Math.ceil((G.camY + h / zoom) / CH) + 2;

  // 底层地面：按 2×2 栅格铺满（原版地板本身就是 96×64 一块，正好盖 2×2 格）
  const bf = (!G.dungeon && CURBASE >= 0) ? PACK.frames[CURBASE] : null;
  if (bf) {
    const bx0 = Math.floor(vx0 / 2) * 2, by0 = Math.floor(vy0 / 2) * 2;
    const bw = Math.round(bf[3]) + 1, bh = Math.round(bf[4]) + 1;   // +1 重叠，消除缩放接缝
    for (let y = by0; y <= vy1; y += 2)
      for (let x = bx0; x <= vx1; x += 2)
        ctx.drawImage(IMG.sheets[bf[0]], bf[1], bf[2], bf[3], bf[4],
          Math.round(x * CW + bf[5]), Math.round(y * CH + bf[6]), bw, bh);
  }
  // 地板
  if (!G.dungeon) for (let y = vy0; y <= vy1; y++) {
    for (let x = vx0; x <= vx1; x++) {
      const c = cellAt(x, y); if (!c) continue;
      if (c[0]) tile(c[0], x, y, 0);
      if (c[1]) tile(c[1], x, y, 1);
    }
  }
  // 秘境：古墓石殿
  if (G.dungeon) drawTombFloor(t);
  // 店铺门口光晕
  if (MAPID === '0' && !G.dungeon) {
    for (const d of DOORS) {
      const px = d.x * CW + CW / 2, py = d.y * CH + CH / 2;
      const pu = 0.6 + 0.25 * Math.sin(t * 3 + d.x);
      const g = ctx.createRadialGradient(px, py, 2, px, py, 30);
      g.addColorStop(0, 'rgba(255,214,120,' + (0.30 * pu) + ')');
      g.addColorStop(1, 'rgba(255,160,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, 30, 16, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,150,' + (0.5 * pu) + ')'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(px, py + 4, 17, 8, 0, 0, 7); ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = 'bold 12px "Microsoft YaHei"';
      ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillText(d.name, px + 1, py - 25);
      ctx.fillStyle = '#ffe2a0'; ctx.fillText(d.name, px, py - 26);
    }
  }
  if (MAPID !== '0') {
    const ex = PACK.maps[MAPID].exit;
    const px = ex[0] * CW + CW / 2, py = ex[1] * CH + CH / 2;
    const pu = 0.6 + 0.25 * Math.sin(t * 4);
    ctx.strokeStyle = 'rgba(150,220,255,' + (0.55 * pu) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px, py + 4, 18, 9, 0, 0, 7); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = 'bold 12px "Microsoft YaHei"';
    ctx.fillStyle = '#bfe6ff'; ctx.fillText('出口', px, py - 22);
  }
  // 火把 / 门口火盆（加色混合动画）
  if (!G.dungeon) drawFx(t, vx0, vy0, vx1, vy1);

  // 掉落
  for (const d of G.drops) {
    if (!localDrop(d) || d.picked) continue;
    const px = d.x * CW + CW / 2, py = d.y * CH + CH / 2;
    const bob = Math.sin(t * 4) * 1.5;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(px, py + 6, 6, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = d.item ? TIER_COLOR[ITEMS[d.item].tier] : '#ffd45e';
    ctx.beginPath(); ctx.arc(px, py + bob, d.item ? 6 : 4.2, 0, 7); ctx.fill();
    if (d.item) {
      ctx.font = 'bold 14px "Microsoft YaHei"';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#171610';
      ctx.lineWidth = 3;
      ctx.strokeText(ITEMS[d.item].name, px, py - 9);
      ctx.fillText(ITEMS[d.item].name, px, py - 9);
    }
    ctx.fillStyle = '#fff6c0';
    ctx.beginPath(); ctx.arc(px - 1, py - 1 + bob, 1.7, 0, 7); ctx.fill();
  }

  // 实体按 y 排序
  const ents = [];
  if (!G.dungeon) for (const n of G.npcs) ents.push({ y: n.y, kind: 'npc', o: n });
  for (const m of G.mobs) if (!G.dungeon || m.temp) ents.push({ y: m.y, kind: 'mob', o: m });
  ents.push({ y: G.y, kind: 'me', o: G });
  ents.sort((a, b) => a.y - b.y);
  let ei = 0;
  while (ei < ents.length && ents[ei].y < vy0) drawEnt(ents[ei++], t);

  // 建筑、树木 与 人物/怪物 按行交错绘制：站在屋檐后的人会被屋顶自然挡住
  for (let y = vy0; y <= vy1 + 2; y++) {
    for (let x = vx0; x <= vx1; x++) {
      const c = cellAt(x, y); if (!c) continue;
      if (c[2] && !G.dungeon) tile(c[2], x, y, 2);
    }
    while (ei < ents.length && ents[ei].y <= y) drawEnt(ents[ei++], t);
  }
  while (ei < ents.length) drawEnt(ents[ei++], t);

  drawProjs(t);
  drawEffs(t);

  // 玩家脚下指示环：被屋檐挡住时也能一眼找到自己
  {
    const px = G.x * CW + CW / 2, py = G.y * CH + CH / 2;
    ctx.strokeStyle = 'rgba(255,214,140,' + (0.20 + 0.10 * Math.sin(t * 3)) + ')';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(px, py + 8, 15, 7, 0, 0, 7); ctx.stroke();
    // 被建筑挡住时透出半透明虚影
    if (playerOccluded()) {
      ctx.save();
      ctx.globalAlpha = 0.34;
      let anim2 = 'stand', idx2 = Math.floor(t * 4) % actorLen(G.body, 'stand');
      if (G.moveT > 0) { anim2 = 'walk'; idx2 = Math.floor((1 - G.moveT / stepDur()) * actorLen(G.body, 'walk')) % actorLen(G.body, 'walk'); }
      drawActor(G.body, G.vx, G.vy, G.dir, anim2, idx2, {});
      if (G.weapon) drawActor(G.weapon, G.vx, G.vy, G.dir, anim2, idx2, {});
      ctx.restore();
    }
  }

  // 飘字
  for (const f of G.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.3);
    ctx.font = 'bold ' + (f.big ? 19 : 13) + 'px "Microsoft YaHei"';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,.8)';
    ctx.fillText(f.text, f.x * CW + CW / 2 + 1, f.y * CH - 16 - f.t * 26 + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x * CW + CW / 2, f.y * CH - 16 - f.t * 26);
    ctx.globalAlpha = 1;
  }

  // 点击目标圈
  if (G.target && !G.target.dead) {
    const px = G.target.x * CW + CW / 2, py = G.target.y * CH + CH / 2;
    ctx.strokeStyle = 'rgba(255,90,60,.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px, py + 8, 18, 8, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();

  if (G.dungeon) {
    const pxp = (G.vx * CW + CW / 2 - G.camX) * zoom, pyp = (G.vy * CH + CH / 2 - G.camY) * zoom;
    const fg = ctx.createRadialGradient(pxp, pyp, 70 * zoom, pxp, pyp, Math.max(w, h) * .62);
    fg.addColorStop(0, 'rgba(26,10,40,0)');
    fg.addColorStop(.42, 'rgba(16,10,26,.42)');
    fg.addColorStop(1, 'rgba(4,2,10,.82)');
    ctx.fillStyle = fg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(96,26,140,.05)'; ctx.fillRect(0, 0, w, h);
  }

  if (G.zoneT > 0) {
    const a = Math.min(1, G.zoneT / 0.5) * Math.min(1, (2.6 - G.zoneT) / 0.3 + 0.2);
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 30px "Microsoft YaHei"';
    ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillText(G.zoneName, w / 2 + 2, h * 0.20 + 2);
    const zg = ctx.createLinearGradient(0, h * 0.17, 0, h * 0.23);
    zg.addColorStop(0, '#fff0c0'); zg.addColorStop(0.5, '#e0b050'); zg.addColorStop(1, '#9a6a20');
    ctx.fillStyle = zg; ctx.fillText(G.zoneName, w / 2, h * 0.20);
    ctx.strokeStyle = 'rgba(220,180,100,.6)'; ctx.lineWidth = 1;
    const tw = ctx.measureText(G.zoneName).width;
    ctx.beginPath(); ctx.moveTo(w / 2 - tw / 2 - 46, h * 0.20); ctx.lineTo(w / 2 - tw / 2 - 12, h * 0.20);
    ctx.moveTo(w / 2 + tw / 2 + 12, h * 0.20); ctx.lineTo(w / 2 + tw / 2 + 46, h * 0.20); ctx.stroke();
    ctx.restore();
  }
  if (G.dmgA > 0) {
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .28, w / 2, h / 2, Math.max(w, h) * .62);
    vg.addColorStop(0, 'rgba(150,10,10,0)'); vg.addColorStop(1, 'rgba(150,10,10,' + (G.dmgA * 0.85) + ')');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  }
  drawHud(w, h, t);
  drawNpcTags(w, h);
  drawMiniMap(w, h);
  if (G.dungeon) drawBossBar(w, h, t);
  if (G.flashA > 0) {
    ctx.fillStyle = 'rgba(240,240,255,' + (G.flashA * 0.6) + ')';
    ctx.fillRect(0, 0, w, h);
  }
  drawSkillBar(w, h, t);
  if (G.panel === 'status') drawStatusPanel(w, h);
  if (G.panel === 'skills') drawSkillPanel(w, h);
  if (G.panel === 'npc') drawNpcPanel(w, h);
  if (G.panel === 'shop') drawShopPanel(w, h);
  if (G.panel === 'map') drawBigMap(w, h);
  if (G.dead) drawDead(w, h);
}

function nameTag(name, x, y, color, mark) {
  ctx.font = 'bold 10.5px "Microsoft YaHei"';
  ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  const text = mark ? mark + name : name;
  const px = x * CW + CW / 2, py = y * CH + 3;
  ctx.fillStyle = 'rgba(0,0,0,.85)';
  ctx.fillText(text, px + 1, py + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, px, py + 1);
}
function hpBar(x, y, r) {
  const px = x * CW + 9, py = y * CH - 2, wd = CW - 18;
  ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(px, py, wd, 4);
  ctx.fillStyle = r > 0.5 ? '#5fd05f' : r > 0.22 ? '#e8c34a' : '#e04c42';
  ctx.fillRect(px, py, wd * Math.max(0, r), 4);
}

/* ===== HUD ===== */
const HUD = { x: 0, y: 0, sc: 1, rects: [], top: 0, mx: -1, my: -1, hover: null };
const HUD_SW = 800, HUD_SH = 251;
function hudHeight(h) { return Math.max(188, Math.min(300, h * 0.31)); }

/* ===== 引导地图 / NPC 可见性 ===== */
let miniBase = null, miniKey = '', miniRect = null, mapRects = [], mapPanelRect = null;
const NPC_ABBR = { '杂货商': '商', '药店老板': '药', '首饰商': '饰', '服装商': '衣', '传送员': '传', '马倌': '马', '仓库管理员': '仓', '村民': '村' };
const NPC_COL = { shop: '#ffd06a', teleport: '#7fc8ff', mount: '#7fe07f', talk: '#cfcfcf' };

function buildMiniBase() {
  const W = MAPW || 96, H = MAPH || 96, size = 360;
  const cv2 = document.createElement('canvas'); cv2.width = size; cv2.height = size;
  const g2 = cv2.getContext('2d');
  g2.fillStyle = '#0a0c09'; g2.fillRect(0, 0, size, size);
  const sx = size / W, sy = size / H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = cellAt(x, y); if (!c) continue;
    let col = '#4a3d2b';
    if (c[3] === 1) col = '#161a15';
    else if (c[2]) col = '#63492a';
    else if (c[0]) col = '#3b3123';
    g2.fillStyle = col;
    g2.fillRect(Math.round(x * sx), Math.round(y * sy), Math.max(1, Math.ceil(sx)), Math.max(1, Math.ceil(sy)));
  }
  miniBase = cv2; miniKey = MAPID;
}

function drawMiniMap(w, h) {
  if (MAPID !== '0' || G.dungeon) { miniRect = null; return; }
  if (!miniBase || miniKey !== MAPID) buildMiniBase();
  const size = 168, pad = 9, ix = 14, iy = 14;
  const x0 = ix + pad, y0 = iy + pad + 14, inw = size - pad * 2, inh = size - pad * 2 - 14;
  ctx.save();
  ctx.fillStyle = 'rgba(7,9,7,.88)'; ctx.fillRect(ix, iy, size, size);
  ctx.strokeStyle = 'rgba(190,152,88,.9)'; ctx.lineWidth = 2; ctx.strokeRect(ix + 1, iy + 1, size - 2, size - 2);
  ctx.strokeStyle = 'rgba(70,56,30,.9)'; ctx.lineWidth = 1; ctx.strokeRect(ix + 4, iy + 4, size - 8, size - 8);
  const VW = Math.min(40, MAPW || 96), VH = VW;
  let vcx = G.x, vcy = G.y;
  vcx = Math.max(VW / 2, Math.min((MAPW || 96) - VW / 2, vcx));
  vcy = Math.max(VH / 2, Math.min((MAPH || 96) - VH / 2, vcy));
  const bx = (vcx - VW / 2) * (360 / (MAPW || 96)), by = (vcy - VH / 2) * (360 / (MAPH || 96));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(miniBase, bx, by, VW * (360 / (MAPW || 96)), VH * (360 / (MAPH || 96)), x0, y0, inw, inh);
  ctx.imageSmoothingEnabled = true;
  ctx.strokeStyle = 'rgba(120,96,52,.55)'; ctx.strokeRect(x0, y0, inw, inh);
  const sx = inw / VW, sy = inh / VH;
  const lx = vcx - VW / 2, ly0 = vcy - VH / 2;
  // 刷怪区
  for (const z of SPAWN_ZONES) {
    if (z.cx < lx || z.cx > lx + VW || z.cy < ly0 || z.cy > ly0 + VH) continue;
    const zx = x0 + (z.cx - lx) * sx, zy = y0 + (z.cy - ly0) * sy;
    ctx.fillStyle = 'rgba(255,120,70,.9)';
    ctx.beginPath(); ctx.arc(zx, zy, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,90,.5)'; ctx.beginPath(); ctx.arc(zx, zy, 5.5, 0, 7); ctx.stroke();
  }
  // NPC
  for (const n of G.npcs) {
    if (n.x < lx - 1 || n.x > lx + VW + 1 || n.y < ly0 - 1 || n.y > ly0 + VH + 1) continue;
    const nx = x0 + (n.x - lx) * sx, ny = y0 + (n.y - ly0) * sy;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(nx + 1, ny + 1, 4.1, 0, 7); ctx.fill();
    ctx.fillStyle = NPC_COL[n.kind] || '#e8e2c8';
    ctx.beginPath(); ctx.arc(nx, ny, 3.6, 0, 7); ctx.fill();
  }
  // 玩家
  const px = x0 + (G.x - lx) * sx, py = y0 + (G.y - ly0) * sy;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 3.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(px, py, 1.8, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(px, py, 6.5, 0, 7); ctx.stroke();
  // 标题与提示
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = 'bold 11px "Microsoft YaHei"';
  ctx.fillStyle = '#f0d79a';
  ctx.fillText(G.zoneName || '比奇城', ix + pad, iy + 5);
  ctx.restore();
  miniRect = { x: ix, y: iy, w: size, h: size };
}

function npcOccluded(n) {
  if (MAPID !== '0' || G.dungeon) return false;
  const hx = n.x * CW + CW / 2, hy = n.y * CH + CH / 2 - 26, my2 = hy + 26;
  const py = Math.floor(n.y), px = Math.floor(n.x);
  for (let y = py; y <= py + 4; y++) {
    for (let x = px - 2; x <= px + 2; x++) {
      const c = cellAt(x, y);
      if (!c || !c[2]) continue;
      const f = PACK.frames[c[2] - 1];
      if (!f) continue;
      const bx = x * CW + f[5], by = y * CH + f[6];
      if ((hx >= bx && hx <= bx + f[3] && hy >= by && hy <= by + f[4]) ||
          (hx >= bx && hx <= bx + f[3] && my2 >= by && my2 <= by + f[4])) return true;
    }
  }
  return false;
}

function drawNpcTags(w, h) {
  if (MAPID !== '0' || G.dungeon || scene !== 'game') return;
  const top = HUD.top || (h - hudHeight(h));
  for (const n of G.npcs) {
    const oc = npcOccluded(n);
    if (!oc) continue;
    const sx = (n.x * CW + CW / 2 - G.camX) * zoom;
    const sy = (n.y * CH + CH / 2 - G.camY) * zoom;
    if (sx < -80 || sx > w + 80 || sy < -40 || sy > top + 40) continue;
    // 屋顶下的半透明虚影
    ctx.save();
    ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
    ctx.scale(zoom, zoom);
    ctx.translate(-(G.camX | 0), -(G.camY | 0));
    ctx.globalAlpha = 0.42;
    drawActor(n.actor, n.x, n.y, 1, 'stand', 0, {});
    ctx.restore();
    // 顶层名牌
    ctx.save();
    ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 11px "Microsoft YaHei"';
    const tw = ctx.measureText(n.name).width;
    const ty = sy - 46 * Math.min(1.6, zoom);
    ctx.fillStyle = 'rgba(0,0,0,.84)'; ctx.fillRect(sx - tw / 2 - 5, ty - 9, tw + 10, 18);
    ctx.strokeStyle = 'rgba(200,160,90,.9)'; ctx.lineWidth = 1; ctx.strokeRect(sx - tw / 2 - 5, ty - 9, tw + 10, 18);
    ctx.fillStyle = '#ffe7ae'; ctx.fillText(n.name, sx, ty);
    ctx.fillStyle = '#ffcf6a';
    ctx.beginPath(); ctx.moveTo(sx, ty + 9); ctx.lineTo(sx - 4, ty + 3); ctx.lineTo(sx + 4, ty + 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function npcDesc(n) {
  if (n.kind === 'teleport') return '传送员：西荒原 / 兽人古墓';
  if (n.kind === 'mount') return G.mount.owned ? '马倌：灵鹿已入手，按 H 骑乘赶路' : '马倌：灵鹿 300 金，骑上脚程快一倍';
  if (n.kind === 'shop') {
    const m = { general: '杂货商：刀剑、药水、回城卷', potions: '药店老板：金创药 / 魔法药 / 太阳水', jewelry: '首饰商：项链 / 戒指（可进店）', armour: '服装商：战甲 / 头盔 / 靴子（可进店）' };
    return m[n.shopList] || '商店：买卖装备药水';
  }
  return n.name === '仓库管理员' ? '仓库管理员：存放你的家当' : '村民：打听荒原怪物与练级路线';
}

function npcWhere(n) {
  if (MAPID !== '0' || G.dungeon) return '城里';
  const dx = n.x - G.x, dy = n.y - G.y;
  const ns = dy < -1 ? '北' : dy > 1 ? '南' : '';
  const ew = dx < -1 ? '西' : dx > 1 ? '东' : '';
  return (ns + ew || '身边') + ' · ' + Math.round(Math.hypot(dx, dy)) + ' 格';
}

function goNpc(n) {
  G.panel = null;
  if (MAPID !== '0' || G.dungeon) { log('先按 T 回到比奇城，再去找' + n.name + '。'); return; }
  if (Math.hypot(n.x - G.x, n.y - G.y) <= 2.2) { openNpcDlg(n); return; }
  interact(n);
  log('带你去找' + n.name + '，跟着脚边的路线走。');
}

function drawBigMap(w, h) {
  const bh = hudHeight(h);
  const pw = Math.min(900, w - 80), ph = Math.min(604, Math.max(470, h - bh - 40));
  const x = (w - pw) / 2, y = Math.max(16, (h - bh - ph) / 2);
  mapPanelRect = { x, y, w: pw, h: ph }; mapRects = [];
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(10,12,9,.96)'; ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = 'rgba(190,152,88,.92)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
  ctx.strokeStyle = 'rgba(70,56,30,.9)'; ctx.lineWidth = 1; ctx.strokeRect(x + 6, y + 6, pw - 12, ph - 12);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = 'bold 19px "Microsoft YaHei"'; ctx.fillStyle = '#f3dda2';
  ctx.fillText('比奇省 · 地图导览', x + 24, y + 20);
  ctx.font = '11px "Microsoft YaHei"'; ctx.fillStyle = 'rgba(210,196,160,.7)';
  ctx.fillText('点条目自动寻路 · M / Esc 关闭 · 头顶虚影 = 被屋顶挡住的 NPC', x + 24, y + 44);

  // 地图区
  const msz = Math.min(310, ph - 108), mx = x + 24, my = y + 66;
  ctx.fillStyle = '#070906'; ctx.fillRect(mx, my, msz, msz);
  if (!miniBase || miniKey !== MAPID) buildMiniBase();
  ctx.drawImage(miniBase, mx, my, msz, msz);
  ctx.strokeStyle = 'rgba(150,120,66,.8)'; ctx.strokeRect(mx, my, msz, msz);
  const sx = msz / (MAPW || 96), sy = msz / (MAPH || 96);
  // 刷怪区
  for (const z of SPAWN_ZONES) {
    const zx = mx + z.cx * sx, zy = my + z.cy * sy;
    ctx.fillStyle = 'rgba(255,120,70,.9)'; ctx.beginPath(); ctx.arc(zx, zy, 4, 0, 7); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.font = '10px "Microsoft YaHei"';
    ctx.fillStyle = '#ffb08a'; ctx.fillText(z.name, zx, zy + 5);
  }
  // NPC 编号点
  G.npcs.forEach((n, i) => {
    const nx = mx + n.x * sx, ny = my + n.y * sy;
    const col = NPC_COL[n.kind] || '#e8e2c8';
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(nx, ny, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#10120d'; ctx.font = 'bold 10px "Microsoft YaHei"';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), nx, ny + 0.5);
  });
  // 玩家
  const px = mx + G.x * sx, py = my + G.y * sy;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 7); ctx.fill();

  // 列表
  const lx = mx + msz + 28, ly = my, lw = pw - (msz + 76);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  G.npcs.forEach((n, i) => {
    const ry = ly + i * 44, rh = 40;
    const on = HUD.mx >= lx && HUD.mx <= lx + lw && HUD.my >= ry && HUD.my <= ry + rh;
    ctx.fillStyle = on ? 'rgba(255,208,106,.13)' : (i % 2 ? 'rgba(255,255,255,.028)' : 'rgba(0,0,0,.18)');
    ctx.fillRect(lx, ry, lw, rh);
    ctx.strokeStyle = on ? 'rgba(255,208,106,.55)' : 'rgba(120,100,60,.28)';
    ctx.lineWidth = 1; ctx.strokeRect(lx + 0.5, ry + 0.5, lw - 1, rh - 1);
    const col = NPC_COL[n.kind] || '#e8e2c8';
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(lx + 18, ry + 20, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#10120d'; ctx.font = 'bold 11px "Microsoft YaHei"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), lx + 18, ry + 20);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = 'bold 14px "Microsoft YaHei"'; ctx.fillStyle = '#f2e2b4';
    ctx.fillText(n.name, lx + 36, ry + 4);
    ctx.font = '10.5px "Microsoft YaHei"'; ctx.fillStyle = 'rgba(205,192,160,.82)';
    ctx.fillText(npcDesc(n), lx + 36, ry + 22);
    ctx.textAlign = 'right'; ctx.font = '10.5px "Microsoft YaHei"'; ctx.fillStyle = 'rgba(255,208,106,.8)';
    ctx.fillText(npcWhere(n), lx + lw - 10, ry + 7);
    mapRects.push({ x: lx, y: ry, w: lw, h: rh, fn: () => goNpc(n) });
  });
  // 关闭
  const bx = x + pw - 92, by = y + 16;
  ctx.fillStyle = HUD.mx >= bx && HUD.mx <= bx + 72 && HUD.my >= by && HUD.my <= by + 26 ? 'rgba(255,208,106,.22)' : 'rgba(0,0,0,.35)';
  ctx.fillRect(bx, by, 72, 26);
  ctx.strokeStyle = 'rgba(190,152,88,.8)'; ctx.strokeRect(bx + 0.5, by + 0.5, 71, 25);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 12px "Microsoft YaHei"'; ctx.fillStyle = '#f0d79a';
  ctx.fillText('关闭 (M)', bx + 36, by + 13);
  mapRects.push({ x: bx, y: by, w: 72, h: 26, fn: () => { G.panel = null; } });
  ctx.restore();
}


function drawHud(w, h, t) {
  HUD.rects = [];
  const bh = hudHeight(h);
  const sc = bh / HUD_SH;
  const y = h - bh;
  HUD.y = y; HUD.sc = sc; HUD.top = y;
  const lw = 206 * sc, rw = 204 * sc;

  // —— 左右两块原版面板（等比，不拉伸） ——
  ctx.drawImage(IMG.hud, 0, 0, 206, HUD_SH, 0, y, lw, bh);
  ctx.drawImage(IMG.hud, 596, 0, 204, HUD_SH, w - rw, y, rw, bh);

  // —— 中间：原版聊天框（横向九宫格拉伸，保持边框原貌） ——
  const mw = w - lw - rw;
  ctx.drawImage(IMG.hud, 206, 0, 388, HUD_SH, lw, y, mw, bh);
  const ix0 = lw + 3 / 388 * mw, ix1 = lw + 385 / 388 * mw;
  const iy0 = y + 117 * sc, iy1 = y + 241 * sc;
  const cw = ix1 - ix0, chh = iy1 - iy0;
  const grad = ctx.createLinearGradient(0, iy0, 0, iy1);
  grad.addColorStop(0, 'rgba(12,10,8,.96)');
  grad.addColorStop(.5, 'rgba(7,7,6,.97)');
  grad.addColorStop(1, 'rgba(4,4,4,.98)');
  ctx.fillStyle = grad; ctx.fillRect(ix0, iy0, cw, chh);
  const inner = ctx.createLinearGradient(0, iy0, 0, iy0 + 14);
  inner.addColorStop(0, 'rgba(0,0,0,.55)'); inner.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = inner; ctx.fillRect(ix0, iy0, cw, 14);

  // 标题行
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = 'bold ' + Math.round(11.5 * sc) + 'px "Microsoft YaHei"';
  ctx.fillStyle = '#f0d79a';
  const hudName = MAPID !== '0' ? ((PACK.maps[MAPID] || {}).name || '比奇城')
    : (G.dungeon ? (G.dungeon === 'woma' ? '沃玛寺庙' : '兽人古墓') : (G.zoneName || '比奇城'));
  ctx.fillText(hudName.length <= 3 ? hudName.split('').join(' ') : hudName, ix0 + 9 * sc, iy0 + 6 * sc);
  ctx.font = Math.round(10.5 * sc) + 'px "Microsoft YaHei"';
  ctx.fillStyle = 'rgba(190,200,186,.7)';
  ctx.fillText('· ' + G.clsName, ix0 + 68 * sc, iy0 + 7 * sc);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe27a';
  ctx.fillText('金币 ' + G.gold, ix1 - 9 * sc, iy0 + 7 * sc);
  ctx.fillStyle = 'rgba(176,224,176,.85)';
  ctx.fillText('任务 ' + Math.min(G.kills, G.questGoal) + '/' + G.questGoal, ix1 - 84 * sc, iy0 + 7 * sc);
  const lg2 = ctx.createLinearGradient(ix0 + 9 * sc, 0, ix1 - 9 * sc, 0);
  lg2.addColorStop(0, 'rgba(150,120,66,0)'); lg2.addColorStop(.35, 'rgba(150,120,66,.5)');
  lg2.addColorStop(.65, 'rgba(150,120,66,.5)'); lg2.addColorStop(1, 'rgba(150,120,66,0)');
  ctx.fillStyle = lg2; ctx.fillRect(ix0 + 9 * sc, iy0 + 24 * sc, cw - 18 * sc, 1);

  // 日志
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const lines = G.log.slice(-5);
  const lh = Math.max(13, 16 * sc);
  ctx.font = Math.max(11, Math.round(12 * sc)) + 'px "Microsoft YaHei"';
  lines.forEach((tx, i) => {
    const last = i === lines.length - 1;
    ctx.fillStyle = last ? '#ffe7a6' : 'rgba(206,214,198,.86)';
    ctx.fillText(tx, ix0 + 9 * sc, iy0 + 30 * sc + i * lh);
  });

  // 底部：药水与快捷键
  ctx.font = Math.round(10 * sc) + 'px "Microsoft YaHei"';
  ctx.fillStyle = 'rgba(150,176,148,.8)';
  ctx.fillText('[1] 金创药 ×' + G.potions.hp + '  [2] 魔法药 ×' + G.potions.mp + '  [5] 太阳水 ×' + G.potions.sun, ix0 + 9 * sc, iy1 - 15 * sc);
  ctx.textAlign = 'right';
  ctx.fillText('B 背包 C 状态 S 技能 H 坐骑 M 地图 R 秘境 T 回城', ix1 - 9 * sc, iy1 - 15 * sc);

  // —— 生命球（左侧金属圆环内） ——
  const orx = 100 * sc, ory = y + 137 * sc, orr = 56 * sc;
  orb(orx, ory, orr, G.hp / G.hpMax, '#3d0706', '#9c1109', '#ff8a5c');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold ' + Math.round(17 * sc) + 'px "Microsoft YaHei"';
  const hpTxt = Math.ceil(G.hp) + '/' + G.hpMax;
  ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillText(hpTxt, orx + 1, ory + 2);
  ctx.fillStyle = '#ffe6c2'; ctx.fillText(hpTxt, orx, ory);
  ctx.font = Math.round(10.5 * sc) + 'px "Microsoft YaHei"';
  ctx.fillStyle = 'rgba(240,220,190,.8)'; ctx.fillText('生命', orx, ory + 19 * sc);

  // —— 魔法槽（右侧半月镜内） ——
  const mx = w - rw + (757 - 596) * sc, my = y + 112 * sc, mr = 23 * sc;
  mpLens(mx, my, mr, G.mp / G.mpMax);
  ctx.font = 'bold ' + Math.round(10.5 * sc) + 'px "Microsoft YaHei"';
  ctx.fillStyle = 'rgba(0,0,0,.8)'; ctx.fillText(Math.ceil(G.mp), mx + 1, my + 1);
  ctx.fillStyle = '#dcefff'; ctx.fillText(Math.ceil(G.mp), mx, my);

  // —— 右侧三条原版凹槽：等级 / 经验 / 任务 ——
  const bx0 = w - rw + (656 - 596) * sc, bwd = 86 * sc, bhh = Math.max(7, 11 * sc);
  gauge(bx0, y + 145 * sc, bwd, bhh, Math.min(1, G.lv / 30));
  gauge(bx0, y + 177 * sc, bwd, bhh, Math.min(1, G.exp / expNeed(G.lv)));
  gauge(bx0, y + 209 * sc, bwd, bhh, Math.min(1, G.kills / G.questGoal));
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.font = 'bold ' + Math.round(9.5 * sc) + 'px "Microsoft YaHei"';
  ctx.fillStyle = '#3a2a10';
  ctx.fillText('Lv ' + G.lv, bx0 + bwd - 6 * sc, y + 151.5 * sc);
  ctx.fillStyle = '#ffe9b4';
  ctx.fillText('Lv ' + G.lv, bx0 + bwd - 7 * sc, y + 151 * sc);
  ctx.fillStyle = '#33260e';
  ctx.fillText(Math.round(G.exp / expNeed(G.lv) * 100) + '%', bx0 + bwd - 6 * sc, y + 183.5 * sc);
  ctx.fillStyle = 'rgba(226,232,214,.95)';
  ctx.fillText(Math.round(G.exp / expNeed(G.lv) * 100) + '%', bx0 + bwd - 7 * sc, y + 183 * sc);

  // —— 顶部四枚原版金钮 ——
  const icons = [
    [655, 72, '状态', () => { G.panel = G.panel === 'status' ? null : 'status'; }],
    [695, 52, '背包', () => { openInventory(); }],
    [737, 30, '技能', () => { G.panel = G.panel === 'skills' ? null : 'skills'; }],
    [780, 10, '音量', () => { MUTE = !MUTE; log(MUTE ? '音效已静音。' : '音效已开启。'); }],
  ];
  HUD.hover = null;
  icons.forEach((it, i) => {
    const ix = w - rw + (it[0] - 596) * sc, iy = y + it[1] * sc, ir = 21 * sc;
    const rect = { x: ix - ir, y: iy - ir, w: ir * 2, h: ir * 2, fn: it[3] };
    HUD.rects.push(rect);
    const hov = inside(rect, { x: HUD.mx, y: HUD.my });
    if (hov) HUD.hover = it[2];
    if (hov) {
      ctx.strokeStyle = 'rgba(255,224,150,.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ix, iy, ir - 1, 0, 7); ctx.stroke();
    }
  });
  if (HUD.hover) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 12px "Microsoft YaHei"';
    const tx = HUD.mx, ty = HUD.my - 34;
    const tw = ctx.measureText(HUD.hover).width + 14;
    ctx.fillStyle = 'rgba(8,8,6,.92)'; ctx.fillRect(tx - tw / 2, ty - 11, tw, 22);
    ctx.strokeStyle = 'rgba(176,146,84,.9)'; ctx.lineWidth = 1;
    ctx.strokeRect(tx - tw / 2 + .5, ty - 10.5, tw - 1, 21);
    ctx.fillStyle = '#ffe6a8'; ctx.fillText(HUD.hover, tx, ty);
  }
}

function gauge(x, y, w2, h2, ratio) {
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x, y, w2, h2);
  const g = ctx.createLinearGradient(0, y, 0, y + h2);
  g.addColorStop(0, '#fff0bf'); g.addColorStop(.45, '#dcae55'); g.addColorStop(1, '#8a6520');
  ctx.fillStyle = g; ctx.fillRect(x, y, w2 * Math.max(0, Math.min(1, ratio)), h2);
  ctx.strokeStyle = 'rgba(190,162,104,.28)'; ctx.lineWidth = 1;
  ctx.strokeRect(x + .5, y + .5, w2 - 1, h2 - 1);
}

function mpLens(cx, cy, r, ratio) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  ctx.fillStyle = 'rgba(3,6,12,.9)'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const hgt = Math.max(0, Math.min(1, ratio)) * 2 * r;
  const top = cy + r - hgt;
  const g = ctx.createLinearGradient(0, top, 0, cy + r);
  g.addColorStop(0, '#9fe4ff'); g.addColorStop(.4, '#2b83e0'); g.addColorStop(1, '#0a2c72');
  ctx.fillStyle = g; ctx.fillRect(cx - r, top, r * 2, hgt);
  if (ratio > 0.02) { ctx.fillStyle = 'rgba(220,245,255,.55)'; ctx.fillRect(cx - r, top, r * 2, Math.max(1, r * .08)); }
  ctx.fillStyle = 'rgba(255,255,255,.2)';
  ctx.beginPath(); ctx.ellipse(cx - r * .34, cy - r * .38, r * .4, r * .24, -.5, 0, 7); ctx.fill();
  const rim = ctx.createRadialGradient(cx, cy, r * .7, cx, cy, r);
  rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(0,0,0,.7)');
  ctx.fillStyle = rim; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(214,180,112,.85)'; ctx.lineWidth = Math.max(1, r * .06);
  ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, 7); ctx.stroke();
}

function orb(cx, cy, r, ratio, c0, c1, c2) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  const bg = ctx.createRadialGradient(cx - r * .2, cy - r * .25, r * .05, cx, cy, r);
  bg.addColorStop(0, 'rgba(24,17,14,.9)'); bg.addColorStop(1, 'rgba(2,2,2,.98)');
  ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const hgt = Math.max(0, Math.min(1, ratio)) * 2 * r;
  const top = cy + r - hgt;
  const lg = ctx.createLinearGradient(0, top, 0, cy + r);
  lg.addColorStop(0, c2); lg.addColorStop(.4, c1); lg.addColorStop(1, c0);
  ctx.fillStyle = lg; ctx.fillRect(cx - r, top, r * 2, hgt);
  if (ratio > 0.02) {
    ctx.fillStyle = 'rgba(255,196,164,.55)';
    ctx.fillRect(cx - r, top, r * 2, Math.max(1, r * .05));
  }
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath(); ctx.ellipse(cx - r * .36, cy - r * .42, r * .44, r * .26, -.55, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  ctx.beginPath(); ctx.ellipse(cx + r * .32, cy + r * .28, r * .3, r * .18, -.5, 0, 7); ctx.fill();
  const rim = ctx.createRadialGradient(cx, cy, r * .7, cx, cy, r);
  rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(0,0,0,.7)');
  ctx.fillStyle = rim; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

function drawBossBar(w, h, t) {
  const b = G.boss;
  if (G.bossIntro > 0) {
    const a = Math.min(1, G.bossIntro / .5);
    ctx.save(); ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.font = 'bold ' + Math.round(30 + 6 * Math.sin(t * 3)) + 'px "Microsoft YaHei"';
    const tt = G.dungeon === 'woma' ? '沃 玛 寺 庙' : '兽 人 古 墓';
    const st = G.dungeon === 'woma' ? '击败沃玛教主 · 夺取祖玛装备' : '击败骷髅精灵 · 夺取沃玛装备';
    ctx.fillStyle = 'rgba(0,0,0,.8)'; ctx.fillText(tt, w / 2 + 2, h * .26 + 2);
    const g = ctx.createLinearGradient(0, h * .22, 0, h * .3);
    g.addColorStop(0, '#ffe8a8'); g.addColorStop(.5, '#d8a03c'); g.addColorStop(1, '#8a5a18');
    ctx.fillStyle = g; ctx.fillText(tt, w / 2, h * .26);
    ctx.font = 'bold 14px "Microsoft YaHei"'; ctx.fillStyle = 'rgba(240,210,150,.9)';
    ctx.fillText(st, w / 2, h * .26 + 34);
    ctx.restore();
  }
  if (!b || b.dead) return;
  const bw = Math.min(460, w * .42), bh = 16;
  const x = w / 2 - bw / 2, y = 22;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 13px "Microsoft YaHei"';
  ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillText(b.name, w / 2 + 1, y - 4);
  ctx.fillStyle = '#ffb2b2'; ctx.fillText(b.name, w / 2, y - 5);
  ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(x - 2, y - 2, bw + 4, bh + 4);
  ctx.strokeStyle = 'rgba(196,150,72,.9)'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 2, y - 2, bw + 4, bh + 4);
  const hp = Math.max(0, b.hp / b.hpMax);
  const g2 = ctx.createLinearGradient(0, y, 0, y + bh);
  g2.addColorStop(0, '#ff6a5a'); g2.addColorStop(.5, '#c01c14'); g2.addColorStop(1, '#6a0806');
  ctx.fillStyle = 'rgba(40,6,6,.9)'; ctx.fillRect(x, y, bw, bh);
  ctx.fillStyle = g2; ctx.fillRect(x, y, bw * hp, bh);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x, y, bw * hp, 3);
  ctx.font = '11px "Microsoft YaHei"'; ctx.fillStyle = '#ffe6c0';
  ctx.fillText(Math.max(0, Math.ceil(b.hp)) + ' / ' + b.hpMax, w / 2, y + bh + 14);
  ctx.textBaseline = 'alphabetic';
}

/* ===== 技能栏 ===== */
let skillRects = [];
function drawSkillBar(w, h, t) {
  const sm = Math.max(0.82, Math.min(1.18, h / 820));
  const bw = 68 * sm, gap = 10 * sm;
  const list = G.skills.map((sk, i) => ({ sk, i }));
  const n = list.length + 1;
  const total = n * bw + (n - 1) * gap;
  const x0 = w / 2 - total / 2;
  const y0 = h - hudHeight(h) - bw - 18 * sm;
  skillRects = [];
  const mx = HUD.mx, my = HUD.my;

  const plate = (x, on, hover) => {
    const bg = ctx.createLinearGradient(0, y0, 0, y0 + bw);
    if (on) { bg.addColorStop(0, 'rgba(92,68,26,.96)'); bg.addColorStop(.5, 'rgba(48,36,14,.96)'); bg.addColorStop(1, 'rgba(18,13,6,.97)'); }
    else { bg.addColorStop(0, 'rgba(26,28,24,.93)'); bg.addColorStop(1, 'rgba(8,9,7,.95)'); }
    ctx.fillStyle = bg; ctx.fillRect(x, y0, bw, bw);
    // 内斜面高光 / 暗边
    ctx.fillStyle = on ? 'rgba(255,246,214,.16)' : 'rgba(255,255,255,.07)';
    ctx.fillRect(x + 4, y0 + 4, bw - 8, 1.6);
    ctx.fillRect(x + 4, y0 + 4, 1.6, bw - 8);
    ctx.fillStyle = 'rgba(0,0,0,.38)';
    ctx.fillRect(x + 4, y0 + bw - 5.6, bw - 8, 1.6);
    ctx.fillRect(x + bw - 5.6, y0 + 4, 1.6, bw - 8);
    // 内描边 + 外框
    ctx.strokeStyle = on ? 'rgba(255,226,158,.95)' : (hover ? 'rgba(210,192,140,.85)' : 'rgba(116,104,72,.66)');
    ctx.lineWidth = on ? 2 : 1.2;
    ctx.strokeRect(x + 1, y0 + 1, bw - 2, bw - 2);
    ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 3.5, y0 + 3.5, bw - 7, bw - 7);
    // 四角金饰
    ctx.strokeStyle = on ? 'rgba(255,236,180,.9)' : 'rgba(150,132,88,.55)';
    ctx.lineWidth = 1.6;
    const c = 9 * sm;
    [[x + 3, y0 + 3, 1, 1], [x + bw - 3, y0 + 3, -1, 1], [x + 3, y0 + bw - 3, 1, -1], [x + bw - 3, y0 + bw - 3, -1, -1]].forEach(q => {
      ctx.beginPath(); ctx.moveTo(q[0] + q[2] * c, q[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(q[0], q[1] + q[3] * c); ctx.stroke();
    });
    if (hover) { ctx.fillStyle = 'rgba(255,235,170,.08)'; ctx.fillRect(x + 4, y0 + 4, bw - 8, bw - 8); }
  };

  list.forEach((it, idx) => {
    const x = x0 + idx * (bw + gap);
    const sk = it.sk;
    const cd = G.scd[it.i], lv = G.skLv ? (G.skLv[it.i] || 1) : 1;
    const ready = cd <= 0 && G.mp >= sk.mp;
    const hov = mx >= x && mx <= x + bw && my >= y0 && my <= y0 + bw;
    plate(x, ready, hov);

    // 字形光晕
    if (ready) {
      const cx = x + bw / 2, cy = y0 + bw * 0.40, rr = bw * 0.34;
      const gl = ctx.createRadialGradient(cx, cy, 1, cx, cy, rr);
      gl.addColorStop(0, 'rgba(255,208,120,.40)'); gl.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.fill();
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.round(27 * sm) + 'px "Microsoft YaHei"';
    ctx.fillStyle = ready ? '#ffe9b4' : 'rgba(152,150,128,.55)';
    ctx.fillText(sk.glyph, x + bw / 2, y0 + bw * 0.40);
    const SHORT = { '刺': '刺杀', '烈': '烈火', '火': '火球', '雷': '雷电', '符': '火符', '愈': '治愈' };
    const lbl = SHORT[sk.glyph] || sk.name;
    ctx.font = Math.round(11.5 * sm) + 'px "Microsoft YaHei"';
    ctx.fillStyle = (sk.mp > 0 && G.mp < sk.mp) ? 'rgba(190,140,130,.85)' : 'rgba(222,220,196,.9)';
    ctx.fillText(lbl, x + bw / 2, y0 + bw - 10 * sm);

    // 快捷键角标
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,222,150,.9)';
    ctx.font = 'bold ' + Math.round(11 * sm) + 'px "Microsoft YaHei"';
    ctx.fillText(String(idx + 3), x + 5 * sm, y0 + 10 * sm);
    // 技能等级
    if (lv > 1) {
      ctx.textAlign = 'right'; ctx.fillStyle = '#9fe0a0';
      ctx.font = 'bold ' + Math.round(9.5 * sm) + 'px "Microsoft YaHei"';
      ctx.fillText('Lv' + lv, x + bw - 5 * sm, y0 + 10 * sm);
    }
    // 冷却：径向遮罩 + 金弧 + 秒数
    if (cd > 0) {
      const cx = x + bw / 2, cy = y0 + bw / 2, rr = bw * 0.40;
      const frac = Math.min(1, cd / skCd(it.i));
      const a0 = -Math.PI / 2;
      const a1 = a0 + frac * Math.PI * 2;
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.clip();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, rr + 2, a0, a1); ctx.closePath();
      ctx.fillStyle = 'rgba(4,5,4,.80)'; ctx.fill();
      ctx.restore();
      // 扫掠金弧
      ctx.strokeStyle = 'rgba(255,206,120,.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a1); ctx.stroke();
      // 剩余秒数
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.font = 'bold ' + Math.round(15 * sm) + 'px "Microsoft YaHei"';
      ctx.fillText(cd.toFixed(1), cx + 1, cy + 1);
      ctx.fillStyle = '#ffe3ad';
      ctx.fillText(cd.toFixed(1), cx, cy);
      // 底部进度条
      const pw2 = bw - 12;
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x + 6, y0 + bw - 5.5 * sm, pw2, 2.6 * sm);
      ctx.fillStyle = 'rgba(255,198,110,.9)'; ctx.fillRect(x + 6, y0 + bw - 5.5 * sm, pw2 * (1 - frac), 2.6 * sm);
    }
    if (hov) {
      ctx.fillStyle = 'rgba(6,8,6,.92)';
      const tw = 150 * sm, th = 26 * sm, tx = x + bw / 2 - tw / 2, ty = y0 - th - 6 * sm;
      ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = 'rgba(180,155,90,.7)'; ctx.lineWidth = 1; ctx.strokeRect(tx + .5, ty + .5, tw - 1, th - 1);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffe6ae';
      ctx.font = Math.round(11 * sm) + 'px "Microsoft YaHei"';
      const info = sk.mp > 0 ? 'Lv' + lv + ' · 蓝 ' + sk.mp + ' · cd ' + skCd(it.i).toFixed(1) + 's' : 'Lv' + lv + ' · 无消耗';
      ctx.fillText(info, x + bw / 2, ty + th / 2);
    }
    skillRects.push({ x, y: y0, w: bw, h: bw, fn: () => castSkill(it.i) });
  });

  // 回城卷
  const x = x0 + list.length * (bw + gap);
  const ready2 = G.townCd <= 0;
  const hov2 = mx >= x && mx <= x + bw && my >= y0 && my <= y0 + bw;
  plate(x, ready2, hov2);
  if (ready2) {
    const cx = x + bw / 2, cy = y0 + bw * 0.40, rr = bw * 0.34;
    const gl = ctx.createRadialGradient(cx, cy, 1, cx, cy, rr);
    gl.addColorStop(0, 'rgba(140,200,255,.35)'); gl.addColorStop(1, 'rgba(60,120,255,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.fill();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold ' + Math.round(27 * sm) + 'px "Microsoft YaHei"';
  ctx.fillStyle = ready2 ? '#d7ecff' : 'rgba(152,150,128,.55)';
  ctx.fillText('城', x + bw / 2, y0 + bw * 0.40);
  ctx.font = Math.round(11.5 * sm) + 'px "Microsoft YaHei"';
  ctx.fillStyle = 'rgba(212,210,186,.9)';
  ctx.fillText('回城', x + bw / 2, y0 + bw - 10 * sm);
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,222,150,.9)';
  ctx.font = 'bold ' + Math.round(11 * sm) + 'px "Microsoft YaHei"';
  ctx.fillText('T', x + 5 * sm, y0 + 10 * sm);
  if (!ready2) {
    const cx = x + bw / 2, cy = y0 + bw / 2, rr = bw * 0.40;
    const frac = Math.min(1, G.townCd / 20);
    const a0 = -Math.PI / 2, a1 = a0 + frac * Math.PI * 2;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.clip();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, rr + 2, a0, a1); ctx.closePath();
    ctx.fillStyle = 'rgba(4,5,4,.80)'; ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(150,205,255,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a1); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#dceeff';
    ctx.font = 'bold ' + Math.round(15 * sm) + 'px "Microsoft YaHei"';
    ctx.fillText(Math.ceil(G.townCd), cx, cy);
  }
  skillRects.push({ x, y: y0, w: bw, h: bw, fn: returnTown });

  // 面板提示
  ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
  ctx.font = Math.round(10.5 * sm) + 'px "Microsoft YaHei"';
  ctx.fillStyle = 'rgba(190,180,140,.55)';
  ctx.fillText('S 技能加点 · ' + (G.sp > 0 ? '可用点数 ' + G.sp : '无加点'), x0 + total - 4, y0 - 4);
}

/* ===== NPC 对话 ===== */
let npcDlgRect = null, npcDlgRects = [];
const TELEPORTS = [
  { name: '西荒原', desc: '鹿、鸡、稻草人', fn: () => { enterMap('0', 15, 8); saveGame(true); } },
  { name: '兽人古墓', desc: '骷髅精灵 · 先完成郊外任务', fn: () => enterDungeon('tomb') },
];
function drawNpcPanel(w, h) {
  const n = G.npcDlg; if (!n) return;
  const btns = [];
  if (n.kind === 'shop') {
    btns.push({ label: '打开商店', fn: () => { G.panel = 'shop'; G.shopList = n.shopList; G.shopTitle = n.name; } });
    if (n.interior) btns.push({ label: '进入店铺', fn: () => { const m = PACK.maps[n.interior]; enterMap(n.interior, m.start[0], m.start[1]); log('你走进了' + m.name + '。'); } });
  } else if (n.kind === 'teleport') {
    for (const t of TELEPORTS.filter(t => t.name !== '兽人古墓' || G.questDone)) btns.push({ label: t.name, sub: t.desc, fn: () => { G.panel = null; G.npcDlg = null; t.fn(); } });
  } else if (n.kind === 'mount') {
    if (!G.mount.owned) btns.push({ label: '购买灵鹿坐骑 · 300 金', fn: () => { if (G.gold < 300) { log('金币不足，灵鹿要 300 金。'); return; } G.gold -= 300; G.mount.owned = true; sfx('coin'); log('买下了灵鹿！按 H 骑乘，脚程快近一倍。'); } });
    else btns.push({ label: G.mount.active ? '下鹿休息' : '骑上灵鹿（H）', fn: () => { G.mount.active = !G.mount.active; log(G.mount.active ? '你骑上灵鹿。' : '你下了鹿。'); } });
  }
  btns.push({ label: '告辞', fn: () => { G.panel = null; G.npcDlg = null; } });

  const pw = 340, ph = 96 + btns.length * 44 + 18;
  const x = w / 2 - pw / 2, y = Math.max(20, (h - hudHeight(h)) / 2 - ph / 2);
  npcDlgRect = { x, y, w: pw, h: ph };
  npcDlgRects = [];
  ctx.fillStyle = 'rgba(9,12,10,.95)'; ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = 'rgba(182,148,86,.85)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
  ctx.strokeStyle = 'rgba(72,58,32,.9)'; ctx.lineWidth = 1; ctx.strokeRect(x + 5.5, y + 5.5, pw - 11, ph - 11);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = 'bold 15px "Microsoft YaHei"'; ctx.fillStyle = '#f2dc9e';
  ctx.fillText(n.name, x + 22, y + 18);
  ctx.font = '12px "Microsoft YaHei"'; ctx.fillStyle = '#b9c4ad';
  ctx.fillText('「' + (n.line || '') + '」', x + 22, y + 44);
  btns.forEach((b, i) => {
    const by = y + 72 + i * 44;
    const hov = HUD.mx >= x + 18 && HUD.mx <= x + pw - 18 && HUD.my >= by && HUD.my <= by + 36;
    ctx.fillStyle = hov ? 'rgba(96,74,30,.95)' : 'rgba(255,255,255,.05)';
    ctx.fillRect(x + 18, by, pw - 36, 36);
    ctx.strokeStyle = hov ? 'rgba(255,220,150,.85)' : 'rgba(150,128,74,.5)';
    ctx.strokeRect(x + 18.5, by + .5, pw - 37, 35);
    ctx.font = '13px "Microsoft YaHei"'; ctx.fillStyle = '#ffe7b0';
    ctx.fillText(b.label, x + 32, by + (b.sub ? 5 : 10));
    if (b.sub) { ctx.font = '10.5px "Microsoft YaHei"'; ctx.fillStyle = '#93a58e'; ctx.fillText(b.sub, x + 32, by + 21); }
    npcDlgRects.push({ x: x + 18, y: by, w: pw - 36, h: 36, fn: b.fn });
  });
}

/* ===== 技能面板 ===== */
let skillPanelRect = null, skillPanelRects = [];
function drawSkillPanel(w, h) {
  const pw = 386, ph = 96 + G.skills.length * 96 + 34;
  const x = w / 2 - pw / 2, y = Math.max(20, (h - hudHeight(h)) / 2 - ph / 2);
  skillPanelRect = { x, y, w: pw, h: ph };
  skillPanelRects = [];
  ctx.fillStyle = 'rgba(9,12,10,.95)'; ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = 'rgba(182,148,86,.85)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
  ctx.strokeStyle = 'rgba(72,58,32,.9)'; ctx.lineWidth = 1; ctx.strokeRect(x + 5.5, y + 5.5, pw - 11, ph - 11);

  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = 'bold 15px "Microsoft YaHei"'; ctx.fillStyle = '#f2dc9e';
  ctx.fillText('技  能', x + 22, y + 20);
  ctx.font = '12px "Microsoft YaHei"'; ctx.fillStyle = '#8fa08c';
  ctx.fillText(G.clsName + ' · 可用技能点', x + 78, y + 23);
  ctx.font = 'bold 14px "Microsoft YaHei"'; ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'right'; ctx.fillText(String(G.sp), x + pw - 24, y + 20);
  ctx.textAlign = 'left';

  G.skills.forEach((sk, i) => {
    const lv = G.skLv[i] || 1, max = maxSkillLevel;
    const by = y + 58 + i * 96;
    ctx.fillStyle = 'rgba(255,255,255,.045)'; ctx.fillRect(x + 16, by, pw - 32, 84);
    ctx.strokeStyle = 'rgba(150,128,74,.45)'; ctx.strokeRect(x + 16.5, by + .5, pw - 33, 83);

    // 图标
    ctx.beginPath(); ctx.arc(x + 52, by + 42, 26, 0, 7);
    ctx.fillStyle = 'rgba(60,48,22,.9)'; ctx.fill();
    ctx.strokeStyle = 'rgba(220,190,120,.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 22px "Microsoft YaHei"'; ctx.fillStyle = '#ffe6a8';
    ctx.fillText(sk.glyph, x + 52, by + 42);

    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = 'bold 14px "Microsoft YaHei"'; ctx.fillStyle = '#f4e6bd';
    ctx.fillText(sk.name, x + 88, by + 12);
    ctx.font = '12px "Microsoft YaHei"'; ctx.fillStyle = '#9fb39a';
    const stat = sk.kind === 'heal' ? '治疗 ' + Math.round(G.hpMax * sk.heal * (1 + 0.18 * (lv - 1))) + ' 点'
      : '伤害 ×' + (sk.mul * (1 + 0.22 * (lv - 1))).toFixed(2);
    ctx.fillText(stat + ' · 蓝耗 ' + sk.mp + ' · 冷却 ' + skCd(i).toFixed(1) + 's', x + 88, by + 34);

    // 等级点
    for (let d = 0; d < max; d++) {
      const dx = x + 88 + d * 15, dy = by + 56;
      ctx.beginPath(); ctx.arc(dx + 5, dy + 5, 4.6, 0, 7);
      ctx.fillStyle = d < lv ? '#ffcf6a' : 'rgba(120,110,84,.45)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.stroke();
    }

    // 加点按钮
    const bx = x + pw - 108, byy = by + 52, bw2 = 88, bh2 = 26;
    const can = G.sp > 0 && lv < max;
    ctx.fillStyle = can ? 'rgba(84,64,24,.95)' : 'rgba(40,38,30,.8)';
    ctx.fillRect(bx, byy, bw2, bh2);
    ctx.strokeStyle = can ? 'rgba(255,214,140,.9)' : 'rgba(110,100,74,.6)';
    ctx.lineWidth = 1.4; ctx.strokeRect(bx + .5, byy + .5, bw2 - 1, bh2 - 1);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '12px "Microsoft YaHei"';
    ctx.fillStyle = can ? '#ffe7b0' : 'rgba(170,165,140,.6)';
    ctx.fillText(lv >= max ? '已满级' : '消耗 1 点', bx + bw2 / 2, byy + bh2 / 2);
    if (can) skillPanelRects.push({ x: bx, y: byy, w: bw2, h: bh2, fn: () => { G.skLv[i]++; G.sp--; sfx('level'); log('技能 ' + sk.name + ' 提升至 Lv' + G.skLv[i] + '。'); } });
  });

  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = '11px "Microsoft YaHei"'; ctx.fillStyle = '#8fa08c';
  ctx.fillText('每级 +22% 伤害 / 治疗，冷却 -5% · 按 S 或 Esc 关闭', x + 18, y + ph - 26);
}

/* ===== 面板 ===== */
let statusRect = null, shopPanelRect = null, shopRects = [];
function drawStatusPanel(w, h) {
  const pw = 286, ph = 580;
  const x = w - pw - 24, y = 60;
  statusRect = { x, y, w: pw, h: ph };
  ctx.fillStyle = 'rgba(9,12,10,.94)'; ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = 'rgba(176,146,84,.7)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
  ctx.strokeStyle = 'rgba(80,64,36,.8)'; ctx.lineWidth = 1; ctx.strokeRect(x + 5.5, y + 5.5, pw - 11, ph - 11);

  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = 'bold 15px "Microsoft YaHei"'; ctx.fillStyle = '#f2dc9e';
  ctx.fillText('状  态', x + 22, y + 20);
  ctx.font = '12px "Microsoft YaHei"'; ctx.fillStyle = '#8fa08c';
  ctx.fillText('比奇城 · ' + G.clsName, x + 84, y + 23);

  const ea = eqAtk(), ed = eqDef();
  const rows = [
    ['职业', G.clsName], ['等级', G.lv + ' 级'], ['经验', G.exp + ' / ' + expNeed(G.lv)],
    ['攻击', (G.atkMin + ea) + ' - ' + (G.atkMax + ea) + (ea ? ' (+' + ea + ')' : '')],
    ['防御', (G.def + ed) + (ed ? ' (+' + ed + ')' : '')],
    ['生命', Math.ceil(G.hp) + ' / ' + G.hpMax], ['魔法', Math.ceil(G.mp) + ' / ' + G.mpMax],
    ['击杀', G.kills + ' 只'], ['金币', G.gold],
    ['坐骑', G.mount.owned ? (G.mount.active ? '灵鹿 · 骑乘中' : '灵鹿 · 待命（H）') : '无'],
  ];
  ctx.font = '13px "Microsoft YaHei"';
  rows.forEach((r, i) => {
    const yy = y + 58 + i * 28;
    ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(x + 16, yy - 4, pw - 32, 21);
    ctx.fillStyle = '#a3b39a'; ctx.fillText(r[0], x + 24, yy);
    ctx.fillStyle = '#f7edcb'; ctx.fillText(String(r[1]), x + 104, yy);
  });

  // 装备区
  const ey = y + 58 + rows.length * 28 + 6;
  ctx.font = 'bold 13px "Microsoft YaHei"'; ctx.fillStyle = '#ffd98a';
  ctx.fillText('装  备', x + 24, ey);
  ctx.strokeStyle = 'rgba(150,128,74,.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 24, ey + 22); ctx.lineTo(x + pw - 24, ey + 22); ctx.stroke();
  ctx.font = '12.5px "Microsoft YaHei"';
  SLOTS.forEach((q, i) => {
    const yy = ey + 34 + i * 24;
    ctx.fillStyle = '#a3b39a'; ctx.font = '12.5px "Microsoft YaHei"';
    ctx.fillText(q[1], x + 24, yy);
    const it = G.equip[q[0]];
    if (it) {
      ctx.fillStyle = TIER_COLOR[it.tier || 1]; ctx.fillText(it.name, x + 74, yy);
      ctx.fillStyle = 'rgba(150,220,150,.85)'; ctx.font = '11px "Microsoft YaHei"';
      ctx.fillText(it.atk ? '攻 +' + it.atk : '防 +' + it.def, x + pw - 62, yy + 1);
      ctx.font = '12.5px "Microsoft YaHei"';
    } else {
      ctx.fillStyle = 'rgba(140,140,120,.6)'; ctx.fillText('（空）', x + 74, yy);
    }
  });
}

function drawShopPanel(w, h) {
  const pw = 470;
  const x = w / 2 - pw / 2;
  const items = (SHOP_LISTS[G.shopList] || SHOP_ITEMS).filter(item => (item.tier ?? 1) < 3);
  const rows = Math.ceil(items.length / 2);
  const ph = 96 + rows * 60 + 40;
  const y = h / 2 - ph / 2;
  shopPanelRect = { x, y, w: pw, h: ph };
  shopRects = [];
  ctx.fillStyle = 'rgba(10,13,11,.96)'; ctx.fillRect(x, y, pw, ph);
  ctx.strokeStyle = 'rgba(182,150,88,.8)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1.5, y + 1.5, pw - 3, ph - 3);
  ctx.strokeStyle = 'rgba(70,56,30,.9)'; ctx.lineWidth = 1; ctx.strokeRect(x + 5.5, y + 5.5, pw - 11, ph - 11);

  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = 'bold 15px "Microsoft YaHei"'; ctx.fillStyle = '#f2dc9e';
  ctx.fillText(G.shopTitle || '杂货商', x + 18, y + 18);
  ctx.font = '12px "Microsoft YaHei"'; ctx.fillStyle = '#93a58e';
  ctx.fillText((MAPID !== '0' ? PACK.maps[MAPID].name : '比奇城') + ' · 点击购买', x + 92, y + 20);
  ctx.font = '11px "Microsoft YaHei"'; ctx.fillStyle = '#ffe27a';
  ctx.fillText('你的金币：' + G.gold, x + 18, y + 46);

  items.forEach((it, i) => {
    const col = i % 2, row = (i / 2) | 0;
    const bx0 = x + 16 + col * 226, by = y + 78 + row * 60;
    ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(bx0, by, 214, 46);
    ctx.strokeStyle = it.tag === 'eq' && it.tier >= 3 ? 'rgba(185,140,255,.55)' : it.tag === 'eq' && it.tier === 2 ? 'rgba(110,175,235,.55)' : 'rgba(150,128,74,.5)';
    ctx.strokeRect(bx0 + .5, by + .5, 213, 45);
    ctx.font = '13px "Microsoft YaHei"';
    ctx.fillStyle = it.tag === 'eq' ? (TIER_COLOR[it.tier || 1]) : '#e9ddb6';
    ctx.fillText(it.name, bx0 + 12, by + 8);
    ctx.fillStyle = '#9fb0a0'; ctx.font = '11px "Microsoft YaHei"';
    ctx.fillText(it.desc, bx0 + 12, by + 26);
    const bx = bx0 + 214 - 72, byy = by + 10;
    ctx.fillStyle = 'rgba(46,40,26,.9)'; ctx.fillRect(bx, byy, 64, 26);
    ctx.strokeStyle = 'rgba(190,160,96,.7)'; ctx.strokeRect(bx + .5, byy + .5, 63, 25);
    ctx.fillStyle = '#ffdc9a'; ctx.font = '12px "Microsoft YaHei"'; ctx.textAlign = 'center';
    ctx.fillText(it.price + ' 金', bx + 32, byy + 7);
    ctx.textAlign = 'left';
    shopRects.push({ x: bx, y: byy, w: 64, h: 26, item: it });
  });
  ctx.fillStyle = '#8fa08c'; ctx.font = '11px "Microsoft YaHei"';
  ctx.fillText('点击购买 · 按 Esc 关闭', x + 18, y + ph - 26);
}
const ITEMS = {
  iron:   { name: '铁剑', slot: 'weapon', atk: 5, tier: 1 },
  cloth:  { name: '布衣', slot: 'armour', def: 4, tier: 1 },
  helmA:  { name: '铁盔', slot: 'helmet', def: 3, tier: 1 },
  neckA:  { name: '金项链', slot: 'necklace', atk: 2, tier: 1 },
  ringA:  { name: '珊瑚戒指', slot: 'ring', atk: 3, tier: 1 },
  bootsA: { name: '皮靴', slot: 'boots', def: 2, tier: 1 },
  steelW: { name: '精铁战刀', slot: 'weapon', atk: 9, tier: 2 },
  steelA: { name: '精铁战甲', slot: 'armour', def: 7, tier: 2 },
  steelH: { name: '精铁盔', slot: 'helmet', def: 5, tier: 2 },
  womaW:  { name: '沃玛战刀', slot: 'weapon', atk: 15, tier: 3 },
  womaA:  { name: '沃玛战甲', slot: 'armour', def: 12, tier: 3 },
  womaR:  { name: '沃玛戒指', slot: 'ring', atk: 9, tier: 3 },
  zumaW:  { name: '祖玛权杖', slot: 'weapon', atk: 20, tier: 4 },
  zumaN:  { name: '祖玛项链', slot: 'necklace', atk: 12, tier: 4 },
  zumaA:  { name: '祖玛战甲', slot: 'armour', def: 16, tier: 4 },
  womaH:  { name: '沃玛头盔', slot: 'helmet', def: 8, tier: 3 },
};
const TIER_COLOR = { 1: '#ded9c6', 2: '#7fd0ff', 3: '#b98cff', 4: '#ffb04a' };
const SLOTS = [['weapon', '武器'], ['armour', '衣服'], ['helmet', '头盔'], ['necklace', '项链'], ['ring', '戒指'], ['boots', '靴子']];

const SHOP_LISTS = {
  general: [
    { name: '金创药', price: 25, tag: 'hp', desc: '恢复 35% 生命' },
    { name: '魔法药', price: 35, tag: 'mp', desc: '恢复 45% 魔法' },
    { name: '铁剑', price: 90, tag: 'eq', desc: '武器 · 攻击 +5', slot: 'weapon', atk: 5, tier: 1 },
    { name: '精铁战刀', price: 190, tag: 'eq', desc: '武器 · 攻击 +9（蓝装）', slot: 'weapon', atk: 9, tier: 2 },
    { name: '沃玛战刀', price: 480, tag: 'eq', desc: '武器 · 攻击 +15（紫装）', slot: 'weapon', atk: 15, tier: 3 },
    { name: '祖玛权杖', price: 900, tag: 'eq', desc: '武器 · 攻击 +20（橙装）', slot: 'weapon', atk: 20, tier: 4 },
    { name: '太阳水', price: 80, tag: 'sun', desc: '瞬间回满气血（5 键）' },
    { name: '回城卷', price: 30, tag: 'town', desc: '重置回城冷却' },
  ],
  potions: [
    { name: '金创药', price: 22, tag: 'hp', desc: '恢复 35% 生命' },
    { name: '魔法药', price: 30, tag: 'mp', desc: '恢复 45% 魔法' },
    { name: '太阳水', price: 75, tag: 'sun', desc: '瞬间回满气血（5 键）' },
    { name: '金创药 ×5', price: 100, tag: 'hp5', desc: '一次囤五瓶，更划算' },
    { name: '魔法药 ×5', price: 135, tag: 'mp5', desc: '一次囤五瓶，更划算' },
  ],
  jewelry: [
    { name: '金项链', price: 70, tag: 'eq', desc: '项链 · 攻击 +2', slot: 'necklace', atk: 2, tier: 1 },
    { name: '珊瑚戒指', price: 80, tag: 'eq', desc: '戒指 · 攻击 +3', slot: 'ring', atk: 3, tier: 1 },
    { name: '沃玛戒指', price: 320, tag: 'eq', desc: '戒指 · 攻击 +9（紫装）', slot: 'ring', atk: 9, tier: 3 },
    { name: '祖玛项链', price: 520, tag: 'eq', desc: '项链 · 攻击 +12（橙装）', slot: 'necklace', atk: 12, tier: 4 },
  ],
  armour: [
    { name: '布衣', price: 70, tag: 'eq', desc: '衣服 · 防御 +4', slot: 'armour', def: 4, tier: 1 },
    { name: '铁盔', price: 80, tag: 'eq', desc: '头盔 · 防御 +3', slot: 'helmet', def: 3, tier: 1 },
    { name: '皮靴', price: 60, tag: 'eq', desc: '靴子 · 防御 +2', slot: 'boots', def: 2, tier: 1 },
    { name: '精铁战甲', price: 180, tag: 'eq', desc: '衣服 · 防御 +7（蓝装）', slot: 'armour', def: 7, tier: 2 },
    { name: '沃玛战甲', price: 420, tag: 'eq', desc: '衣服 · 防御 +12（紫装）', slot: 'armour', def: 12, tier: 3 },
    { name: '沃玛头盔', price: 260, tag: 'eq', desc: '头盔 · 防御 +8（紫装）', slot: 'helmet', def: 8, tier: 3 },
    { name: '祖玛战甲', price: 800, tag: 'eq', desc: '衣服 · 防御 +16（橙装）', slot: 'armour', def: 16, tier: 4 },
  ],
};
const SHOP_ITEMS = [
  { name: '金创药', price: 25, tag: 'hp', desc: '恢复 35% 生命' },
  { name: '魔法药', price: 35, tag: 'mp', desc: '恢复 45% 魔法' },
  { name: '铁剑', price: 90, tag: 'eq', desc: '武器 · 攻击 +5', slot: 'weapon', atk: 5, tier: 1 },
  { name: '布衣', price: 70, tag: 'eq', desc: '衣服 · 防御 +4', slot: 'armour', def: 4, tier: 1 },
  { name: '铁盔', price: 80, tag: 'eq', desc: '头盔 · 防御 +3', slot: 'helmet', def: 3, tier: 1 },
  { name: '金项链', price: 70, tag: 'eq', desc: '项链 · 攻击 +2', slot: 'necklace', atk: 2, tier: 1 },
  { name: '珊瑚戒指', price: 80, tag: 'eq', desc: '戒指 · 攻击 +3', slot: 'ring', atk: 3, tier: 1 },
  { name: '皮靴', price: 60, tag: 'eq', desc: '靴子 · 防御 +2', slot: 'boots', def: 2, tier: 1 },
  { name: '精铁战刀', price: 190, tag: 'eq', desc: '武器 · 攻击 +9（蓝装）', slot: 'weapon', atk: 9, tier: 2 },
  { name: '精铁战甲', price: 180, tag: 'eq', desc: '衣服 · 防御 +7（蓝装）', slot: 'armour', def: 7, tier: 2 },
];

function shopHit(sx, sy) {
  for (const r of shopRects) if (inside({ x: r.x, y: r.y, w: r.w, h: r.h }, { x: sx, y: sy })) return r.item;
  return null;
}
function buy(item) {
  if (G.gold < item.price) { log('金币不足。'); return; }
  if (item.tag === 'eq') {
    const cur = G.equip[item.slot];
    if (cur && cur.name === item.name) { log('你已经装备了 ' + item.name + '。'); return; }
    const key = Object.keys(ITEMS).find(key => ITEMS[key].name === item.name);
    if (!key) return;
    if (cur) G.bag.push(itemKey(cur));
    G.gold -= item.price;
    G.equip[item.slot] = ITEMS[key];
    log('买下并装备 ' + item.name + '。');
    saveGame(true);
    return;
  }
  G.gold -= item.price;
  if (item.tag === 'hp') G.potions.hp++;
  else if (item.tag === 'mp') G.potions.mp++;
  else if (item.tag === 'hp5') G.potions.hp += 5;
  else if (item.tag === 'mp5') G.potions.mp += 5;
  else if (item.tag === 'sun') G.potions.sun++;
  else if (item.tag === 'town') { G.townCd = 0; }
  log('购入 ' + item.name + '，花费 ' + item.price + ' 金。');
  saveGame(true);
}

function drawDead(w, h) {
  ctx.fillStyle = 'rgba(70,6,6,.42)'; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center'; ctx.fillStyle = '#f6d9a4'; ctx.font = 'bold 30px "Microsoft YaHei"';
  ctx.fillText('你 已 死 亡', w / 2, h / 2 - 12);
  ctx.font = '14px "Microsoft YaHei"'; ctx.fillStyle = '#eccb92';
  ctx.fillText('点击画面，在比奇城复活（损失一半金币）', w / 2, h / 2 + 26);
}

/* ===== 开始界面 ===== */
let startRects = [];

const startScreen = document.getElementById('start');
const form = document.getElementById('new-game');
const resumeButton = document.getElementById('resume');
const createButton = document.getElementById('create');
const startStatus = document.getElementById('start-status');
const progress = document.getElementById('progress');
const character = document.getElementById('character');
const objective = document.getElementById('objective');
const actions = document.getElementById('actions');
const inventory = document.getElementById('inventory');
const startMode = () => form.elements.mode.value;

let db;
let revision = 0;
let canSave = true;
let pendingSave;
let saving = false;

function itemKey(item) {
  return Object.keys(ITEMS).find(key => ITEMS[key] === item);
}

function fieldTask() {
  if (G.dead) return '点任意地图位置复活';
  if (G.dungeon && G.cleared.tomb && !G.boss?.dead && G.boss) return '再次挑战骷髅精灵';
  if (G.dungeon) return G.boss?.dead || !G.boss ? '拾取战利品，回城补给' : '向北找骷髅精灵';
  if (G.cleared.tomb) return '古墓已通关，可回去再战';
  if (G.questDone) return '回比奇找传送员，进入兽人古墓';
  return '从北面出城或找传送员去西荒原，击败怪物 ' + G.fieldKills + '/' + G.questGoal;
}

function updateProgress() {
  progress.toggleAttribute('data-panel', Boolean(G.panel));
  const status = modes[G.mode].label + ' · ' + G.clsName + ' Lv.' + G.lv
    + ' · 经验 ' + G.exp + '/' + expNeed(G.lv)
    + ' · 生命 ' + Math.ceil(G.hp) + '/' + G.hpMax;
  if (character.textContent !== status) character.textContent = status;
  const task = fieldTask();
  if (objective.textContent !== task) objective.textContent = task;
}

function openInventory() {
  if (!G || G.dead || inventory.open) return;
  refreshInventory();
  inventory.showModal();
}

function refreshInventory() {
  document.getElementById('purse').textContent = G.gold + ' 金币 · 金创药 ' + G.potions.hp + ' · 魔法药 ' + G.potions.mp;
  const equipList = document.getElementById('equipment');
  equipList.replaceChildren(...SLOTS.map(([slot, label]) => {
    const row = document.createElement('li');
    row.textContent = label + ' · ' + (G.equip[slot]?.name ?? '空');
    return row;
  }));

  const rows = [...new Set(G.bag)].map(key => {
    const item = ITEMS[key];
    const row = document.createElement('li');
    const description = document.createElement('span');
    const count = G.bag.filter(stored => stored === key).length;
    description.textContent = item.name + ' ×' + count + (item.tier >= 3 ? ' · 稀有' : '')
      + (item.atk ? ' · 攻击 +' + item.atk : ' · 防御 +' + item.def);
    if (item.tier >= 3) description.className = 'rare';
    const wear = document.createElement('button');
    wear.textContent = '装备';
    wear.setAttribute('aria-label', '装备' + item.name);
    wear.disabled = G.equip[item.slot] === item;
    wear.onclick = () => {
      G.bag.splice(G.bag.indexOf(key), 1);
      const prior = G.equip[item.slot];
      if (prior) G.bag.push(itemKey(prior));
      G.equip[item.slot] = item;
      saveGame(true);
      refreshInventory();
    };
    row.append(description, wear);
    if (G.panel === 'shop') {
      const sell = document.createElement('button');
      const price = [0, 20, 45, 100, 150][item.tier];
      sell.textContent = '出售 ' + price + ' 金';
      sell.setAttribute('aria-label', '出售' + item.name);
      sell.onclick = () => {
        G.bag.splice(G.bag.indexOf(key), 1);
        G.gold += price;
        saveGame(true);
        refreshInventory();
      };
      row.append(sell);
    }
    return row;
  });
  if (!rows.length) {
    const empty = document.createElement('li');
    empty.textContent = '背包暂无装备';
    rows.push(empty);
  }
  document.getElementById('items').replaceChildren(...rows);
}

actions.addEventListener('click', event => {
  const action = event.target.closest('button')?.dataset.action;
  if (!G || !action) return;
  audioInit();
  switch (action) {
    case 'skill0': castSkill(0); break;
    case 'skill1': castSkill(1); break;
    case 'potion': usePotion('hp'); break;
    case 'map':
      if (!G.dungeon && MAPID === '0') G.panel = G.panel === 'map' ? null : 'map';
      break;
    case 'bag': openInventory(); break;
    case 'town': G.panel = null; returnTown(); break;
  }
});

function saveGame(auto) {
  if (!G || !db || !canSave) return;
  const {
    mode, cls, lv, exp, gold, hpMax, hp, mpMax, mp, atkMin, atkMax, def,
    potions, kills, fieldKills, questDone, sp, skLv, mount, x, y, dir,
    mapId, dungeon, spawns, mobs, drops, cleared, bag, dead, townCd,
  } = G;
  const equip = Object.fromEntries(Object.entries(G.equip).map(([slot, item]) => [slot, item ? itemKey(item) : null]));
  const activeDrops = drops.filter(d => !d.picked && d.t < 90);
  const activeMobs = mobs.filter(m => !m.dead);
  pendingSave = structuredClone({
    version: 1, mode, cls, lv, exp, gold, hpMax, hp, mpMax, mp, atkMin, atkMax, def,
    potions, kills, fieldKills, questDone, sp, skLv, mount, x, y, dir,
    mapId, dungeon, spawns, mobs: activeMobs, drops: activeDrops, cleared, bag, dead, townCd, equip,
  });
  if (!saving) void persistSave();
}

async function persistSave() {
  saving = true;
  try {
    while (pendingSave && canSave) {
      const data = pendingSave;
      pendingSave = undefined;
      revision = await writeCampaign(db, data.mode, revision, data);
    }
  } catch (error) {
    canSave = false;
    console.warn(error);
    notifyFrame('save-error');
    errBox.textContent = '本地存档写入失败，请检查存储或关闭另一游戏页面。';
  } finally {
    saving = false;
  }
}

function applySave({ data, revision: previousRevision }) {
  revision = previousRevision;
  newGame(data.cls, data.mode);
  Object.assign(G, data, { dungeon: false });
  G.equip = Object.fromEntries(Object.entries(data.equip).map(([slot, key]) => [slot, ITEMS[key] ?? null]));
  enterMap(data.mapId, data.x, data.y);
  G.dungeon = data.dungeon;
  G.mobs = data.mobs;
  G.boss = G.dungeon ? G.mobs.find(m => m.bossKind === G.dungeon) : null;
  G.zoneName = curZoneName();
  updateProgress();
  log('已恢复' + modes[G.mode].label + '进度。');
}

async function syncLauncher() {
  const mode = startMode();
  const record = db ? await readCampaign(db, mode) : null;
  if (startMode() !== mode || scene === 'game') return;
  resumeButton.hidden = !record;
  createButton.textContent = record ? '重开本模式' : '新建角色';
  startStatus.textContent = record ? '已保存 ' + CLASSES[record.data.cls].name + ' Lv.' + record.data.lv : '';
}

resumeButton.addEventListener('click', async () => {
  if (scene === 'game' || !db) return;
  audioInit();
  const mode = startMode();
  try {
    const record = await readCampaign(db, mode);
    if (scene !== 'game' && startMode() === mode && record) applySave(record);
  } catch (error) {
    startStatus.textContent = '读取存档失败，请重试。';
    console.warn(error);
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (scene === 'game') return;
  const mode = startMode();
  const profession = form.elements.profession.value;
  audioInit();
  try {
    const previous = db ? await readCampaign(db, mode) : null;
    if (scene === 'game' || startMode() !== mode) return;
    if (previous && !window.confirm('重开会替换当前模式的存档。继续？')) return;
    revision = previous?.revision ?? 0;
    newGame(profession, mode);
    saveGame(true);
  } catch (error) {
    startStatus.textContent = '启动存档失败，请重试。';
    console.warn(error);
  }
});
form.addEventListener('change', () => {
  void syncLauncher().catch(() => { startStatus.textContent = '本地存档暂不可用。'; });
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveGame(true);
});
addEventListener('pagehide', () => saveGame(true));

notifyFrame('loading', '正在加载比奇城地图与图集…');
resize();
try {
  await loadAll();
  try {
    db = await openSaves();
    await syncLauncher();
  } catch (error) {
    console.warn(error);
    db = null;
    startStatus.textContent = '本地存档暂不可用。';
  }
  notifyFrame('ready');
  if (!db) notifyFrame('save-error');
  requestAnimationFrame(loop);
} catch (error) {
  showErr(error);
}
