// Render short windows from the live sampler's decoded buffers. A full-length
// offline transport keeps thousands of future nodes alive at the same time.
window.renderSongWave = async function (options, tracks, samples, encode) {
  const cell = 60 / options.tempo / options.subdivision;
  const events = [];
  const gain = 10 ** (-11 / 20);
  for (const drum of [false, true]) {
    const key = drum ? 'percussion' : 'instrument';
    const bank = Object.entries(samples[options[key]]).map(([name, sample]) => {
      const note = drum ? Number(name) : 12 * (Number(name.at(-1)) + 1)
        + { C: 0, 'D#': 3, 'F#': 6, A: 9 }[name.slice(0, -1)];
      return { note, buffer: sample.get() };
    }).sort((a, b) => b.note - a.note);
    tracks[key].forEach(event => {
      const { note, time, duration } = event;
      const nearest = bank.reduce((a, b) => Math.abs(a.note - note) <= Math.abs(b.note - note) ? a : b);
      const rate = 2 ** ((note - nearest.note) / 12);
      const start = time * cell;
      const release = drum ? Infinity : start + duration * cell;
      const end = Math.min(start + nearest.buffer.duration / rate, release + .4);
      const accent = time % options.subBeatsPerBar === 0 ? 1 : time % options.subdivision === 0 ? .8 : .64;
      events.push({ start, release, end, buffer: nearest.buffer, rate, volume: gain * (event.velocity ?? accent) });
    });
  }
  const hz = events[0].buffer.sampleRate;
  const frames = Math.round(options.totalSubBeats * cell * hz);
  const chunks = [];
  let header;
  for (let at = 0; at < frames; at += 8 * hz) {
    const length = Math.min(8 * hz, frames - at);
    const context = new OfflineAudioContext(2, length, hz);
    const from = at / hz;
    for (const event of events) {
      if (event.end <= from || event.start >= from + length / hz) continue;
      const source = context.createBufferSource();
      const amp = context.createGain();
      source.buffer = event.buffer;
      source.playbackRate.value = event.rate;
      const elapsed = Math.max(0, from - event.release);
      amp.gain.value = event.volume * Math.exp(-elapsed / .08);
      if (Number.isFinite(event.release)) {
        amp.gain.setTargetAtTime(0, Math.max(0, event.release - from), .08);
      }
      source.connect(amp).connect(context.destination);
      source.start(Math.max(0, event.start - from), Math.max(0, from - event.start) * event.rate);
      source.stop(event.end - from);
    }
    const audio = await context.startRendering();
    // A held note can run up to the last grid cell. Taper only the final
    // 25 ms of the song, even if that crosses a window boundary.
    const fade = Math.round(hz * .025);
    if (at + length > frames - fade) {
      for (let channel = 0; channel < audio.numberOfChannels; channel++) {
        const pcm = audio.getChannelData(channel);
        for (let i = Math.max(0, frames - fade - at); i < length; i++) {
          pcm[i] *= (frames - at - i - 1) / (fade - 1);
        }
      }
    }
    const data = encode(audio);
    if (!header) header = new DataView(data.slice(0, 44));
    chunks.push(new Uint8Array(data, 44));
  }
  header.setUint32(4, 36 + frames * 4, true);
  header.setUint32(40, frames * 4, true);
  return new Blob([header, ...chunks], { type: 'audio/wav' });
};

// The editor supplies the current audio engine when the user opens the dialog.
window.openSongExport = function (engine) {
  const dialog = document.getElementById('song-export');
  const status = dialog.querySelector('[role="status"]');
  const buttons = dialog.querySelectorAll('button');
  status.textContent = '';
  dialog.oncancel = event => {
    if (dialog.hasAttribute('aria-busy')) event.preventDefault();
  };
  dialog.onclick = async event => {
    const format = event.target.dataset.format;
    if (!format || dialog.hasAttribute('aria-busy')) return;
    dialog.setAttribute('aria-busy', 'true');
    buttons.forEach(button => { button.disabled = true; });
    try {
      if (format === 'wav') {
        status.textContent = '正在生成音频…';
        await engine.generateWave('song-maker');
      } else {
        engine.downloadMidi();
      }
      dialog.close();
    } catch {
      status.textContent = '导出失败，请重试。';
    } finally {
      dialog.removeAttribute('aria-busy');
      buttons.forEach(button => { button.disabled = false; });
    }
  };
  dialog.showModal();
};

// Called once after the editor creates its tracks and native undo stack.
window.mountSongTools = function ({ options, tracks, engine, grid, change, refresh, parseMidi }) {
  const tools = document.getElementById('score-tools');
  const length = tools.querySelector('#song-length select');
  const [minus, plus] = tools.querySelectorAll('#song-length button');
  const scores = tools.querySelector('#more-scores');
  const current = tools.querySelector('#current-score');
  const reload = scores.querySelector('[value="reload"]');
  const titles = new Map([['卡农', '卡农 · 钢琴长版'], ['欢乐颂', '欢乐颂 · 钢琴主题']]);
  const titleOf = name => titles.get(name) ?? name;
  const fileInput = tools.querySelector('#score-file');
  const dialog = document.getElementById('score-confirm');
  const maxBars = 192;
  for (let i = 1; i <= maxBars; i++) length.add(new Option(i + ' 小节', i));
  document.getElementById('topbar').append(tools);
  tools.hidden = false;

  function syncLength() {
    length.value = String(options.bars);
    minus.disabled = options.bars <= 1;
    plus.disabled = options.bars >= maxBars;
  }
  options.on('change', syncLength);
  syncLength();

  function confirmEdit(prompt, label, apply) {
    document.getElementById('score-prompt').textContent = prompt;
    dialog.querySelector('[value="accept"]').textContent = label;
    dialog.returnValue = '';
    dialog.onclose = () => {
      if (dialog.returnValue === 'accept') apply();
    };
    dialog.showModal();
  }

  function syncSelection() {
    const name = options.scoreName;
    current.textContent = name ? titleOf(name) : '自定义作品';
    current.title = current.textContent;
    tools.querySelector('#score-action').textContent = name ? '当前曲目' : '选曲';
    reload.hidden = !Object.hasOwn(window.songScores, name);
    scores.value = reload.hidden ? '' : name;
    scores.setAttribute('aria-label', '选择曲目，当前为' + current.textContent);
  }
  options.on('change', syncSelection);
  syncSelection();

  function update(next, reset = false) {
    if (reset) return change(next, true);
    const apply = () => {
      engine.stop();
      const { x, y } = grid.instrument.scroll;
      change(next);
      grid.updateScroll(x, y);
    };
    let clipped = false;
    if (next.bars < options.bars) {
      const end = next.bars * options.subBeatsPerBar;
      for (const track of [tracks.instrument, tracks.percussion]) {
        track.forEach(event => { if (event.time + event.duration > end) clipped = true; });
      }
    }
    if (clipped) {
      confirmEdit('缩短到 ' + next.bars + ' 小节会截去末尾的音符。可以用「撤销」恢复。', '缩短画卷', apply);
    } else apply();
  }
  function resize(bars) {
    syncLength();
    if (bars !== options.bars && bars >= 1 && bars <= maxBars) update({ ...options.toJSON(), bars });
  }
  minus.onclick = () => resize(options.bars - 1);
  plus.onclick = () => resize(options.bars + 1);
  length.onchange = () => resize(Number(length.value));

  function load(name, score) {
    const apply = () => {
      engine.resumeContext();
      engine.stop();
      // One native history entry restores both tracks and all previous settings.
      const settings = { ...options.toJSON(), beatUnit: 4, ...score.options, scoreName: name };
      settings.rootPitch = settings.rootNote % 12;
      settings.rootOctave = Math.floor(settings.rootNote / 12);
      change(settings, true);
      for (const { time, note, duration, velocity } of score.notes) {
        tracks.instrument.add(time, note, duration, false, velocity);
      }
      for (const { time, note, duration, velocity } of score.percussion) {
        tracks.percussion.add(time, note, duration, false, velocity);
      }
      // Open around the first phrase, even on a vertically scrolling score.
      const start = score.notes.find(note => note.velocity >= .55) ?? score.notes[0];
      const length = grid.instrument.getScrollLength().y;
      const ratio = start ? 1 - (start.note - settings.rootNote) / (12 * settings.octaves) : .5;
      grid.updateScroll(0, Math.max(0, length * ratio));
      refresh();
    };
    if (tracks.instrument.timeline.length || tracks.percussion.timeline.length) {
      confirmEdit('载入《' + titleOf(name) + '》将替换当前作品。可以用「撤销」恢复。', '载入曲谱', apply);
    } else apply();
  }
  for (const [name, build] of Object.entries(window.songScores)) {
    const { bars, beats, tempo } = build().options;
    const seconds = Math.round(bars * beats * 60 / tempo);
    const duration = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    scores.querySelector('#library').append(new Option(titleOf(name) + '　' + duration, name));
  }
  scores.onchange = () => {
    const name = scores.value === 'reload' ? options.scoreName : scores.value;
    syncSelection(); // Keep the loaded title until a replacement is accepted.
    if (name === 'import') fileInput.click();
    else if (Object.hasOwn(window.songScores, name)) load(name, window.songScores[name]());
  };
  fileInput.onchange = async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw Error('文件超过 1 MB。');
      const data = new Uint8Array(await file.arrayBuffer());
      const score = window.readSongMidi(parseMidi(data), maxBars);
      load('本机 · ' + file.name.replace(/\.midi?$/i, ''), score);
    } catch (error) {
      const reason = error instanceof Error && /[一-龥]/.test(error.message)
        ? error.message : '请选择有效的 MIDI 文件。';
      window.alert('未能导入。' + reason);
    }
  };
  return update;
};
