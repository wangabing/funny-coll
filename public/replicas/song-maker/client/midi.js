// The editor already bundles midi-file. Convert its parsed events to the
// same two editable tracks as the library, before touching the open work.
window.readSongMidi = function ({ header, tracks }, maxBars) {
  if (![0, 1].includes(header.format) || !(header.ticksPerBeat > 0)) {
    throw Error('仅支持按拍计时的 MIDI 0 或 1 文件。');
  }
  let meter;
  let micros;
  let lastTick = 0;
  const events = [];
  for (const track of tracks) {
    let tick = 0;
    const held = new Map();
    for (const e of track) {
      tick += e.deltaTime;
      if (!Number.isSafeInteger(tick) || e.deltaTime < 0) throw Error('时间数据无效。');
      if (e.type === 'timeSignature') {
        if (meter && (e.numerator !== meter.numerator || e.denominator !== meter.denominator)) {
          throw Error('暂不支持中途变拍的曲谱。');
        }
        meter = e;
      }
      if (e.type === 'setTempo') {
        if (micros && micros !== e.microsecondsPerBeat) throw Error('暂不支持中途变速的曲谱。');
        micros = e.microsecondsPerBeat;
      }
      if (e.type !== 'noteOn' && e.type !== 'noteOff') continue;
      const key = e.channel * 128 + e.noteNumber;
      const previous = held.get(key);
      if (previous) {
        if (tick > previous.start) events.push({ ...previous, end: tick });
        held.delete(key);
      }
      if (e.type === 'noteOn' && e.velocity > 0) {
        held.set(key, { start: tick, note: e.noteNumber, velocity: e.velocity / 127, drum: e.channel === 9 });
      }
    }
    if (held.size) throw Error('曲谱中有未结束的音符。');
    lastTick = Math.max(tick, lastTick);
  }
  if (!events.length || events.length > 10000) throw Error('曲谱需要包含 1 至 10000 个音符。');
  const { numerator: beats = 4, denominator: beatUnit = 4 } = meter ?? {};
  const tempo = Math.round(6e7 / (micros ?? 500000) * beatUnit / 4);
  if (beats < 2 || beats > 7 || ![4, 8].includes(beatUnit) || tempo < 40 || tempo > 240) {
    throw Error('拍号或速度超出了画卷可用范围。');
  }
  const ticks = header.ticksPerBeat * 4 / beatUnit;
  // Prefer a readable grid. Use twelfths for mixed triplets and straight notes.
  const subdivision = [2, 3, 4, 6, 8, 12].find(div => events.every(e =>
    [e.start, e.end].every(t => Number.isInteger(t * div / ticks)))) ?? 12;
  const cell = tick => Math.round(tick * subdivision / ticks);
  let end = cell(lastTick);
  const notes = [];
  const percussion = [];
  const previous = new Map();
  let low = 127;
  let high = 0;
  events.sort((a, b) => a.start - b.start || a.note - b.note);
  for (const event of events) {
    const time = cell(event.start);
    const note = event.drum ? Number(![35, 36].includes(event.note)) : event.note;
    const key = event.drum ? note + 128 : note;
    if (!event.drum) {
      low = Math.min(low, note);
      high = Math.max(high, note);
    }
    const duration = Math.max(1, cell(event.end) - time);
    end = Math.max(end, time + duration);
    const last = previous.get(key);
    if (last?.time === time) {
      last.duration = Math.max(last.duration, duration);
      last.velocity = Math.max(last.velocity, event.velocity);
      continue;
    }
    if (last) last.duration = Math.min(last.duration, time - last.time);
    const entry = { time, note, duration, velocity: event.velocity };
    previous.set(key, entry);
    (event.drum ? percussion : notes).push(entry);
  }
  const bars = Math.ceil(end / (subdivision * beats));
  const rootNote = notes.length ? Math.min(low, 71) : 48;
  const octaves = Math.max(2, Math.ceil((high - rootNote + 1) / 12));
  if (rootNote < 12 || high > 119 || octaves > 6) throw Error('音域超过画卷范围，最多支持六个八度。');
  if (bars > maxBars) throw Error('曲谱超过 ' + maxBars + ' 小节，已保留原画卷。');
  return {
    options: { bars, beats, beatUnit, tempo, subdivision, rootNote, octaves, scale: 'chromatic', instrument: 'piano', percussion: 'kit' },
    notes, percussion,
  };
};
