import { createHash } from 'node:crypto';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

type Score = {
  options: { bars: number; beats: number; beatUnit?: number; tempo: number; subdivision: number; rootNote: number; octaves: number; scale: string };
  notes: { time: number; note: number; duration: number; velocity: number }[];
  percussion: { time: number; note: number; duration: number; velocity: number }[];
};
const root = new URL('../public/replicas/song-maker/client/', import.meta.url);
const context = { window: {} };
const read = (file: string) => runInNewContext(readFileSync(new URL(file, root), 'utf8'), context);
read('elise.js');
const scores: Record<string, () => Score> = read('scores.js');
const readMidi: (midi: unknown, limit: number) => Score = read('midi.js');

test('all piano parts fit the editor and release a key before repeating it', () => {
  assert.deepEqual(Object.keys(scores), ['卡农', '卡农 · 纯钢琴短版', '卡农 · 轻鼓短版', '欢乐颂', '致爱丽丝']);
  for (const build of Object.values(scores)) {
    const { options: o, notes } = build();
    const ends = new Map<number, number>();
    assert.ok(notes.length > 0);
    for (const { time, note, duration, velocity } of notes) {
      const pitch = note - o.rootNote;
      assert.ok(pitch >= 0 && pitch < o.octaves * 12);
      if (o.scale === 'major') assert.ok([0, 2, 4, 5, 7, 9, 11].includes(pitch % 12));
      assert.ok(velocity > 0 && velocity <= 1);
      assert.ok(Number.isInteger(time) && time >= (ends.get(note) ?? 0));
      assert.ok(Number.isInteger(duration) && duration >= 1 && time + duration <= o.bars * o.beats * o.subdivision);
      ends.set(note, time + duration);
    }
    for (const { time, note, duration, velocity } of build().percussion) {
      assert.ok(time >= 0 && time + duration <= o.bars * o.beats * o.subdivision);
      assert.ok(note === 0 || note === 1);
      assert.ok(velocity > 0 && velocity <= 1);
    }
  }
});

test('Canon keeps the D major theme, ground bass, staggered entries and shorter variations', () => {
  const { options: o, notes, percussion: silent } = scores['卡农 · 纯钢琴短版']();
  assert.equal(o.scale, 'major');
  assert.equal(silent.length, 0);
  // Hash of the 357 piano events in the previously auditioned 0b178c6.
  assert.equal(createHash('sha256').update(JSON.stringify(notes)).digest('hex'),
    '7cabba3cd0abc03668ad3a56ba9fe9bb5f2dbc8ce82fdb331b0db3bff88b17f4');
  assert.deepEqual([o.tempo, o.bars, o.beats, o.subdivision], [68, 16, 4, 4]);
  const ground = [50, 45, 47, 42, 43, 38, 43, 45];
  const violin = [78, 76, 74, 73, 71, 69, 71, 73];
  for (let i = 0; i < 64; i++) {
    const bass = notes.find(e => e.time === i * 4 && e.note === ground[i % 8]);
    assert.ok(bass);
    if (i < 8) {
      const lead = notes.find(e => e.time === i * 4 && e.note === violin[i]);
      assert.ok(lead && lead.velocity > bass.velocity && lead.duration === 4);
      for (const offset of [32, 64]) assert.ok(notes.some(e => e.time === i * 4 + offset && e.note === violin[i]));
    }
  }
  assert.ok(notes.some(e => e.duration === 1));
  assert.ok(notes.some(e => e.duration === 2));
  const { percussion, notes: piano } = scores['卡农 · 轻鼓短版']();
  assert.deepEqual(piano, notes);
  assert.equal(percussion.length, 64);
  assert.ok(percussion.filter(e => e.note === 0).every(e => e.velocity === .17));
  assert.ok(percussion.filter(e => e.note === 1).every(e => e.velocity === .10));
});

test('Canon has the ground alone, three entries, variations and a D cadence', () => {
  const { notes, options, percussion } = scores['卡农']();
  assert.equal(options.bars, 57);
  assert.equal(percussion.length, 0);
  assert.deepEqual(Array.from(notes.slice(0, 8), n => n.note), [50, 45, 47, 42, 43, 38, 43, 45]);
  for (const start of [32, 64, 96]) {
    [78, 76, 74, 73].forEach((pitch, i) => assert.ok(notes.some(n => n.time === start + i * 4 && n.note === pitch)));
  }
  assert.ok(notes.some(n => n.time >= 16 * 30 && n.note >= 84));
  const roll = notes.filter(n => n.note === 69 && n.time >= 30 * 16 + 4 && n.time < 30 * 16 + 8);
  assert.equal(roll.length, 4);
  assert.ok(roll[0].velocity > roll[2].velocity && roll[2].velocity > roll[1].velocity);
  // The octave leap and C natural are repeated in the following voices.
  for (const bar of [48, 50, 52]) {
    assert.ok(notes.some(n => n.time === bar * 16 + 10 && n.note === 86));
    assert.ok(notes.some(n => n.time === bar * 16 + 14 && n.note === 84));
  }
  assert.deepEqual(Array.from(notes.filter(n => n.time === 56 * 16), n => n.note), [38, 45, 50, 66, 69, 74]);
});

test('Ode includes the contrasting phrase and its upper-register return', () => {
  const { notes, options } = scores['欢乐颂']();
  assert.equal(options.bars, 48);
  for (const cycle of [0, 1]) {
    const from = (cycle * 24 + 8) * 8;
    const keys = notes.filter(n => n.time >= from && n.time < from + 16 && n.velocity > .5);
    assert.deepEqual(Array.from(keys, n => n.note - 12 * cycle), [64, 64, 66, 62, 64, 66, 67, 66, 62]);
  }
});

test('WoO 59 plays the repeats, fast episodes, bass octaves and final A', () => {
  const { notes, options: o } = scores['致爱丽丝']();
  assert.deepEqual([o.beats, o.beatUnit, o.tempo, o.bars, o.subdivision], [3, 8, 144, 125, 12]);
  for (const start of [0, 8 * 36]) {
    const head = notes.filter(n => n.time >= start && n.time < start + 48);
    assert.deepEqual(Array.from(head, n => n.note), [76, 75, 76, 75, 76, 71, 74, 72]);
  }
  assert.ok(notes.some(n => n.note === 100 && n.duration === 4));
  assert.ok(notes.some(n => n.duration === 3));
  assert.deepEqual(Array.from(notes.slice(-3), n => n.note), [33, 45, 69]);
  assert.equal(notes.at(-1)!.time, 4476);
});

test('MIDI import preserves soft dynamics, timing, drums and rests, or refuses unsupported files', () => {
  const header = { ticksPerBeat: 480, format: 1 };
  const track = [
    { deltaTime: 0, type: 'setTempo', microsecondsPerBeat: 500000 },
    { deltaTime: 0, type: 'timeSignature', numerator: 4, denominator: 4 },
    { deltaTime: 120, type: 'noteOn', channel: 1, noteNumber: 60, velocity: 72 },
    { deltaTime: 360, type: 'noteOff', channel: 1, noteNumber: 60 },
    { deltaTime: 0, type: 'noteOn', channel: 9, noteNumber: 36, velocity: 22 },
    { deltaTime: 120, type: 'noteOn', channel: 9, noteNumber: 36, velocity: 0 },
    { deltaTime: 3240, type: 'endOfTrack' },
  ];
  const score = readMidi({ header, tracks: [track] }, 192);
  assert.deepEqual([score.options.bars, score.options.tempo, score.options.subdivision], [2, 120, 4]);
  assert.deepEqual({ ...score.notes[0] }, { time: 1, note: 60, duration: 3, velocity: 72 / 127 });
  assert.deepEqual({ ...score.percussion[0] }, { time: 4, note: 0, duration: 1, velocity: 22 / 127 });
  assert.throws(() => readMidi({ header, tracks: [track] }, 1), /超过/);
  assert.throws(() => readMidi({ header, tracks: [track.slice(0, 3)] }, 192), /未结束/);
  assert.throws(() => readMidi({ header, tracks: [[...track, { ...track[0], microsecondsPerBeat: 800000 }]] }, 192), /变速/);
});

test('importing a 3/8 grid keeps its eighth-note beat and the last partial bar', () => {
  const score = readMidi({
    header: { ticksPerBeat: 480, format: 0 },
    tracks: [[
      { deltaTime: 0, type: 'setTempo', microsecondsPerBeat: 833333 },
      { deltaTime: 0, type: 'timeSignature', numerator: 3, denominator: 8 },
      { deltaTime: 0, type: 'noteOn', channel: 0, noteNumber: 76, velocity: 80 },
      { deltaTime: 80, type: 'noteOff', channel: 0, noteNumber: 76 },
      { deltaTime: 640, type: 'noteOn', channel: 0, noteNumber: 45, velocity: 40 },
      { deltaTime: 60, type: 'noteOff', channel: 0, noteNumber: 45 },
    ]],
  }, 192);
  const { bars, beats, beatUnit, tempo, subdivision } = score.options;
  assert.deepEqual([bars, beats, beatUnit, tempo, subdivision], [2, 3, 8, 144, 12]);
  assert.deepEqual(Array.from(score.notes, n => [n.time, n.duration]), [[0, 4], [36, 3]]);
});
