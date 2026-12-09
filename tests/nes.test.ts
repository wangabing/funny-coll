import { deepEqual, equal, notDeepEqual, ok, throws } from 'node:assert/strict';
import { test } from 'node:test';
import { Controller, NES } from 'jsnes';
import { validateRom } from '../src/nes/cartridge.ts';
import { makeDemo } from '../src/nes/demo.ts';
import { dpadSector, sectorKeys } from '../src/nes/dpad.ts';
import { createInput } from '../src/nes/input.ts';

test('touch D-pad resolves all eight directions without jitter near the center or a sector edge', () => {
  const { BUTTON_UP: up, BUTTON_DOWN: down, BUTTON_LEFT: left, BUTTON_RIGHT: right } = Controller;
  const expected = [
    [right], [right, down], [down], [down, left],
    [left], [left, up], [up], [up, right],
  ];
  for (let sector = 0; sector < 8; sector++) {
    const angle = sector * Math.PI / 4;
    equal(dpadSector(Math.cos(angle), Math.sin(angle)), sector);
    deepEqual(sectorKeys[sector], expected[sector]);
  }
  equal(dpadSector(0.22, 0), undefined);
  equal(dpadSector(0.22, 0, 0), 0);
  equal(dpadSector(0.18, 0, 0), undefined);
  equal(dpadSector(1, 0.45, 0), 0);
  equal(dpadSector(1, 0.6, 0), 1);
  equal(dpadSector(1, -0.45, 0), 0);
  equal(dpadSector(1, -0.6, 0), 7);
});

test('homebrew runs at 256x240 with independent controllers and nonzero APU samples', () => {
  let frame = new Uint32Array(0);
  let peak = 0;
  const nes = new NES({
    onFrame: (next) => { frame = new Uint32Array(next); },
    onAudioSample: (left) => { peak = Math.max(peak, Math.abs(left)); },
  });
  nes.loadROM(makeDemo());
  const advance = (count = 8) => { for (let i = 0; i < count; i++) nes.frame(); };
  advance(30);
  peak = 0;
  advance();
  equal(frame.length, 256 * 240);
  ok(new Set(frame).size >= 6);
  equal(peak, 0);
  const original = frame.slice();
  nes.buttonDown(1, Controller.BUTTON_RIGHT);
  nes.buttonDown(1, Controller.BUTTON_A);
  advance();
  nes.buttonUp(1, Controller.BUTTON_RIGHT);
  nes.buttonUp(1, Controller.BUTTON_A);
  notDeepEqual(frame, original);
  ok(peak > 0);
  const playerOne = frame.slice();
  nes.buttonDown(2, Controller.BUTTON_LEFT);
  advance();
  nes.buttonUp(2, Controller.BUTTON_LEFT);
  notDeepEqual(frame, playerOne);
  nes.reset();
  advance();
  deepEqual(frame, original);
});

test('cartridge validator rejects corrupted headers, shortened payloads and PAL files', () => {
  const cart = makeDemo();
  validateRom(cart);
  throws(() => validateRom(new Uint8Array([1, 2, 3])), /iNES/);
  throws(() => validateRom(cart.slice(0, -1)), /卡带不完整/);
  cart[9] = 1;
  throws(() => validateRom(cart), /NTSC/);
});

test('releasing one input source leaves the same button held by another', () => {
  const events: unknown[] = [];
  const input = createInput((target, down) => events.push([...target, down]));
  input.down('keyboard', [1, 7]);
  input.down('finger', [1, 7]);
  input.down('finger2', [1, 0]);
  input.up('keyboard');
  deepEqual(events, [[1, 7, true], [1, 0, true]]);
  input.clear();
  deepEqual(events, [[1, 7, true], [1, 0, true], [1, 7, false], [1, 0, false]]);
});
