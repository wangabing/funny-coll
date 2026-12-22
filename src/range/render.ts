import type { RangeGame } from './game';

const ink = '#17182e';
const gold = '#ffcf63';
const colors = ['#55edfa', '#ff809c'];
const hat = ['...1111...', '..111111..', '..333333..', '1111111111', '.12222221.', '.12121221.', '..122221..', '.13333331.', '.13233231.', '.13233231.', '..111111..', '..11..11..'];
const ship = ['....11....', '...1331...', '...1331...', '.11322311.', '.13322331.', '1333333331', '1321111231', '11.1441.11', '....44....'];

export function painter(canvas: HTMLCanvasElement, game: RangeGame) {
  const { width: w, mode } = game;
  const orbit = mode === 'orbit';
  const trail = mode === 'trail';
  canvas.width = w;
  canvas.height = 240;
  const c = canvas.getContext('2d')!;
  const rect = (x: number, y: number, width: number, height: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), width, height);
  };
  const text = (s: string, x: number, y: number, color: string, size = 12) => {
    c.font = 'bold ' + size + 'px monospace';
    c.textAlign = 'center';
    c.fillStyle = color;
    c.fillText(s, x, y);
  };
  const background = document.createElement('canvas');
  background.width = w;
  background.height = 240;
  if (orbit) {
    rect(0, 0, w, 240, '#191742');
    rect(160, 0, 160, 240, '#32183e');
    for (let i = 0; i < 90; i++) rect(i * 71 % w, i * i * 3 % 241, 1, 2, '#9e8bd6');
    rect(159, 0, 2, 240, '#876dc9');
  } else if (trail) {
    ['#873d67', '#c9515f', '#ef7654', '#ffae5a', '#ffcd76'].forEach((v, i) => rect(0, i * 30, w, 30, v));
    for (let i = -40; i <= 40; i += 2) {
      const r = Math.floor(Math.sqrt(1600 - i * i));
      rect(214 - r, 110 + i, 2 * r, 2, '#ffeb99');
    }
    rect(0, 147, w, 80, '#a23e47');
    for (let i = 0; i < 24; i++) {
      const h = (i * 37) % 64;
      rect(i * 15, 155 - h, 13, h, '#a23e47');
      rect(i * 15, 155 - h, 3, h, '#c65346');
      rect(i * 15 - 4, 130, 21, 30, '#a23e47');
      rect(i * 15, 172 + h / 4, 18, 46, '#632e44');
    }
    rect(0, 222, w, 18, '#391e35');
    rect(0, 222, w, 3, gold);
  } else {
    rect(0, 0, w, 240, '#8d4334');
    for (let i = 0; i < 11; i++) {
      const x = i * 25;
      rect(x, 0, 23, 240, i % 2 ? '#ab5640' : '#b46142');
      for (let k = 0; k < 6; k++) rect(x + (i * k + 1) % 20, (k * 37 + i * 27) % 240, 2, 19, '#ca7954');
    }
    for (const x of [7, w - 20]) {
      rect(x, 0, 13, 240, '#512e30');
      for (let y = 0; y < 240; y += 34) rect(x + 4, y, 5, 5, gold);
    }
  }
  background.getContext('2d')!.drawImage(canvas, 0, 0);
  return () => {
    c.drawImage(background, 0, 0);
    game.targets.forEach(({ x, y }) => {
      if (orbit) {
        for (let j = -9; j <= 9; j++) {
          const r = 10 - Math.abs(j);
          rect(x - r, y + j, r * 2, 1, j < 0 ? '#ffed9c' : '#ff983b');
        }
        rect(x - 3, y - 3, 6, 6, '#fff');
      } else {
        [11, 9, 6, 3].forEach((r, i) => {
          c.beginPath();
          c.arc(Math.round(x), Math.round(y), r, 0, Math.PI * 2);
          c.fillStyle = [ink, '#fff2d1', '#ed333f', '#fff2d1'][i];
          c.fill();
        });
      }
    });
    game.players.forEach(({ x, y, boost }, i) => {
      if (i && !game.pair) return;
      const palette = ['', ink, '#fff0af', colors[i], gold];
      (orbit ? ship : hat).forEach((row, j) => [...row].forEach((cell, k) => {
        if (cell !== '.') rect(x - 10 + k * 2, y - 12 + j * 2, 2, 2, palette[Number(cell)]);
      }));
      if (trail) rect(x + 6, y, 11, 3, '#eee');
      if (orbit) rect(x - 10, y + 10, Math.round(20 * (1 - boost / 240)), 2, colors[i]);
    });
    game.shots.forEach(s => rect(s.x - 2, s.y - 2, trail ? 8 : 4, trail ? 4 : 7, colors[s.owner]));
    for (const b of game.bursts) for (let i = 0; i < 8; i++) {
      const r = 22 - b.life;
      rect(b.x + Math.cos(i * Math.PI / 4) * r, b.y + Math.sin(i * Math.PI / 4) * r, 3, 3, gold);
    }
    rect(0, 0, w, 22, ink);
    text(game.seconds + 's', w / 2, 15, gold);
    text('1P ' + game.players[0].score, 32, 15, colors[0]);
    if (mode !== 'crossfire') text(game.pair ? '2P ' + game.players[1].score : '2P 射击加入', w - 52, 15, colors[1], 11);
    if (game.phase !== 'playing') {
      rect(16, 80, w - 32, 75, ink);
      rect(16, 80, w - 32, 2, gold);
      const title = trail ? '落日靶场' : orbit ? '双星竞速' : '三向靶场';
      const hint = trail ? '射击打靶 · 跳跃打高靶' : orbit ? '击碎星石 · 炸弹可散射' : 'B 左射 · A 右射 · A+B 直射';
      text(game.phase === 'ready' ? title : game.result, w / 2, 105, gold, 17);
      text(game.phase === 'ready' ? hint : '按开始再来一局', w / 2, 126, '#fff');
      text(game.phase === 'ready' ? '按射击开练 · 30 秒' : '本轮结束', w / 2, 143, '#b8d1ee', 10);
    }
    const score = game.players.map(p => p.score).join(',');
    if (canvas.dataset.phase !== game.phase) canvas.dataset.phase = game.phase;
    if (canvas.dataset.score !== score) canvas.dataset.score = score;
  };
}
