// See docs/song-maker-scores.md for the public-domain editions and reductions.
// Pitch names use scientific octaves. Durations are counts of grid cells.
window.songScores = (() => {
  const pitch = name => 12 * (Number(name.at(-1)) + 1)
    + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[name[0]]
    + Number(name.includes('#'));

  function piano(tempo, bars, beats, subdivision, rootNote, octaves, scale = 'major') {
    const notes = [];
    function play(time, pitchName, duration, velocity) {
      notes.push({ time, note: pitch(pitchName), duration, velocity });
    }
    const percussion = [];
    function hit(time, note, duration, velocity) {
      percussion.push({ time, note, duration, velocity });
    }
    return { options: { tempo, bars, beats, subdivision, rootNote, octaves, scale, instrument: 'piano', percussion: 'kit' }, notes, percussion, play, hit };
  }

  // First violin, Mus.ms. 16481/8, leaf 1, bars 3–14.
  const theme = [
    'F#5 E5 D5 C#5',
    'B4 A4 B4 C#5',
    'D5 C#5 B4 A4',
    'G4 F#4 G4 E4',
    'D4 F#4 A4 G4 F#4 D4 F#4 E4',
    'D4 B3 D4 A4 G4 B4 A4 G4',
    'F#4 D4 E4 C#5 D5 F#5 A5 A4',
    'B4 G4 A4 F#4 D4 D5 D5 C#5',
    'D5 C#5 D5 D4 C#4 A4 G4 F#4 D4 D5 C#5 B4 C#5 F#5 A5 B5',
    'G5 F#5 E5 G5 F#5 E5 D5 C#5 B4 A4 G4 F#4 E4 G4 F#4 E4',
    'D4 E4 F#4 G4 A4 E4 A4 G4 F#4 B4 A4 G4 A4 G4 F#4 E4',
    'D4 B3 B4 C#5 D5 C#5 B4 A4 G4 F#4 E4 B4 A4 B4 A4 G4',
  ].map(bar => bar.split(' '));

  function canonExcerpt(withDrums = false) {
    // Pachelbel, P.37, Berlin Mus.ms. 16481/8, fol. 1. Start with violin I
    // over the ground, omitting the two bars of bass alone.
    const score = piano(68, 16, 4, 4, 38, 4);
    const ground = 'D3 A2 B2 F#2 G2 D2 G2 A2'.split(' ');
    const broken = 'A3 E3 F#3 C#3 D3 A2 D3 E3'.split(' ');
    function voice(bar, phrase, level) {
      const length = 16 / phrase.length;
      phrase.forEach((name, index) => {
        const offset = index * length;
        const accent = offset === 0 ? 1 : offset % 4 === 0 ? .94 : .85;
        score.play(bar * 16 + offset, name, length, level * accent);
      });
    }
    for (let bar = 0; bar < 16; bar++) {
      for (let beat = 0; beat < 4; beat++) {
        const chord = (bar % 2) * 4 + beat;
        const time = bar * 16 + beat * 4;
        score.play(time, ground[chord], 4, beat === 0 ? .48 : .40);
        if (bar < 4 || bar >= 12) score.play(time + 2, broken[chord], 2, .27);
        // A quiet kick on beats one and three, with a soft snare on two and
        // four. The accents follow the ground bass and leave the theme clear.
        if (withDrums) score.hit(time, beat % 2, 1, beat % 2 === 0 ? .17 : .10);
      }
      // Let the returning theme settle back into the opening for the loop.
      voice(bar, theme[bar % 12], bar >= 14 ? .72 : bar >= 8 && bar < 12 ? .81 : .89);
      if (bar >= 2 && bar < 12) voice(bar, theme[bar - 2], .46);
      if (bar >= 4 && bar < 12) voice(bar, theme[bar - 4], .32);
      if (bar >= 14) voice(bar, theme[bar - 14], .39);
    }
    return score;
  }

  // Each row is a measure. Durations are cells, '-' is a rest.
  function phrase(score, bar, line, step, level, shift = 0) {
    const { beats, subdivision } = score.options;
    const size = beats * subdivision;
    let offset = 0;
    let previous;
    for (const token of line.split(' ')) {
      const [name, count] = token.split('/');
      const duration = count ? Number(count) : step;
      const accent = offset === 0 ? 1 : offset % subdivision === 0 ? .94 : .85;
      // Let the first strike carry the line through repeated sixteenths.
      const touch = duration === 1 && previous === name && offset % subdivision !== 0
        ? (offset % 2 === 0 ? .76 : .57) : 1;
      if (name !== '-') score.notes.push({
        time: bar * size + offset, note: pitch(name) + shift, duration, velocity: level * accent * touch,
      });
      previous = name;
      offset += duration;
    }
    if (offset !== size) throw Error('Incomplete measure ' + (bar + 1) + ': ' + line);
  }

  // Berlin Mus.ms. 16481/8, leaves 1–3. The first violin is the model for
  // the other two voices until the final cadence. Reduce the fastest ornaments
  // to sixteenths so the different lines remain audible on one piano.
  function canon() {
    const score = piano(68, 57, 4, 4, 38, 5, 'chromatic');
    const lines = [
      ...theme.map(notes => notes.join(' ')),
      // 15–18
      'F#4 F#5 E5/4 - D5 E5/4',
      'B5 A5 B5 C#6',
      'D6 D5 C#5/4 - A4 D5/4',
      'D5/6 D5 D5 G5 F#5 A5',
      // 19–22
      'A5 F#5 A5 F#5 D4 A4 D5 F#5 E5 D5 C#5 B4 A4 G4 F#4 E4',
      'D4 F#4 A4 F#4 D4 E4 F#4 G4 A4 B4 C#5 D5 E5 F#5 G5 A5',
      'F#5 D5 F#5 E5 C#5 B4 A4 C#5 D5 B4 D5 C#5 G4 F#4 B4 A4',
      'B4 D5 B4 G4 F#4 A4 D5 F#5 B4 E5 D5 B4 C#5 E5 C#5 A4',
      // 23–26, leave space for the replies
      'D5 - C#5 - A4 - D5 -',
      'D4 - D4 - D4 - E4 -',
      '- A4 - A4 - F#4 - A4',
      '- G4 - F#4 - G4 - E5',
      // 27–34
      'F#5 F#4 G4 F#4 E4 E5 F#5 E5 D5 F#4 D4 B4 A4 C#4 B3 C#4',
      'D4 B4 C#5 B4 A4 C#4 B3 C#4 B3 B4 A4 B4 C#5 D4 C#4 D4',
      'D4 D5 E5 D5 C#5 C#4 D4 C#4 B3 B4 A4 B4 C#5 C#4 F#4 E4',
      'D4 D5 E5 A5 F#5 F#4 B4 F#5 D5 G5 F#5 G5 E5 A4 G4 A4',
      'F#4 A4 A4 A4 A4 A4 A4 A4 F#4 F#4 F#4 F#4 F#4 F#4 A4 A4',
      'G4 G4 G4 D5 D5 D5 D5 D5 D5 D5 B4 B4 A4 A4 E5 C#5',
      'B4 F#5 F#5 F#5 E5 E5 E5 E5 D5 D5 D5 D5 A5 A5 A5 A5',
      'B5 B5 B5 B5 A5 A5 A5 A5 C#6 C#6 C#6 C#6 D6 D6 D6 D6',
      // 35–38
      'D5 D4 E4 F#4 D4 B3 D5 E5 F#5 D5 B4 C#4 D4 C#4 B3 C#4',
      'D4 G4 F#4 E4 G4 F#4 D4 E4 F#4 G4 A4 B4 A4 G4 F#4 E4',
      'F#4 D5 C#5 D5 F#4 A4 B4 A4 F#4 D5 E5 F#5 E5 D5 C#5 B4',
      'B4 B4 A4 B4 C#5 D5 F#5 D5 G5 D5 B4 A4 A4 E4 A4 A4',
      // 39–46
      'A4/6 A4/2 C#4/6 A4/2',
      'G4/4 A4/4 G4/2 D4/2 D4/3 C#4/1',
      'D4 D5 C#5/4 B4/4 A4/4',
      'D4/3 E4/1 F#4/4 B4/4 E4/3 E4/1',
      'F#4/3 F#5/1 F#5 G5 F#5 E5 D5/3 D5/1 D5 E5 D5 C#5',
      'B4/4 D5/4 D5 C5 B4 C5 A4/3 A4/1',
      'A4/3 A5/1 A5 B5 A5 G5 F#5/3 F#5/1 F#5 G5 F#5 E5',
      'D5 C5 B4 C5 A4/3 A4/1 G4/2 D5/2 C#5/3 C#5/1',
      // 47–52
      'D5 D5 C#5/4 B4/4 A4/4',
      'A4 G4/4 F#4 F#4/3 E4/1 E4/4',
      'F#4 F#5/4 E5 D5 D6/4 C6',
      'B5/4 D6 B5 C#6/4 B5/4',
      'B5/4 A4/3 G4/1 F#4/4 F#5/3 E5/1',
      'D5/6 D5/2 D5/4 C#5/4',
      // 53–56
      'D5 C#4 B3 C#5 B4 A3 G3 A4',
      'G4 A5 F#5 F#4 E4 B4 E4 E5',
      'F#5 F#4 E4 E5 D5 D4 B3 B4',
      'B4 B5 A5 A4 G4 E5 A4 A4',
    ];
    for (let bar = 0; bar < 56; bar++) {
      const bass = bar % 2 ? ['G2', 'D2', 'G2', 'A2'] : ['D3', 'A2', 'B2', 'F#2'];
      bass.forEach((key, beat) => score.play(bar * 16 + beat * 4, key, 4, beat ? .34 : .42));
      for (let part = 0; part < 3; part++) {
        const i = bar - 2 - part * 2;
        if (i < 0) continue;
        const line = lines[i];
        const step = line.includes('/') ? (i >= 40 && i < 44 ? 1 : 2) : 16 / line.split(' ').length;
        const weight = i < 4 ? .86 : i < 12 ? .78 : i >= 48 ? .66 : .72;
        const focus = bar >= 22 && bar < 26 ? [1, .85, .76] : [1, .62, .48];
        const treble = i >= 30 && i <= 31 ? .69 : 1;
        phrase(score, bar, line, step, weight * focus[part] * treble);
      }
    }
    for (const key of ['D2', 'A2', 'D3', 'F#4', 'A4', 'D5']) {
      score.play(56 * 16, key, 12, key === 'D5' ? .62 : .32);
    }
    return score;
  }

  // Beethoven Op. 125, IV, the complete 24-bar joy theme. Start in the
  // middle register, then pass the theme up an octave over moving bass.
  function ode() {
    const score = piano(104, 48, 4, 2, 38, 4);
    const a = ['F#4 F#4 G4 A4', 'A4 G4 F#4 E4', 'D4 D4 E4 F#4'];
    const close = [...a, 'E4/3 D4/1 D4/4'];
    const answer = [
      'E4 E4 F#4 D4', 'E4 F#4/1 G4/1 F#4 D4',
      'E4 F#4/1 G4/1 F#4 E4', 'D4 E4 A3/4', ...close,
    ];
    const melody = [...a, 'F#4/3 E4/1 E4/4', ...close, ...answer, ...answer];
    // One bass and one answering tone per half measure.
    const opening = ['D3 A3 A2 E3', 'D3 A3 A2 C#3', 'B2 F#3 G2 D3'];
    const resolve = [...opening, 'A2 E3 D3 F#3'];
    const bridge = ['A2 E3 D3 A3', 'A2 C#3 B2 F#3', 'G2 B2 D3 F#3', 'G2 B2 A2 E3', ...resolve];
    const harmony = [...opening, 'D3 F#3 A2 C#3', ...resolve, ...bridge, ...bridge];
    for (let bar = 0; bar < score.options.bars; bar++) {
      const i = bar % 24;
      const second = bar >= 24;
      const lift = [0, .04, .08, .05, .09, .03][Math.floor(i / 4)];
      const level = (second ? .78 : .65) + lift;
      phrase(score, bar, melody[i], 2, level, second ? 12 : 0);
      if (bar < 4) continue;
      const [bass, third, next, top] = harmony[i].split(' ');
      const time = bar * 8;
      score.play(time, bass, 4, second ? .41 : .31);
      score.play(time + 4, next, 4, second ? .38 : .3);
      if (bar >= 12) {
        score.play(time + 2, third, 2, .26);
        score.play(time + 6, top, 2, .23);
      }
      if (bar >= 40) phrase(score, bar, melody[i], 2, .38);
    }
    return score;
  }

  function elise() {
    // One editor beat is an eighth. Twelve cells represent both triplets
    // and thirty-seconds without swinging the rhythm.
    const score = piano(144, 125, 3, 12, 33, 6, 'chromatic');
    score.options.beatUnit = 8;
    // Mutopia 931 contains both volta endings in sequence. Follow the
    // repeat signs, taking each ending only on its corresponding pass.
    let start = 0;
    function passage(first, end, level) {
      for (const [bar, offset, note, duration, hand] of window.eliseNotes) {
        const at = bar * 36 + offset;
        if (at < first || at >= end) continue;
        const time = start + at - first;
        const beat = (time + 24) % 36;
        const accent = beat === 0 ? 1 : beat % 12 === 0 ? .94 : .86;
        const melody = !hand || note >= 72;
        const touch = duration <= 2 ? .62 : note >= 88 ? .80 : 1;
        const balance = melody ? (note < 69 ? .82 : 1) : (beat === 0 ? .60 : .48);
        score.notes.push({ time, note, duration, velocity: level * accent * touch * balance });
      }
      start += end - first;
    }
    passage(0, 8 * 36, .72);
    passage(0, 7 * 36 + 12, .63);
    passage(8 * 36, 23 * 36, .76);
    passage(9 * 36, 22 * 36, .68);
    passage(23 * 36, 31 * 36, .80);
    passage(31 * 36, 39 * 36, .74);
    passage(39 * 36, 61 * 36, .68);
    passage(61 * 36, 78 * 36, .75);
    passage(78 * 36, 84 * 36, .71);
    passage(84 * 36, 98 * 36, .67);
    passage(98 * 36, 104 * 36 + 12, .60);
    return score;
  }

  // A real piano has one hammer per pitch. Merge unisons and release the
  // previous note before another voice strikes that key again.
  function arrange(makeScore) {
    return () => {
      const { options, notes, percussion } = makeScore();
      const last = new Map();
      const events = [];
      notes.sort((a, b) => a.time - b.time || a.note - b.note);
      for (const event of notes) {
        const previous = last.get(event.note);
        if (previous?.time === event.time) {
          previous.duration = Math.max(previous.duration, event.duration);
          previous.velocity = Math.max(previous.velocity, event.velocity);
          continue;
        }
        if (previous) previous.duration = Math.min(previous.duration, event.time - previous.time);
        last.set(event.note, event);
        events.push(event);
      }
      return { options, notes: events, percussion: percussion || [] };
    };
  }
  return {
    '卡农': arrange(canon),
    '卡农 · 纯钢琴短版': arrange(canonExcerpt),
    '卡农 · 轻鼓短版': arrange(() => canonExcerpt(true)),
    '欢乐颂': arrange(ode),
    '致爱丽丝': arrange(elise),
  };
})();
