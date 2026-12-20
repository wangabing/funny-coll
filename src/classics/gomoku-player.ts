import { Gomoku, size } from './gomoku';
import { choices, controls, element, grid, label } from './controls';

const { start, status, beep } = controls('gomoku');
const undo = document.querySelector<HTMLButtonElement>('#undo')!;
let game = new Gomoku(), twoPlayers = false, timer = 0;

function draw() {
  const winner = game.line.length && game.board[game.line[0]];
  status.textContent = winner ? (winner === 1 ? '黑棋胜！' : '白棋胜！') : game.ended ? '和棋'
    : game.turn === 1 ? (twoPlayers ? '黑棋落子' : '轮到你了') : twoPlayers ? '白棋落子' : '电脑思考中…';
  element('#stone').className = (winner || game.turn) === 1 ? 'black' : 'white';
  element('#moves').textContent = game.moves.length ? `已下 ${game.moves.length} 手` : '黑棋先行';
  undo.disabled = !game.moves.length;
  cells.forEach((cell, i) => {
    const color = game.board[i];
    const star = [3, 7, 11].includes(i % size) && [3, 7, 11].includes(Math.floor(i / size));
    cell.className = color ? (color === 1 ? 'black' : 'white') : star ? 'star' : '';
    cell.classList.toggle('last', i === game.moves.at(-1));
    cell.classList.toggle('win', game.line.includes(i));
    label(cell, i, size, ['空位', '黑棋', '白棋'][color]);
  });
}

function place(i: number) {
  game.play(i);
  beep(game.ended ? 740 : game.turn === 2 ? 375 : 480, game.ended ? 0.45 : 0.11);
  draw();
}

const cells = grid(size, i => {
  if (game.ended || game.board[i] || (!twoPlayers && game.turn === 2)) return;
  start();
  place(i);
  if (!twoPlayers && !game.ended) timer = window.setTimeout(() => place(game.reply()), 360);
});
function reset(second: boolean) {
  clearTimeout(timer);
  twoPlayers = second;
  game = new Gomoku();
  draw();
}
undo.onclick = () => {
  clearTimeout(timer);
  game.undo(!twoPlayers);
  draw();
};
element('#reset').onclick = () => reset(twoPlayers);
choices(reset);
draw();
