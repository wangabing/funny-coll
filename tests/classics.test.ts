import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Snake, rows, columns } from '../src/classics/snake.ts';
import { Minefield } from '../src/classics/minesweeper.ts';
import { Gomoku, size } from '../src/classics/gomoku.ts';

test('蛇吃到第一颗果子后增长，暂停不走，反向输入无效', () => {
  const s = new Snake();
  s.phase = 'playing';
  s.turn('left');
  for (let k = 0; k < 5; k++) s.step();
  assert.equal(s.score, 1);
  assert.equal(s.body.length, 8);
  assert.ok(!s.body.includes(s.food));
  s.phase = 'paused';
  s.step();
  assert.equal(s.body[0], 152);
  s.phase = 'playing';
  s.turn('down');
  s.turn('left');
  s.step();
  s.step();
  assert.equal(s.body[0], 171);
});

test('蛇撞墙、撞身、进入离开的尾格及满盘', () => {
  const s = new Snake();
  s.phase = 'playing';
  s.body = [19, 18];
  s.step();
  assert.equal(s.phase, 'lost');
  s.phase = 'playing';
  s.body = [21, 1, 2, 22, 42];
  s.step();
  assert.equal(s.phase, 'lost');
  s.phase = 'playing';
  s.body.pop();
  s.step();
  assert.equal(s.phase, 'playing');
  s.food = 1;
  s.body = [0, ...Array.from({ length: rows * columns - 2 }, (_, i) => i + 2)];
  s.step();
  assert.equal(s.phase, 'won');
});

test('两种雷区首击及周围安全，标记可撤销，扫完安全格即胜', () => {
  for (const large of [true, false]) {
    const field = new Minefield(large);
    const i = field.size + 1;
    field.flag(i);
    field.reveal(i);
    assert.equal(field.phase, 'ready');
    field.flag(i);
    field.reveal(i);
    assert.equal(field.count(i), 0);
    assert.equal(field.mines.size, field.total);
    assert.equal(field.neighbors(0).length, 3);
    assert.ok(field.open.size >= 9);
    for (let j = 0; j < field.size ** 2; j++) if (!field.mines.has(j)) field.reveal(j);
    assert.equal(field.phase, 'won');
    assert.deepEqual(field.flags, field.mines);
  }
});

test('标错旗后快速翻开数字会触雷，结算后禁止操作', () => {
  const field = new Minefield();
  field.phase = 'playing';
  field.mines.add(0);
  field.reveal(1);
  field.flag(2);
  field.reveal(1);
  assert.equal(field.hit, 0);
  field.flag(2);
  assert.ok(field.flags.has(2));
});

test('五子棋四轴胜负、悔棋和边界', () => {
  for (const step of [1, size, size - 1, size + 1]) {
    const g = new Gomoku();
    for (let k = 0; k < 4; k++) { g.play(5 + k * step); g.play(210 + k); }
    g.play(5 + 4 * step);
    assert.equal(g.line.length, 5);
    g.undo(false);
    assert.equal(g.ended, false);
    assert.equal(g.turn, 1);
  }
  const g = new Gomoku();
  for (const i of [12, 60, 13, 61, 14, 62, 15, 63, 16]) g.play(i);
  assert.equal(g.ended, false);
  g.undo(true);
  assert.equal(g.moves.length, 8);
  g.undo(true);
  assert.equal(g.moves.length, 6);
});

test('电脑能补断点、防守四连，有直接胜着时优先取胜', () => {
  const g = new Gomoku();
  for (const i of [0, 40, 1, 56, 3, 72, 4]) g.play(i);
  assert.equal(g.reply(), 2);
  g.board[88] = 2;
  assert.ok([24, 104].includes(g.reply()));
});
