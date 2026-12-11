import { Session, SAVE_KEY, readSave, cellsFor, previewFor, type Direction } from './session';
import { gameAnalytics } from './analytics';

const zh = {
  title: '俄罗斯方块', back: '返回合集', board: '棋盘', next: '下一块', score: '分数', last: '上局', best: '纪录', lines: '消行', level: '级别',
  startRows: '起始行', speed: '速度', ready: '待机', playing: '对局中', paused: '已暂停', ended: '本局结束',
  start: '开始', drop: '落下', resume: '继续', pause: '暂停', reset: '重玩', sound: '音效', left: '左移', right: '右移', down: '下移', rotate: '旋转',
};
const en: typeof zh = {
  title: 'Tetris', back: 'Back to collection', board: 'Playfield', next: 'Next', score: 'Score', last: 'Last', best: 'Best', lines: 'Lines', level: 'Level',
  startRows: 'Start rows', speed: 'Speed', ready: 'Ready', playing: 'Playing', paused: 'Paused', ended: 'Game over',
  start: 'Start', drop: 'Drop', resume: 'Resume', pause: 'Pause', reset: 'Reset', sound: 'Sound', left: 'Move left', right: 'Move right', down: 'Soft drop', rotate: 'Rotate',
};
const keyActions = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'rotate', Space: 'primary', KeyP: 'pause', KeyR: 'reset', KeyS: 'sound',
} as const;
type Action = (typeof keyActions)[keyof typeof keyActions];
const isDirection = (action: Action): action is Direction => action === 'left' || action === 'right' || action === 'down';
const frequencies = { move: 440, lock: 175, clear: 700, end: 105 };

function load(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

function store(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Play remains available without storage. */ }
}

export function mountGame(root: HTMLElement) {
  const track = gameAnalytics('tetris');
  const select = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const board = [...root.querySelectorAll<HTMLElement>('.board .cell')];
  const next = select('.next');
  const nextCells = [...next.querySelectorAll<HTMLElement>('.cell')];
  const status = select('[data-status]');
  const language = select<HTMLSelectElement>('[data-language]');
  const rows = select<HTMLSelectElement>('[data-option="rows"]');
  const speed = select<HTMLSelectElement>('[data-option="speed"]');
  const primaryLabel = select('[data-primary]');
  const scoreLabel = select('[data-score-label]');
  const stats = Object.fromEntries(['score', 'lines', 'level', 'best'].map((key) => [key, select(`[data-value="${key}"]`)]));
  const buttons = Object.fromEntries(Object.values(keyActions).map((key) => [key, select<HTMLButtonElement>(`[data-action="${key}"]`)])) as Record<Action, HTMLButtonElement>;
  const save = readSave(load(SAVE_KEY));
  const langKey = 'funny-coll:tetris:language';
  const queryLang = new URLSearchParams(location.search).get('lan');
  const preferredLanguage = queryLang ?? load(langKey) ?? navigator.language;
  let lang = preferredLanguage.startsWith('en') ? 'en' : 'zh';
  language.value = lang;
  rows.value = String(save.rows);
  speed.value = String(save.speed);
  let audio: AudioContext | undefined;
  let frame = 0;
  let previous = 0;
  let lastStored = 0;
  const held = new Map<string, Direction>();
  let pointerButton: HTMLButtonElement | null = null;

  function beep(event: keyof typeof frequencies) {
    if (!save.sound || audio?.state !== 'running') return;
    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequencies[event], now);
    oscillator.frequency.exponentialRampToValueAtTime(frequencies[event] * (event === 'clear' ? 1.5 : .75), now + .09);
    gain.gain.setValueAtTime(.09, now);
    gain.gain.exponentialRampToValueAtTime(.001, now + .10);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + .11);
  }

  const session = new Session(save, beep);

  function wakeSound() {
    if (!save.sound) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') void audio.resume().catch(() => {});
    } catch { /* Sound is optional on browsers without Web Audio. */ }
  }

  function persist() {
    lastStored = performance.now();
    store(SAVE_KEY, JSON.stringify(session.save()));
  }

  function text(node: HTMLElement, value: string) {
    if (node.textContent !== value) node.textContent = value;
  }

  function label(node: HTMLElement, value: string) {
    if (node.getAttribute('aria-label') !== value) node.setAttribute('aria-label', value);
    if (node instanceof HTMLButtonElement || node instanceof HTMLAnchorElement) node.title = value;
  }

  function icon(button: HTMLButtonElement, name: string) {
    for (const svg of button.querySelectorAll('svg')) svg.toggleAttribute('data-hidden', svg.dataset.icon !== name);
  }

  function paint(cells: HTMLElement[], values: ReturnType<typeof previewFor>) {
    cells.forEach((cell, i) => {
      const piece = values[i] ?? '';
      if (cell.dataset.piece !== piece) cell.dataset.piece = piece;
    });
  }

  let lastBoard: unknown;
  let lastActive: unknown;
  let lastNext: string | undefined;
  function render() {
    const copy = lang === 'en' ? en : zh;
    const phase = session.phase;
    const snapshot = session.snapshot;
    if (root.dataset.phase !== phase) root.dataset.phase = phase;
    if (lastBoard !== snapshot.board || lastActive !== snapshot.active) {
      paint(board, cellsFor(session));
      lastBoard = snapshot.board;
      lastActive = snapshot.active;
    }
    const upcoming = phase === 'playing' || phase === 'paused' ? snapshot.queue[0] : undefined;
    if (upcoming !== lastNext) {
      paint(nextCells, previewFor(upcoming));
      lastNext = upcoming;
    }
    label(next, upcoming ? `${copy.next}: ${upcoming}` : copy.next);
    text(status, copy[phase]);
    text(primaryLabel, copy[phase === 'playing' ? 'drop' : phase === 'paused' ? 'resume' : 'start']);
    for (const action of ['rotate', 'left', 'right', 'down'] as const) {
      buttons[action].disabled = phase !== 'playing';
      buttons[action].toggleAttribute('data-held', [...held.values()].includes(action as Direction));
    }
    buttons.primary.disabled = false;
    buttons.pause.disabled = phase === 'ready' || phase === 'ended';
    buttons.reset.disabled = phase === 'ready';
    buttons.sound.disabled = false;
    buttons.sound.setAttribute('aria-pressed', String(save.sound));
    icon(buttons.sound, save.sound ? 'sound' : 'muted');
    icon(buttons.primary, phase === 'playing' ? 'drop' : 'play');
    icon(buttons.pause, phase === 'paused' ? 'play' : 'pause');
    label(buttons.pause, copy[phase === 'paused' ? 'resume' : 'pause']);
    rows.disabled = speed.disabled = phase === 'playing' || phase === 'paused';
    text(scoreLabel, copy[phase === 'ended' || (phase === 'ready' && save.last !== null) ? 'last' : 'score']);
    text(stats.score, String(session.points).padStart(5, '0'));
    text(stats.best, String(save.best).padStart(5, '0'));
    text(stats.lines, String(phase === 'ready' ? 0 : snapshot.lines).padStart(2, '0'));
    text(stats.level, String(session.level).padStart(2, '0'));
  }

  function localize() {
    const copy = lang === 'en' ? en : zh;
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.title = `${copy.title} | ${lang === 'en' ? 'Fun collection' : '有趣网站合集'}`;
    for (const node of root.querySelectorAll<HTMLElement>('[data-copy]')) text(node, copy[node.dataset.copy as keyof typeof copy]);
    for (const node of root.querySelectorAll<HTMLElement>('[data-label]')) label(node, copy[node.dataset.label as keyof typeof copy]);
    for (const action of ['left', 'right', 'down', 'rotate', 'reset', 'sound'] as const) label(buttons[action], copy[action]);
    render();
  }

  function step(now: number) {
    frame = 0;
    if (document.hidden || session.phase !== 'playing') { previous = 0; return; }
    if (previous) session.tick(now - previous);
    previous = now;
    render();
    if (now - lastStored > 500 || session.phase !== 'playing') persist();
    schedule();
  }

  function schedule() {
    if (!document.hidden && session.phase === 'playing') {
      if (!frame) frame = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    }
  }

  function releaseAll() {
    held.clear();
    for (const button of Object.values(buttons)) button.removeAttribute('data-key-press');
    session.releaseAll();
    render();
  }

  function move(action: Direction, id: string) {
    if (held.has(id)) return;
    if (![...held.values()].includes(action)) session.press(action);
    held.set(id, action);
    render();
  }

  function release(id: string) {
    const action = held.get(id);
    if (!action) return;
    held.delete(id);
    if (![...held.values()].includes(action)) session.release(action);
    render();
  }

  function adjust(option: 'rows' | 'speed', delta: number) {
    if (option === 'rows') rows.value = String(save.rows = (save.rows + delta + 10) % 10);
    else speed.value = String(save.speed = ((save.speed - 1 + delta + 6) % 6) + 1);
  }

  function act(action: Action) {
    wakeSound();
    const old = session.phase;
    if (action === 'primary') session.primary();
    else if (action === 'pause') session.togglePause();
    else if (action === 'reset') session.reset();
    else if (action === 'sound') { save.sound = !save.sound; wakeSound(); }
    else if (action === 'rotate') session.rotate();
    if (action === 'primary' && (old === 'ready' || old === 'ended') && session.phase === 'playing') track('game_start');
    if (old !== session.phase) releaseAll();
    render();
    persist();
    schedule();
  }

  for (const [name, button] of Object.entries(buttons)) {
    const action = name as Action;
    if (isDirection(action)) {
      button.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || button.disabled) return;
        wakeSound();
        button.setPointerCapture(event.pointerId);
        move(action, `pointer:${event.pointerId}`);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
        button.addEventListener(type, (event) => release(`pointer:${event.pointerId}`));
      }
      button.addEventListener('click', (event) => {
        if (event.detail !== 0) return;
        move(action, 'activated');
        release('activated');
      });
    } else button.addEventListener('click', () => act(action));
  }

  root.addEventListener('pointerdown', (event) => {
    pointerButton = event.target instanceof Element ? event.target.closest('button') : null;
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Tab') pointerButton = null;
    const action = keyActions[event.code as keyof typeof keyActions];
    if (!action || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('select, input, textarea, [contenteditable], a')) return;
    // Keep native activation for Tab-focused buttons, but not after a mouse click.
    if (action === 'primary' && target instanceof HTMLButtonElement && target !== pointerButton) return;
    event.preventDefault();
    if (event.repeat) return;
    if ((session.phase === 'ready' || session.phase === 'ended') && (isDirection(action) || action === 'rotate')) {
      adjust(action === 'left' || action === 'right' ? 'speed' : 'rows', action === 'left' || action === 'down' ? -1 : 1);
      persist();
      render();
    } else if (isDirection(action) && session.phase === 'playing') move(action, event.code);
    else if (!buttons[action].disabled) {
      act(action);
      buttons[action].setAttribute('data-key-press', '');
    }
  });
  window.addEventListener('keyup', (event) => {
    release(event.code);
    const action = keyActions[event.code as keyof typeof keyActions];
    if (action) buttons[action].removeAttribute('data-key-press');
  });
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => {
    releaseAll();
    previous = 0;
    if (document.hidden) persist();
    schedule();
  });
  window.addEventListener('pagehide', () => { releaseAll(); persist(); });
  rows.addEventListener('change', () => { save.rows = Number(rows.value); persist(); render(); });
  speed.addEventListener('change', () => { save.speed = Number(speed.value); persist(); render(); });
  language.addEventListener('change', () => {
    lang = language.value === 'en' ? 'en' : 'zh';
    store(langKey, lang);
    const url = new URL(location.href);
    url.searchParams.set('lan', lang);
    history.replaceState(null, '', url);
    localize();
  });
  const clock = select<HTMLTimeElement>('[data-clock]');
  const refreshClock = () => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    clock.dateTime = time;
    text(clock, time);
  };
  refreshClock();
  setInterval(refreshClock, 1000);
  localize();
  track('game_ready');
}
