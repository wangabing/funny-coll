import { Controller, NES, type ButtonKey, type ControllerId } from 'jsnes';
import type { NesGame } from '../data/games';
import { gameAnalytics } from '../game/analytics';
import { createAudio, sampleRate } from './audio';
import { MAX_ROM_BYTES, validateRom } from './cartridge';
import { validateGunSmoke } from './gunsmoke';
import { dpadKeys, dpadSector, sectorKeys } from './dpad';
import { createInput } from './input';
import { mountSettings } from './settings';

const frameMs = 1000 / 60.0988;
const minPressFrames = 2;
const pictureSizeKey = 'funny-coll:nes:picture-size';
const littleEndian = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;

export async function mountPlayer(root: HTMLElement) {
  const track = gameAnalytics(root.dataset.game as NesGame['slug']);
  const select = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const canvas = select<HTMLCanvasElement>('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) {
    track('game_load_error', { stage: 'canvas' });
    throw new Error('Canvas unavailable');
  }
  const pixels = context.createImageData(canvas.width, canvas.height);
  const packedPixels = new Uint32Array(pixels.data.buffer);
  const audio = createAudio();
  const cart = select('[data-cart]');
  const status = select('[data-status]');
  const notice = select('[data-notice]');
  const noticePanel = select('[data-notice-panel]');
  const open = select<HTMLButtonElement>('[data-open]');
  const openPrimary = select<HTMLButtonElement>('[data-open-primary]');
  const retry = select<HTMLButtonElement>('[data-retry]');
  const file = select<HTMLInputElement>('[data-file]');
  const pause = select<HTMLButtonElement>('[data-pause]');
  const reset = select<HTMLButtonElement>('[data-reset]');
  const sound = select<HTMLButtonElement>('[data-sound]');
  const fullscreen = select<HTMLButtonElement>('[data-fullscreen]');
  const dpad = select('[data-dpad]');
  const straight = root.querySelector<HTMLButtonElement>('[data-straight]');
  const practice = root.querySelector<HTMLButtonElement>('[data-range]');
  const sizes = [...root.querySelectorAll<HTMLButtonElement>('[data-size-option]')];
  const buttons = new Map([...root.querySelectorAll<HTMLButtonElement>('[data-button]')].map(button =>
    [Number(button.dataset.button) as ButtonKey, button]));
  const nativeFullscreen = typeof root.requestFullscreen === 'function' && document.fullscreenEnabled;
  const pressed = new Map<string, { target: readonly [ControllerId, ButtonKey]; frame: number; release: boolean }>();
  let nes: Pick<NES, 'buttonUp' | 'buttonDown' | 'frame' | 'reset'> | undefined;
  let phase: 'waiting' | 'loading' | 'unavailable' | 'playing' | 'paused' | 'error' = 'loading';
  let run = 0;
  let previous: number | undefined;
  let elapsed = 0;
  let frameNumber = 0;
  let fileVersion = 0;
  let startupVersion = 0;
  let audioVersion = 0;
  let muted = true;
  let suspended = document.hidden;
  let clickedButton: HTMLButtonElement | null = null;
  let directionTouch: { id: number; sector?: number } | undefined;
  let cartridgeSource = 'local';
  let settingsPaused = false;
  const settings = mountSettings(root, buttons, () => {
    settingsPaused = phase === 'playing';
    if (settingsPaused) changePause();
  }, () => {
    if (settingsPaused && phase === 'paused') changePause();
    if (nes) canvas.focus({ preventScroll: true });
  });

  const input = createInput(([player, key], down) => {
    if (down) nes?.buttonDown(player, key);
    else nes?.buttonUp(player, key);
    if (player === 1) buttons.get(key)?.toggleAttribute('data-held', down);
  });

  function padDown(source: string, target: readonly [ControllerId, ButtonKey]) {
    if (phase !== 'playing' || suspended) return;
    const pending = pressed.get(source);
    if (pending) { pending.release = false; return; }
    pressed.set(source, { target, frame: frameNumber, release: false });
    input.down(source, target);
    if (cartridgeSource !== 'practice' && target[0] === 1 && target[1] === Controller.BUTTON_START) track('game_start_attempt', { source: cartridgeSource });
  }

  function padUp(source: string) {
    const hold = pressed.get(source);
    if (!hold) return;
    // A cartridge can skip its controller poll on a single frame.
    if (frameNumber - hold.frame < minPressFrames) { hold.release = true; return; }
    releaseInput(source);
  }

  function releaseInput(source: string) {
    pressed.delete(source);
    input.up(source);
  }

  function clearInputs() {
    const id = directionTouch?.id;
    directionTouch = undefined;
    if (id !== undefined && dpad.hasPointerCapture(id)) dpad.releasePointerCapture(id);
    pressed.clear();
    input.clear();
  }

  const directionSource = (key: ButtonKey) => `touch-direction:${key}`;

  function updateDirections(event: PointerEvent) {
    if (directionTouch?.id !== event.pointerId) return;
    const box = dpad.getBoundingClientRect();
    const x = 2 * (event.clientX - box.left) / box.width - 1;
    const y = 2 * (event.clientY - box.top) / box.height - 1;
    const sector = dpadSector(x, y, directionTouch.sector);
    directionTouch.sector = sector;
    const keys = sector === undefined ? [] : sectorKeys[sector];
    for (const key of dpadKeys) {
      if (!keys.includes(key)) releaseInput(directionSource(key));
    }
    for (const key of keys) padDown(directionSource(key), [1, key]);
  }

  function draw(frame: Uint32Array) {
    if (littleEndian) {
      for (let i = 0; i < frame.length; i++) packedPixels[i] = frame[i] | 0xff000000;
    } else {
      const rgba = pixels.data;
      for (let i = 0; i < frame.length; i++) {
        const rgb = frame[i];
        rgba[i * 4] = rgb & 255;
        rgba[i * 4 + 1] = (rgb >> 8) & 255;
        rgba[i * 4 + 2] = (rgb >> 16) & 255;
        rgba[i * 4 + 3] = 255;
      }
    }
    context!.putImageData(pixels, 0, 0);
  }

  function setIcon(button: HTMLButtonElement, name: string) {
    for (const svg of button.querySelectorAll('svg')) svg.toggleAttribute('data-hidden', svg.dataset.icon !== name);
  }

  function sync() {
    root.dataset.phase = phase;
    status.textContent = { waiting: '等待卡带', loading: '加载中', unavailable: '载入失败', playing: '运行中', paused: '已暂停', error: '运行失败' }[phase];
    if (cartridgeSource === 'practice' && phase === 'playing') status.textContent = '原创练习';
    noticePanel.hidden = phase === 'playing';
    notice.textContent = {
      waiting: '选择本机卡带，仅在浏览器中运行',
      loading: '正在读取卡带', unavailable: '卡带载入失败',
      playing: '', paused: '已暂停', error: '卡带无法运行',
    }[phase];
    openPrimary.hidden = phase !== 'waiting' && phase !== 'unavailable' && phase !== 'error';
    if (practice) {
      practice.hidden = phase !== 'waiting';
      select('[data-exit-range]').hidden = cartridgeSource !== 'practice';
      if (phase === 'waiting') notice.textContent = '原作需美版 NES 卡带，也可先练习三向射击。';
    }
    retry.hidden = phase !== 'unavailable';
    const pauseLabel = phase === 'paused' ? '继续' : '暂停';
    pause.setAttribute('aria-label', pauseLabel);
    pause.title = pauseLabel;
    pause.disabled = phase !== 'playing' && phase !== 'paused';
    setIcon(pause, phase === 'paused' ? 'play' : 'pause');
    reset.disabled = !nes;
    sound.disabled = !nes;
    sound.setAttribute('aria-pressed', String(!muted));
    setIcon(sound, muted ? 'muted' : 'sound');
    fullscreen.disabled = false;
    open.disabled = false;
    for (const button of buttons.values()) button.disabled = phase !== 'playing';
    if (straight) straight.disabled = phase !== 'playing';
  }

  function stop() {
    cancelAnimationFrame(run);
    run = 0;
    previous = undefined;
    elapsed = 0;
    clearInputs();
    audio.clear();
  }

  function step(now: number) {
    run = 0;
    if (!nes || phase !== 'playing' || suspended) return;
    elapsed += previous === undefined ? frameMs : Math.min(now - previous, frameMs * 3);
    previous = now;
    try {
      while (elapsed >= frameMs) {
        nes.frame();
        frameNumber++;
        for (const [id, hold] of pressed) if (hold.release) padUp(id);
        elapsed -= frameMs;
      }
    } catch {
      stop();
      phase = 'error';
      sync();
      track('game_load_error', { stage: 'runtime' });
      return;
    }
    schedule();
  }

  function schedule() {
    if (!run && !suspended && phase === 'playing') run = requestAnimationFrame(step);
  }

  function load(data: Uint8Array, name: string, source = 'local') {
    if (root.dataset.game === 'gunsmoke') validateGunSmoke(data);
    else validateRom(data);
    const next = new NES({ onFrame: draw, onAudioSample: audio.push, sampleRate });
    next.loadROM(data);
    stop();
    nes = next;
    cart.textContent = name;
    cart.title = name;
    cartridgeSource = source;
    phase = settings.open ? 'paused' : 'playing';
    settingsPaused = settings.open;
    sync();
    schedule();
    track('game_ready', { source });
  }

  practice?.addEventListener('click', async () => {
    practice.disabled = true;
    const module = await import('../range/adapters').catch(() => undefined);
    if (nes) return;
    if (!module) {
      notice.textContent = '练习加载失败，请重试。';
      practice.disabled = false;
      return;
    }
    nes = module.nesRange(canvas, audio.push);
    cartridgeSource = 'practice';
    cart.textContent = '三向靶场';
    phase = 'playing';
    sync();
    canvas.focus({ preventScroll: true });
    schedule();
  });

  open.addEventListener('click', () => file.click());
  openPrimary.addEventListener('click', () => file.click());
  file.addEventListener('change', async () => {
    const selected = file.files?.[0];
    const version = ++fileVersion;
    file.value = '';
    if (!selected) return;
    try {
      if (selected.size > MAX_ROM_BYTES) throw new Error('卡带文件超过 4 MB。');
      const data = new Uint8Array(await selected.arrayBuffer());
      if (version !== fileVersion) return;
      load(data, selected.name);
      startupVersion++;
      if (!settings.open) canvas.focus({ preventScroll: true });
    } catch (error) {
      if (version !== fileVersion) return;
      track('game_load_error', { stage: 'local_cartridge' });
      status.textContent = error instanceof Error ? error.message : '无法打开卡带。';
      if (phase === 'waiting') notice.textContent = status.textContent;
    }
  });
  function changePause() {
    if (phase === 'playing') stop();
    phase = phase === 'playing' ? 'paused' : 'playing';
    sync();
    schedule();
  }
  pause.addEventListener('click', () => {
    changePause();
    if (phase === 'playing') canvas.focus({ preventScroll: true });
  });
  reset.addEventListener('click', () => {
    if (!nes) return;
    stop();
    nes.reset();
    phase = 'playing';
    sync();
    schedule();
  });
  sound.addEventListener('click', async () => {
    const version = ++audioVersion;
    if (muted) {
      const enabled = await audio.enable();
      if (version !== audioVersion) return;
      muted = !enabled;
      sync();
      if (!enabled) status.textContent = '音频设备不可用。';
    } else { muted = true; audio.disable(); sync(); }
  });
  fullscreen.addEventListener('click', async () => {
    if (root.hasAttribute('data-expanded')) root.removeAttribute('data-expanded');
    else if (document.fullscreenElement === root) await document.exitFullscreen();
    else if (nativeFullscreen) {
      try { await root.requestFullscreen(); }
      catch { root.setAttribute('data-expanded', ''); }
    } else root.setAttribute('data-expanded', '');
    syncFullscreen();
  });
  function syncFullscreen() {
    const expanded = document.fullscreenElement === root || root.hasAttribute('data-expanded');
    const label = expanded ? '退出全屏' : '全屏';
    fullscreen.setAttribute('aria-label', label);
    fullscreen.setAttribute('aria-pressed', String(expanded));
    fullscreen.title = label;
  }
  document.addEventListener('fullscreenchange', syncFullscreen);

  function applySize(size: string) {
    root.dataset.size = size;
    for (const option of sizes) option.setAttribute('aria-pressed', String(option.dataset.sizeOption === size));
  }

  let savedSize: string | null = null;
  try { savedSize = localStorage.getItem(pictureSizeKey); } catch { /* Storage is optional. */ }
  applySize(sizes.find(option => option.dataset.sizeOption === savedSize)?.dataset.sizeOption ?? 'standard');
  for (const option of sizes) {
    option.disabled = false;
    option.addEventListener('click', () => {
      const size = option.dataset.sizeOption!;
      applySize(size);
      try { localStorage.setItem(pictureSizeKey, size); } catch { /* Storage is optional. */ }
    });
  }

  dpad.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' || directionTouch || phase !== 'playing' || suspended) return;
    if (event.cancelable) event.preventDefault();
    directionTouch = { id: event.pointerId };
    dpad.setPointerCapture(event.pointerId);
    updateDirections(event);
  });
  dpad.addEventListener('pointermove', updateDirections);
  for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    dpad.addEventListener(eventName, (event) => {
      if (directionTouch?.id !== event.pointerId) return;
      directionTouch = undefined;
      for (const key of dpadKeys) {
        const source = directionSource(key);
        if (eventName === 'pointerup') padUp(source);
        else releaseInput(source);
      }
    });
  }

  function bindAction(button: HTMLButtonElement, keys: ButtonKey[]) {
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || (event.pointerType === 'touch' && dpad.contains(button))) return;
      button.setPointerCapture(event.pointerId);
      for (const key of keys) padDown(`pointer:${event.pointerId}:${key}`, [1, key]);
    });
    for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      button.addEventListener(eventName, (event) => {
        for (const key of keys) padUp(`pointer:${event.pointerId}:${key}`);
      });
    }
    button.addEventListener('click', (event) => {
      if (event.detail) return;
      for (const key of keys) {
        padDown(`control:${key}`, [1, key]);
        padUp(`control:${key}`);
      }
    });
  }
  for (const [key, button] of buttons) bindAction(button, [key]);
  if (straight) bindAction(straight, [Controller.BUTTON_A, Controller.BUTTON_B]);
  root.addEventListener('pointerdown', (event) => {
    clickedButton = event.target instanceof Element ? event.target.closest('button') : null;
  });
  window.addEventListener('keydown', (event) => {
    if (settings.open) { settings.capture(event); return; }
    if (event.code === 'Escape' && root.hasAttribute('data-expanded')) {
      root.removeAttribute('data-expanded');
      syncFullscreen();
      return;
    }
    if (event.code === 'Tab') clickedButton = null;
    const target = settings.target(event.code);
    if (!target || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
    const focused = event.target;
    if (focused instanceof HTMLElement && focused.closest('input, select, a, textarea, summary, [contenteditable]')) return;
    if ((event.code === 'Space' || event.code === 'Enter') && focused instanceof HTMLButtonElement && focused !== clickedButton) return;
    if (phase !== 'playing') return;
    event.preventDefault();
    if (!event.repeat) padDown(event.code, target);
  });
  window.addEventListener('keyup', (event) => padUp(event.code));
  window.addEventListener('blur', clearInputs);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', () => { suspended = document.hidden; schedule(); });
  document.addEventListener('visibilitychange', () => {
    suspended = document.hidden;
    if (suspended) stop();
    else schedule();
  });

  async function loadStartup() {
    const version = ++startupVersion;
    phase = 'loading';
    sync();
    try {
      const response = await fetch(root.dataset.startupCart!, { signal: AbortSignal.timeout(8000) });
      if (response.status !== 200) throw new Error('Bundled cartridge unavailable');
      const data = new Uint8Array(await response.arrayBuffer());
      if (version === startupVersion) load(data, cart.dataset.stockTitle!, 'bundled');
    } catch {
      if (version !== startupVersion) return;
      track('game_load_error', { stage: 'bundled_cartridge' });
      phase = 'unavailable';
      sync();
    }
  }
  retry.addEventListener('click', () => void loadStartup());
  if (root.dataset.startupCart) await loadStartup();
  else {
    phase = 'waiting';
    sync();
  }
}
