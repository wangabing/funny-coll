import { dpadSector } from '../input/dpad';
import { arcadeKeys, padStride, videoModes, type ArcadeGameId, type Cabinet, type CabinetWindow, type VideoMode } from './cabinet';

const allowedKey = /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Numpad[0-9]|Space|Enter)$/;
const sectors = [[7], [7, 5], [5], [5, 6], [6], [6, 4], [4], [4, 7]];
const keyLabels: Record<string, string> = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: '空格', Enter: 'Enter' };
const keyLabel = (code: string) => keyLabels[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, '小键盘 ');

function readPreferences(storageKey: string, keys: Record<number, string>) {
  const defaults = { keys, video: 'pixel' as VideoMode, volume: 55, muted: true, reverse: false };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!saved) return defaults;
    const keys = Object.keys(defaults.keys).map(id => saved.keys?.[id]);
    if (keys.every(code => typeof code === 'string' && allowedKey.test(code)) && new Set(keys).size === keys.length) {
      for (const id of Object.keys(defaults.keys)) defaults.keys[Number(id)] = saved.keys[id];
    }
    if (videoModes.includes(saved.video)) defaults.video = saved.video;
    if (Number.isFinite(saved.volume) && saved.volume >= 0 && saved.volume <= 100) defaults.volume = saved.volume;
    if (typeof saved.muted === 'boolean') defaults.muted = saved.muted;
    if (typeof saved.reverse === 'boolean') defaults.reverse = saved.reverse;
  } catch { /* Storage is optional. */ }
  return defaults;
}

export function mountCabinet(root: HTMLElement, game: ArcadeGameId, onStart: () => void) {
  const cabinet = root.querySelector<HTMLElement>('[data-cabinet]')!;
  const deck = root.querySelector<HTMLFieldSetElement>('[data-arcade-deck]')!;
  const stick = root.querySelector<HTMLElement>('[data-arcade-stick]')!;
  const dialog = root.querySelector<HTMLDialogElement>('[data-arcade-settings]')!;
  const keyStatus = dialog.querySelector<HTMLElement>('[data-key-status]')!;
  const buttons = [...deck.querySelectorAll<HTMLButtonElement>('[data-input]')];
  const bindings = [...dialog.querySelectorAll<HTMLButtonElement>('[data-key]')];
  const guideKeys = root.querySelectorAll<HTMLElement>('[data-guide-key]');
  const volume = dialog.querySelector<HTMLInputElement>('[name="volume"]')!;
  const reverse = dialog.querySelector<HTMLInputElement>('[name="reverse"]')!;
  const video = [...dialog.querySelectorAll<HTMLInputElement>('[name="video"]')];
  const tool = (name: string) => root.querySelector<HTMLButtonElement>(`[data-tool="${name}"]`)!;
  const storageKey = `funny-coll-${game}-cabinet`;
  const keys = arcadeKeys(game);
  const defaultKeys = (): Record<number, string> => Object.fromEntries(keys.map(({ id, code }) => [id, code]));
  const defaultCodes = new Set<string>(keys.map(({ code }) => code));
  const preferences = readPreferences(storageKey, defaultKeys());
  const sources = new Map<string, readonly number[]>();
  const heldAt = new Map<number, number>();
  const releases = new Map<number, ReturnType<typeof setTimeout>>();
  let frame: CabinetWindow | undefined;
  let paused = false;
  let resumeAfterSettings = false;
  let capture: number | undefined;
  let joystick: { pointer: number; sector?: number } | undefined;
  let practice: Cabinet | undefined;
  const api = () => practice ?? frame?.arcadeCabinet;

  function store() { try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { /* Optional. */ } }

  function updateSource(source: string, ids: readonly number[]) {
    const previous = sources.get(source) ?? [];
    if (ids.length) sources.set(source, ids);
    else sources.delete(source);
    for (const id of new Set([...previous, ...ids])) {
      const down = [...sources.values()].some(pressed => pressed.includes(id));
      buttons.find(button => Number(button.dataset.input) === id)?.toggleAttribute('data-down', down);
      if (down) {
        clearTimeout(releases.get(id));
        releases.delete(id);
        if (!heldAt.has(id)) {
          heldAt.set(id, performance.now());
          api()?.input(id, true);
          if ((id === 3 || id === padStride + 3) && frame) onStart();
        }
      } else if (heldAt.has(id)) {
        clearTimeout(releases.get(id));
        // Keep a fast tap visible to at least one emulated input poll.
        releases.set(id, setTimeout(() => {
          heldAt.delete(id);
          releases.delete(id);
          api()?.input(id, false);
        }, Math.max(0, 44 - (performance.now() - heldAt.get(id)!))));
      }
    }
  }

  function releaseAll() {
    sources.clear();
    for (const timer of releases.values()) clearTimeout(timer);
    releases.clear();
    for (const id of heldAt.keys()) api()?.input(id, false);
    heldAt.clear();
    buttons.forEach(button => button.removeAttribute('data-down'));
    joystick = undefined;
    stick.style.removeProperty('--stick-x');
    stick.style.removeProperty('--stick-y');
  }

  function renderPrefs() {
    for (const button of bindings) {
      const id = Number(button.dataset.key);
      const code = preferences.keys[id];
      button.textContent = capture === id ? '按任意键' : keyLabel(code);
      button.toggleAttribute('data-capturing', capture === id);
    }
    for (const key of guideKeys) {
      const code = preferences.keys[Number(key.dataset.guideKey)];
      key.textContent = keyLabel(code);
    }
    volume.value = String(preferences.volume);
    reverse.checked = preferences.reverse;
    deck.toggleAttribute('data-reversed', preferences.reverse);
    video.forEach(input => { input.checked = input.value === preferences.video; });
    const audible = !preferences.muted && preferences.volume > 0;
    const sound = tool('sound');
    sound.setAttribute('aria-pressed', String(audible));
    sound.querySelector('[data-icon="sound"]')!.toggleAttribute('data-hidden', !audible);
    sound.querySelector('[data-icon="muted"]')!.toggleAttribute('data-hidden', audible);
  }

  function setPaused(value: boolean) {
    releaseAll();
    paused = value;
    api()?.pause(value);
    const button = tool('pause');
    const label = value ? '继续' : '暂停';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.querySelector('[data-icon="pause"]')!.toggleAttribute('data-hidden', value);
    button.querySelector('[data-icon="play"]')!.toggleAttribute('data-hidden', !value);
  }

  function key(event: KeyboardEvent) {
    const down = event.type === 'keydown';
    if (dialog.open) {
      if (!down || capture === undefined || event.repeat) return;
      if (['Tab', 'Shift', 'Alt', 'Control', 'Meta'].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.code === 'Escape') capture = undefined;
      else if (allowedKey.test(event.code) && !event.altKey && !event.metaKey && !event.ctrlKey) {
        const previous = Object.keys(preferences.keys).find(id => preferences.keys[Number(id)] === event.code);
        if (previous !== undefined) preferences.keys[Number(previous)] = preferences.keys[capture];
        preferences.keys[capture] = event.code;
        capture = undefined;
        store();
      } else return;
      renderPrefs();
      return;
    }
    if (down && event.code === 'Escape' && cabinet.hasAttribute('data-expanded')) { exitExpanded(); return; }
    const id = Object.keys(preferences.keys).find(value => preferences.keys[Number(value)] === event.code);
    if (deck.disabled || (id === undefined && !defaultCodes.has(event.code))) return;
    const source = `key-${event.code}`;
    const target = event.target as Element | null;
    if (down && (event.ctrlKey || event.altKey || event.metaKey || target?.closest?.('input, select, textarea, [contenteditable]'))) return;
    if (down && ['Space', 'Enter'].includes(event.code) && target?.closest?.('button, a')) return;
    if (!down && !sources.has(source) && id !== undefined) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (id !== undefined && (!down || (!paused && !event.repeat))) updateSource(source, down ? [Number(id)] : []);
  }

  function syncFullscreen() {
    const expanded = document.fullscreenElement === cabinet || cabinet.hasAttribute('data-expanded');
    tool('fullscreen').setAttribute('aria-pressed', String(expanded));
    tool('fullscreen').setAttribute('aria-label', expanded ? '退出全屏' : '全屏');
    tool('fullscreen').title = expanded ? '退出全屏' : '全屏';
  }

  function exitExpanded() { delete cabinet.dataset.expanded; document.documentElement.classList.remove('arcade-expanded'); syncFullscreen(); }

  tool('fullscreen').addEventListener('click', async () => {
    if (document.fullscreenElement === cabinet) { await document.exitFullscreen(); return; }
    if (cabinet.hasAttribute('data-expanded')) { exitExpanded(); return; }
    try { if (cabinet.requestFullscreen) { await cabinet.requestFullscreen(); return; } } catch { /* iOS fallback. */ }
    cabinet.dataset.expanded = '';
    document.documentElement.classList.add('arcade-expanded');
    syncFullscreen();
  });
  document.addEventListener('fullscreenchange', syncFullscreen);

  window.addEventListener('keydown', key, true);
  window.addEventListener('keyup', key, true);
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

  tool('pause').addEventListener('click', () => setPaused(!paused));
  tool('reset').addEventListener('click', () => { setPaused(false); api()?.reset(); });
  tool('sound').addEventListener('click', () => {
    preferences.muted = !(preferences.muted || preferences.volume === 0);
    if (!preferences.muted && !preferences.volume) preferences.volume = 55;
    api()?.sound(preferences.muted ? 0 : preferences.volume / 100, true);
    renderPrefs(); store();
  });
  tool('settings').addEventListener('click', () => {
    resumeAfterSettings = !paused;
    setPaused(true);
    dialog.showModal();
  });
  tool('defaults').addEventListener('click', () => { preferences.keys = defaultKeys(); capture = undefined; renderPrefs(); store(); });
  dialog.addEventListener('close', () => {
    capture = undefined;
    if (resumeAfterSettings) setPaused(false);
    resumeAfterSettings = false;
    renderPrefs();
  });
  for (const button of bindings) button.addEventListener('click', () => {
    capture = Number(button.dataset.key);
    keyStatus.textContent = button.getAttribute('aria-label') ?? '';
    renderPrefs();
  });
  volume.addEventListener('input', () => {
    preferences.volume = Number(volume.value);
    preferences.muted = preferences.volume === 0;
    api()?.sound(preferences.volume / 100, true);
    renderPrefs(); store();
  });
  reverse.addEventListener('change', () => { preferences.reverse = reverse.checked; renderPrefs(); store(); });
  for (const input of video) input.addEventListener('change', () => {
    preferences.video = input.value as VideoMode;
    api()?.video(preferences.video);
    store();
  });

  for (const button of buttons) {
    const id = Number(button.dataset.input);
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || paused) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      updateSource(`pointer-${event.pointerId}`, [id]);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      button.addEventListener(name, event => updateSource(`pointer-${event.pointerId}`, []));
    }
    button.addEventListener('click', event => {
      if (event.detail === 0 && !paused) { updateSource(`click-${id}`, [id]); updateSource(`click-${id}`, []); }
    });
  }

  function moveStick(event: PointerEvent) {
    if (!joystick || joystick.pointer !== event.pointerId) return;
    const bounds = stick.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2);
    const y = (event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2);
    joystick.sector = dpadSector(x, y, joystick.sector);
    const distance = Math.max(1, Math.hypot(x, y));
    stick.style.setProperty('--stick-x', `${18 * x / distance}px`);
    stick.style.setProperty('--stick-y', `${18 * y / distance}px`);
    updateSource('stick', joystick.sector === undefined ? [] : sectors[joystick.sector]);
  }
  stick.addEventListener('pointerdown', event => {
    if (deck.disabled || paused || joystick || event.button !== 0) return;
    event.preventDefault();
    stick.setPointerCapture(event.pointerId);
    joystick = { pointer: event.pointerId };
    moveStick(event);
  });
  stick.addEventListener('pointermove', moveStick);
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    stick.addEventListener(name, event => {
      if (joystick?.pointer !== event.pointerId) return;
      updateSource('stick', []);
      joystick = undefined;
      stick.style.removeProperty('--stick-x');
      stick.style.removeProperty('--stick-y');
    });
  }

  renderPrefs();
  return (next?: CabinetWindow, visible = Boolean(next), range?: Cabinet) => {
    releaseAll();
    frame?.removeEventListener('keydown', key, true);
    frame?.removeEventListener('keyup', key, true);
    frame?.removeEventListener('blur', releaseAll);
    frame = next;
    practice = range;
    deck.disabled = !api();
    deck.hidden = !visible;
    if (!api()) return;
    next?.addEventListener('keydown', key, true);
    next?.addEventListener('keyup', key, true);
    next?.addEventListener('blur', releaseAll);
    setPaused(false);
    api()?.sound(preferences.muted ? 0 : preferences.volume / 100);
    api()?.video(preferences.video);
  };
}
