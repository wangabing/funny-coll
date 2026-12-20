import { Snake, columns, type Direction } from './snake';
import { controls, digits, element } from './controls';

const { beep, start, status } = controls('snake');
const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
const primary = element('#start');
const speeds = [195, 130, 265];
const recordKey = 'funny-coll:snake:best';
let speed = 0, best = 0, timer = 0;
let snake = new Snake();
try { best = Number(localStorage.getItem(recordKey)) || 0; } catch { /* Optional record */ }

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const dark = '#213724';
  snake.body.forEach((cell, index) => {
    const x = cell % columns * 20, y = Math.floor(cell / columns) * 20;
    ctx.fillStyle = dark;
    ctx.fillRect(x + 1, y + 1, 18, 18);
    if (index) {
      ctx.clearRect(x + 4, y + 4, 12, 12);
      ctx.fillRect(x + 6, y + 6, 8, 8);
    } else {
      ctx.save();
      ctx.translate(x + 10, y + 10);
      ctx.rotate(['right', 'down', 'left', 'up'].indexOf(snake.heading) * Math.PI / 2);
      ctx.clearRect(1, -6, 4, 4);
      ctx.clearRect(1, 2, 4, 4);
      ctx.restore();
    }
  });
  if (snake.food >= 0) {
    const x = snake.food % columns * 20, y = Math.floor(snake.food / columns) * 20;
    ctx.fillStyle = dark;
    ctx.fillRect(x + 4, y + 6, 12, 12);
    ctx.fillRect(x + 2, y + 8, 16, 8);
    ctx.fillRect(x + 10, y + 2, 5, 3);
    ctx.clearRect(x + 6, y + 8, 3, 3);
  }
  const phase = snake.phase;
  const message = { ready: '向右吃果子', paused: '已暂停', playing: '对局中', won: '吃满全屏！', lost: '撞到了！' }[phase];
  if (status.textContent !== message) {
    status.textContent = message;
    primary.textContent = { ready: '开始', playing: '暂停', paused: '继续', won: '再来一局', lost: '再来一局' }[phase];
  }
  if (snake.score > best) {
    best = snake.score;
    try { localStorage.setItem(recordKey, String(best)); } catch { /* Session record only */ }
  }
  element('#score').textContent = digits(snake.score);
  element('#best').textContent = digits(best);
}

function tick() {
  const score = snake.score;
  snake.step();
  if (snake.score > score) beep(880);
  if (snake.phase === 'lost') beep(130, 0.36);
  draw();
  if (snake.phase === 'playing') timer = window.setTimeout(tick, speeds[speed]);
}

function toggle() {
  clearTimeout(timer);
  if (snake.phase === 'playing') snake.phase = 'paused';
  else {
    if (snake.phase !== 'paused') snake = new Snake();
    snake.phase = 'playing';
    start();
    timer = window.setTimeout(tick, speeds[speed]);
  }
  draw();
}

function steer(dir: Direction) {
  if (snake.phase === 'ready') toggle();
  if (snake.phase === 'playing') snake.turn(dir);
}
primary.onclick = toggle;
element('#reset').onclick = () => {
  clearTimeout(timer);
  snake = new Snake();
  draw();
};
element('#speed').onclick = () => {
  speed = (speed + 1) % speeds.length;
  element('#speed').textContent = ['标准', '快速', '悠闲'][speed];
};
document.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach(button => {
  button.onclick = () => steer(button.dataset.dir as Direction);
});
document.addEventListener('keydown', event => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.code === 'Space' && !(event.target instanceof HTMLElement && event.target.matches('summary, button:focus-visible:not(#start)'))) {
    event.preventDefault();
    if (!event.repeat) toggle();
  }
  const dir = event.key.replace('Arrow', '').toLowerCase();
  if (['left', 'right', 'up', 'down'].includes(dir)) {
    event.preventDefault();
    if (!event.repeat) steer(dir as Direction);
  }
});
let origin: PointerEvent | undefined;
canvas.onpointerdown = event => {
  origin = event;
  canvas.setPointerCapture(event.pointerId);
};
canvas.onpointermove = event => {
  if (!origin || origin.pointerId !== event.pointerId) return;
  const dx = event.clientX - origin.clientX, dy = event.clientY - origin.clientY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 15) return;
  steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  origin = event;
};
canvas.onlostpointercapture = () => { origin = undefined; };
window.addEventListener('blur', () => { if (snake.phase === 'playing') toggle(); });
draw();
