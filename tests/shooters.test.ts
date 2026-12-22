import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crc32 } from 'node:zlib';
import { zipSync } from 'fflate';
import { createRange } from '../src/range/game.ts';
import { arcadeArchives, checkArcadeArchive } from '../src/arcade/archives.ts';
import { validateGunSmoke } from '../src/nes/gunsmoke.ts';

test('双人 EBD 和 MVS 严格校验成员内容，错误版本不能启动', async () => {
  for (const [spec, count] of [[arcadeArchives.ssriders.game, 10], [arcadeArchives.twinspri.game, 9]] as const) {
    const members = Object.entries(spec.members);
    assert.equal(members.length, count);
    assert.deepEqual(Object.keys(spec.checksums!), Object.keys(spec.members));
    const files = Object.fromEntries(members.map(([path, size]) => [path, new Uint8Array(size)]));
    const file = new File([zipSync(files, { level: 1 })], spec.name);
    await assert.rejects(checkArcadeArchive(file, spec), /校验失败/);
    const wrongName = new File([file], 'ssriders.zip');
    await assert.rejects(checkArcadeArchive(wrongName, spec), /文件须为/);
    // A separate, synthetic manifest verifies the positive path without using game data.
    const checksums = Object.fromEntries(Object.entries(files).map(([k, bytes]) => [k, crc32(bytes)]));
    await checkArcadeArchive(file, { ...spec, checksums });
  }
  const rom = new Uint8Array(131088);
  rom.set([0x4e, 0x45, 0x53, 0x1a, 8, 0, 0x20]);
  assert.throws(() => validateGunSmoke(rom), /Gun.Smoke/);
});

test('三向靶场按键组合分别向左、右、正前方射击', () => {
  for (const [keys, dx] of [[[0], -3], [[8], 3], [[0, 8], 0]] as const) {
    const game = createRange('crossfire', () => {});
    for (const id of keys) game.input(id, true);
    game.tick();
    assert.equal(game.shots[0].vx, dx);
  }
});

test('原创练习双人合作、对局、计时结束和开始键重开', () => {
  for (const mode of ['orbit', 'trail', 'crossfire'] as const) {
    const game = createRange(mode, () => {});
    game.input(0, true);
    if (mode === 'crossfire') game.input(8, true);
    else game.input(16, true);
    for (let i = 0; i < 1800; i++) game.tick();
    assert.equal(game.phase, 'over');
    assert.equal(game.seconds, 0);
    assert.ok(game.players.some(p => p.score > 0));
    if (mode === 'orbit') assert.equal(game.result, '平局');
    if (mode === 'trail') assert.match(game.result, /合作命中/);
    game.input(3, true);
    assert.equal(game.seconds, 30);
    assert.ok(game.players.every(p => p.score === 0));
  }
});
