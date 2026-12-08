import { deepEqual, equal, ok } from 'node:assert/strict';
import { test } from 'node:test';
import { BOARD_HEIGHT, BOARD_WIDTH, getGhostCells } from 'tetris-toolkit';
import { cellsFor, levelAt, newSave, openingBoard, readSave, Session } from '../src/game/session.ts';

function advance(game: Session, ms: number) {
  for (let t = 0; t < ms; t += 10) game.tick(10);
}

test('the board stays inside the walls and a brief soft-drop tap descends', () => {
  const game = new Session(newSave());
  game.start(12);
  const firstY = game.snapshot.active!.y;
  game.press('down');
  game.release('down');
  advance(game, 40);
  ok(game.snapshot.active!.y > firstY);
  game.press('left');
  advance(game, 600);
  const atWall = game.snapshot.active!.x;
  game.release('left');
  advance(game, 100);
  equal(game.snapshot.active!.x, atWall);
  equal(cellsFor(game).length, 200);
  game.primary();
  ok(game.snapshot.board.some((row) => row.some(Boolean)));
});

test('all four clear bonuses apply separately from drop points; speed changes every 20 lines', () => {
  const game = new Session(newSave());
  let seed = 0;
  for (; seed < 50; seed++) {
    game.start(seed);
    if (game.snapshot.active?.kind === 'I') break;
  }
  equal(game.snapshot.active?.kind, 'I');
  game.rotate();
  const column = getGhostCells(game.snapshot)[0][0];
  for (const [lines, points] of [[1, 100], [2, 300], [3, 700], [4, 1500]]) {
    const rows = Array.from({ length: BOARD_HEIGHT }, (_, y) =>
      Array.from({ length: BOARD_WIDTH }, (_, x) => y >= BOARD_HEIGHT - lines && x !== column ? 'T' as const : null),
    );
    game.start(seed, rows);
    game.rotate();
    game.primary();
    const before = game.points;
    game.togglePause();
    advance(game, 600);
    equal(game.snapshot.lines, 0);
    game.togglePause();
    advance(game, 600);
    equal(game.snapshot.lines, lines);
    equal(game.points, before + points);
  }
  deepEqual([19, 20, 40, 100].map((lines) => levelAt(1, lines)), [1, 2, 3, 6]);
});

test('a saved round restores paused without stuck input and continues with its original queue', () => {
  const game = new Session(newSave());
  game.start(7);
  game.primary();
  game.press('right');
  const restored = new Session(readSave(JSON.stringify(game.save())));
  equal(restored.phase, 'paused');
  deepEqual(restored.snapshot.board, game.snapshot.board);
  deepEqual(restored.snapshot.active, game.snapshot.active);
  deepEqual(restored.snapshot.queue, game.snapshot.queue);
  equal(restored.snapshot.autoshift.direction, 0);
  restored.primary();
  advance(restored, 200);
  equal(restored.snapshot.active!.x, game.snapshot.active!.x);
});

test('top-out preserves the result; reset and restart keep scoring wired', () => {
  const game = new Session(newSave());
  game.togglePause();
  equal(game.phase, 'ready');
  game.start(12);
  for (let i = 0; i < 40 && game.phase === 'playing'; i++) {
    game.primary();
    advance(game, 100);
  }
  equal(game.phase, 'ended');
  game.togglePause();
  equal(game.phase, 'ended');
  ok(game.points > 0);
  equal(game.save().last, game.points);
  equal(game.save().round, null);
  game.reset();
  equal(game.phase, 'ready');
  game.primary();
  game.primary();
  ok(game.points > 0);
});

test('invalid saves fall back and preset rows always have an opening', () => {
  deepEqual(readSave('{'), newSave());
  equal(readSave('{"version":1,"round":{"score":8,"state":{"version":1,"state":{}}}}').round, null);
  const board = openingBoard(9, () => .5);
  equal(board.filter((row) => row.some(Boolean)).length, 9);
  ok(board.every((row) => row.includes(null)));
});
