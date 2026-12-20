import { Minefield } from './minesweeper';
import { choices, controls, digits, element, grid, label } from './controls';

const { start, status, beep } = controls('minesweeper');
const flag = element('#flag');
const clock = element('#clock');
let field: Minefield, cells: HTMLButtonElement[];
let clockTimer = 0, startedAt = 0;
let flagging = false;
let timer = 0;

function updateClock() {
  clock.textContent = digits(Math.floor((performance.now() - startedAt) / 1000));
}

function draw() {
  const remaining = field.total - field.flags.size;
  element('#left').textContent = digits(remaining);
  flag.ariaPressed = String(flagging);
  status.textContent = field.phase === 'won' ? '排雷成功！' : field.phase === 'lost' ? '踩雷了！'
    : flagging ? (remaining ? '点格子插旗或拔旗' : '旗已用完，可拔旗')
    : field.phase === 'ready' ? '任选一格开始' : '点开格子 · 长按插旗';
  cells.forEach((cell, i) => {
    const open = field.open.has(i);
    const value = open ? field.count(i) : 0;
    const mine = field.phase === 'lost' && field.mines.has(i);
    const marked = field.flags.has(i);
    const wrong = field.phase === 'lost' && marked && !mine;
    cell.className = open ? 'open' : wrong ? 'wrong' : marked ? 'marked'
      : mine ? (field.hit === i ? 'mine hit' : 'mine') : '';
    cell.textContent = value ? String(value) : wrong ? '×' : '';
    cell.dataset.value = String(value);
    label(cell, i, field.size, open ? String(value) : wrong ? '标错' : marked ? '有旗' : mine ? '地雷' : '未翻开');
  });
}

function act(i: number, mark: boolean) {
  if (field.ended) return;
  if (mark) field.flag(i);
  else {
    const first = field.phase === 'ready';
    field.reveal(i);
    if (first && field.phase === 'playing') {
      start();
      startedAt = performance.now();
      clockTimer = window.setInterval(updateClock, 250);
    }
  }
  if (field.ended) {
    clearInterval(clockTimer);
    updateClock();
    flagging = false;
  }
  beep(field.hit >= 0 ? 105 : field.ended ? 920 : mark ? 620 : 330, field.ended ? 0.4 : 0.07);
  draw();
}

function reset(large: boolean) {
  clearInterval(clockTimer);
  clearTimeout(timer);
  clock.textContent = '000';
  flagging = false;
  field = new Minefield(large);
  let held = -1;
  cells = grid(field.size, i => {
    if (held !== i) act(i, flagging);
    held = -1;
  });
  cells.forEach((cell, i) => {
    cell.oncontextmenu = event => {
      event.preventDefault();
      if (held !== i && event.pointerType !== 'touch') {
        clearTimeout(timer);
        held = i;
        act(i, true);
      }
    };
    cell.onpointerdown = event => {
      held = -1;
      if (event.pointerType === 'touch') {
        clearTimeout(timer);
        timer = window.setTimeout(() => { held = i; act(i, true); }, 420);
      }
    };
    cell.onpointerup = cell.onpointercancel = cell.onpointerleave = () => clearTimeout(timer);
    cell.addEventListener('keydown', event => {
      if (event.key.toLowerCase() === 'f' && !event.repeat && !event.ctrlKey && !event.metaKey) act(i, true);
    });
  });
  draw();
}
flag.onclick = () => {
  if (!field.ended) { flagging = !flagging; draw(); }
};
element('#reset').onclick = () => reset(field.size === 12);
choices(reset);
reset(false);
