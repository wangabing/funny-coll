// Short original target drills. All motion and input polling use a fixed 60 Hz clock.
export type Drill = 'trail' | 'crossfire' | 'orbit';
type Point = { x: number; y: number };
type Shot = Point & { vx: number; vy: number; owner: number };
type Target = Point & { speed: number; lane: number };
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(n, high));
const duration = 30 * 60;

export function createRange(mode: Drill, tone: (hz: number) => void) {
  const trail = mode === 'trail';
  const versus = mode === 'orbit';
  const width = mode === 'crossfire' ? 256 : 320;
  const players = Array.from({ length: mode === 'crossfire' ? 1 : 2 }, (_, i) => ({
    x: trail ? 34 + i * 44 : versus ? 80 + i * 160 : 128, y: 210, vy: 0, score: 0,
    fire: 0, boost: 0, held: new Set<number>(),
  }));
  const shots: Shot[] = [];
  const targets: Target[] = [];
  const bursts: (Point & { life: number })[] = [];
  let ticks = 0;
  let running = false;
  let pair = false;
  let sequence = 0;

  function spawn() {
    const index = sequence++;
    if (trail) {
      targets.push({ x: width - 12, y: [210, 166, 210, 146][index % 4], speed: 1.2 + ticks / 2000, lane: 0 });
    } else {
      for (let lane = 0; lane < players.length; lane++) {
        const x = versus ? 80 + lane * 160 + [0, -42, 45, -18, 30][index % 5] : [128, 34, 210, 76, 175][index % 5];
        targets.push({ x, y: 37, speed: 0.8 + ticks / 1800, lane });
      }
    }
  }

  function reset() {
    ticks = sequence = shots.length = targets.length = bursts.length = 0;
    running = pair = false;
    players.forEach((p, i) => {
      p.x = trail ? 34 + i * 44 : versus ? 80 + i * 160 : 128;
      p.y = 210;
      p.vy = p.fire = p.boost = p.score = 0;
      p.held.clear();
    });
    spawn();
  }

  function input(id: number, down: boolean) {
    const index = Math.floor(id / 16);
    const p = players[index];
    const key = id % 16;
    if (!p) return;
    if (!down) { p.held.delete(key); return; }
    if (ticks === duration) {
      if (key !== 3) return;
      reset();
    }
    if (index === 1) pair = true;
    if (key !== 2) running = true;
    if (key === 8 && !p.held.has(key)) {
      if (trail && p.y === 210) p.vy = -6.4;
      if (versus && p.boost === 0) {
        p.boost = 240;
        for (let i = -3; i <= 3; i++) shots.push({ x: p.x, y: p.y, vx: i, vy: -4, owner: index });
        tone(170);
      }
    }
    p.held.add(key);
  }

  function tick() {
    if (!running || ticks === duration) return;
    ticks++;
    if (ticks % (trail ? 64 : 52) === 0) spawn();
    for (const p of bursts) p.life--;
    while (bursts.length && bursts[0].life <= 0) bursts.shift();
    players.forEach((p, i) => {
      if (i && !pair) return;
      const key = (n: number) => Number(p.held.has(n));
      const left = versus ? i * 160 : 0;
      const right = versus ? left + 160 : trail ? 205 : width;
      p.x = clamp(p.x + 2.45 * (key(7) - key(6)), left + 12, right - 12);
      if (trail) {
        p.y = Math.min(210, p.y + p.vy);
        p.vy = p.y === 210 ? 0 : p.vy + .34;
      } else p.y = clamp(p.y + 2 * (key(5) - key(4)), 104, 220);
      if (p.fire > 0) p.fire--;
      if (p.boost > 0) p.boost--;
      if (p.fire || !(key(0) || (mode === 'crossfire' && key(8)))) return;
      const vx = trail ? 5 : versus ? 0 : (key(8) - key(0)) * 3;
      shots.push({ x: p.x, y: p.y, vx, vy: trail ? 0 : -5, owner: i });
      p.fire = 10;
      tone(360 + i * 120);
    });
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      if (trail) t.x -= t.speed;
      else t.y += t.speed;
      if (t.x < -10 || t.y > 245) targets.splice(i, 1);
    }
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i];
      s.x += s.vx;
      s.y += s.vy;
      const hit = targets.findIndex(t => (!versus || t.lane === s.owner) && Math.hypot(t.x - s.x, t.y - s.y) <= 13);
      if (hit >= 0) {
        players[s.owner].score++;
        bursts.push({ ...targets.splice(hit, 1)[0], life: 16 });
        tone(880);
      } else if (s.x > 0 && s.x < width && s.y > 20 && (!versus || Math.floor(s.x / 160) === s.owner)) continue;
      shots.splice(i, 1);
    }
  }

  reset();
  return {
    mode, width, players, targets, shots, bursts, input, tick, reset,
    get seconds() { return Math.ceil((duration - ticks) / 60); },
    get pair() { return pair; },
    get phase() { return !running ? 'ready' : ticks === duration ? 'over' : 'playing'; },
    get result() {
      const a = players[0].score;
      const b = players[1]?.score ?? 0;
      if (!pair) return '命中 ' + a + ' 次';
      if (trail) return '合作命中 ' + (a + b) + ' 次';
      return a === b ? '平局' : (a > b ? '1P' : '2P') + ' 获胜';
    },
  };
}
export type RangeGame = ReturnType<typeof createRange>;
