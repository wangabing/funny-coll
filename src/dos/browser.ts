import { unzipSync, zipSync } from 'fflate';
import { gameAnalytics } from '../game/analytics';
import { downloadCdnArchive, largeArchiveBytes, verifyArchive, type CdnArchive } from '../game/cdn-archive';
import { mountPcControls } from '../pc/controls';
import { dosGames, type DosGameId } from './games';
import { drawDosFrames, loadDosRuntime, playDosAudio, type DosSession } from './engine';

const maxSaveBytes = 18 * 1024 * 1024;

async function downloadArchive(url: string, notice: HTMLElement) {
  const controller = new AbortController();
  let timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(url, { signal: controller.signal, mode: 'same-origin' });
    if (!response.ok || !response.body) throw Error('下载游戏失败。');
    const total = Number(response.headers.get('Content-Length'));
    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let received = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.byteLength;
      if (received > largeArchiveBytes) throw Error('原作包大小异常。');
      clearTimeout(timer);
      timer = setTimeout(() => controller.abort(), 30000);
      if (total) notice.textContent = '正在下载原作… ' + Math.floor(100 * received / total) + '%';
    }
    return new Uint8Array(await new Blob(chunks).arrayBuffer());
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

export function mountDosPlayer(root: HTMLElement, game: DosGameId) {
  const { bindings, keyCodes, saveId, savePath, saveDirectory = '' } = dosGames[game];
  const storageName = 'funny-coll-' + saveId;
  const backupName = saveId + '.zip';
  function readSlots(bytes: Uint8Array) {
    return Object.fromEntries(Object.entries(unzipSync(bytes, {
      filter: ({ name, originalSize }) => savePath.test(name) && originalSize <= 5 * 1024 * 1024,
    })).map(([name, data]) => [saveDirectory + name.slice(saveDirectory.length).toUpperCase(), data]));
  }
  const canvas = root.querySelector('canvas')!;
  const setup = root.querySelector<HTMLElement>('[data-pc-setup]')!;
  const notice = root.querySelector<HTMLElement>('[data-pc-status]')!;
  const storageNotice = root.querySelector<HTMLElement>('[data-pc-storage]')!;
  const launch = root.querySelector<HTMLButtonElement>('[data-pc-launch]')!;
  const download = root.querySelector<HTMLButtonElement>('[data-pc-saves]')!;
  const restart = root.querySelector<HTMLButtonElement>('[data-pc-restart]')!;
  const mute = root.querySelector<HTMLButtonElement>('[data-dos-mute]')!;
  const nameKeys = root.querySelector<HTMLFieldSetElement>('[data-dos-keys]');
  const picker = root.querySelector<HTMLInputElement>('[data-dos-import]')!;
  const gamePicker = root.querySelector<HTMLInputElement>('[data-pc-file]');
  const external = JSON.parse(root.dataset.cdnArchive ?? 'null') as CdnArchive | null;
  const report = gameAnalytics(game);
  const cacheKey = new URL('./' + backupName, location.href).href;
  let session: DosSession | undefined;
  let audio: AudioContext | undefined;
  let cache: Cache | undefined;
  let slots: Record<string, Uint8Array> = {};
  let savedSlots = slots;
  let pending: Promise<void> | undefined;
  let loop: number | undefined;
  let runtime: ReturnType<typeof loadDosRuntime> | undefined;
  let localGame: File | undefined;
  const storageReady = (async () => {
    try {
      cache = await window.caches?.open(storageName);
      const existing = await cache?.match(cacheKey);
      if (existing) savedSlots = slots = readSlots(new Uint8Array(await existing.arrayBuffer()));
    } catch {
      cache = undefined;
    }
    if (!cache) storageNotice.textContent = '浏览器存储不可用。离开前请下载存档。';
  })();

  const setControls = mountPcControls(root.querySelector<HTMLElement>('[data-pc-player]')!, {
    bindings,
    storageKey: storageName + '-controls',
    input: (id, down) => session?.sendKeyEvent(keyCodes[id], down),
  });

  async function writeSaves(changes: Record<string, Uint8Array>) {
    slots = { ...slots, ...changes };
    if (!cache) return;
    const storage = cache;
    const write = async () => {
      const entry = await storage.match(cacheKey);
      const previous = entry ? readSlots(new Uint8Array(await entry.arrayBuffer())) : {};
      const updated = { ...previous, ...changes };
      await storage.put(cacheKey, new Response(Uint8Array.from(zipSync(updated, { level: 1 }))));
    };
    if (navigator.locks) await navigator.locks.request(cacheKey, write);
    else await write();
    savedSlots = { ...savedSlots, ...changes };
    storageNotice.textContent = '进度已写入浏览器。';
  }

  function persist() {
    if (pending) return pending;
    const active = session;
    if (!active) return Promise.resolve();
    pending = (async () => {
      const changed = await active.persist(true);
      if (!changed) return;
      const fresh = readSlots(changed);
      const updated = Object.fromEntries(Object.entries(fresh).filter(([name, data]) => {
        const old = (cache ? savedSlots : slots)[name];
        return !old || old.length !== data.length || data.some((byte, index) => byte !== old[index]);
      }));
      if (Object.keys(updated).length) await writeSaves(updated);
    })().catch(() => {
      storageNotice.textContent = '浏览器暂时无法保存。可下载存档。';
    }).finally(() => { pending = undefined; });
    return pending;
  }

  function stop() {
    window.clearInterval(loop);
    setControls(false);
    if (nameKeys) nameKeys.disabled = true;
    mute.disabled = true;
    session = undefined;
    void audio?.close().catch(() => {});
  }

  if (gamePicker && external) {
    notice.textContent = '请选择开始游戏或本地资源。';
    gamePicker.disabled = false;
    gamePicker.addEventListener('change', () => {
      const file = gamePicker.files?.[0];
      if (!file) return;
      gamePicker.value = '';
      localGame = file.size === external.bytes ? file : undefined;
      notice.textContent = localGame ? '已选择本地资源，点击开始游戏。' : '资源大小与当前版本不符。';
    });
  }

  async function loadArchive(signal: AbortSignal) {
    if (!external) return downloadArchive(root.dataset.archive!, notice);
    if (!localGame) return downloadCdnArchive(external, notice, signal);
    notice.textContent = '正在校验本地资源…';
    try {
      return await verifyArchive(await localGame.arrayBuffer(), external);
    } catch (error) {
      localGame = undefined;
      throw error;
    }
  }

  launch.addEventListener('click', async () => {
    if (launch.disabled) return;
    launch.disabled = picker.disabled = true;
    if (gamePicker) gamePicker.disabled = true;
    const source = localGame ? 'local' : 'bundled';
    notice.textContent = localGame ? '正在读取本地资源…' : '正在下载原作…';
    report('game_start_attempt', { source });
    const archiveController = new AbortController();
    let gain: GainNode | undefined;
    try {
      if (typeof AudioContext !== 'undefined') {
        audio = new AudioContext();
        gain = audio.createGain();
        gain.gain.value = 0.65;
        gain.connect(audio.destination);
        void audio.resume().catch(() => {});
      }
      runtime ??= loadDosRuntime(root.dataset.engine!).catch(error => {
        runtime = undefined;
        throw error;
      });
      const [engine, archive] = await Promise.all([runtime, loadArchive(archiveController.signal), storageReady]);
      const bundles = Object.keys(slots).length ? [archive, zipSync(slots, { level: 1 })] : [archive];
      notice.textContent = '正在解压原作…';
      session = await engine.dosboxWorker(bundles, {
        onExtractProgress(_, _file, done, total) {
          if (total) notice.textContent = '正在解压原作… ' + Math.floor(100 * done / total) + '%';
        },
      });
      drawDosFrames(session, canvas);
      if (audio && gain) playDosAudio(session, audio, gain);
      mute.onclick = () => {
        const muted = mute.getAttribute('aria-pressed') !== 'true';
        mute.setAttribute('aria-pressed', String(muted));
        if (gain) gain.gain.value = muted ? 0 : 0.65;
        if (audio?.state === 'suspended') void audio.resume().catch(() => {});
      };
      session.events().onExit(() => {
        stop();
        notice.textContent = '游戏已退出。';
      });
      setup.hidden = true;
      canvas.hidden = false;
      restart.hidden = false;
      if (nameKeys) nameKeys.disabled = false;
      download.disabled = mute.disabled = false;
      setControls(true);
      canvas.focus({ preventScroll: true });
      notice.textContent = '运行中';
      loop = window.setInterval(() => { void persist(); }, 7000);
      report('game_ready', { source });
    } catch (error) {
      stop();
      notice.textContent = external && error instanceof Error ? error.message : '加载失败，请重试。';
      launch.disabled = picker.disabled = false;
      if (gamePicker) gamePicker.disabled = false;
      report('game_load_error', { source, reason: 'engine' });
    } finally {
      archiveController.abort();
    }
  });

  download.addEventListener('click', async () => {
    download.disabled = true;
    try {
      await persist();
      if (!Object.keys(slots).length) {
        storageNotice.textContent = '请先在原作里保存。';
        return;
      }
      const file = new Blob([Uint8Array.from(zipSync(slots))], { type: 'application/zip' });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = backupName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally { download.disabled = false; }
  });

  void storageReady.then(() => { if (!session && !launch.disabled) picker.disabled = false; });
  picker.addEventListener('change', async () => {
    const file = picker.files?.[0];
    picker.value = '';
    if (!file) return;
    launch.disabled = picker.disabled = true;
    try {
      await storageReady;
      if (file.name !== backupName || file.size > maxSaveBytes) throw Error();
      const restored = readSlots(new Uint8Array(await file.arrayBuffer()));
      if (!Object.keys(restored).length) throw Error();
      await writeSaves(restored);
      storageNotice.textContent = '已导入存档。从标题菜单读取进度。';
    } catch { storageNotice.textContent = '导入失败，请选择这款游戏导出的存档。'; }
    finally { launch.disabled = picker.disabled = false; }
  });

  restart.addEventListener('click', async () => {
    restart.disabled = true;
    await persist();
    location.reload();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) void persist(); });

  const tap = (key: number) => {
    const active = session;
    if (!active) return;
    active.sendKeyEvent(key, true);
    setTimeout(() => active.sendKeyEvent(key, false), 110);
  };
  for (const button of nameKeys?.querySelectorAll<HTMLButtonElement>('[data-dos-key]') ?? []) {
    button.addEventListener('click', () => {
      tap(Number(button.dataset.dosKey));
      canvas.focus({ preventScroll: true });
    });
  }

  const punctuation: Record<string, number> = { Semicolon: 59, Slash: 47, Comma: 44, Period: 46, Minus: 45, Backspace: 259 };
  for (const event of ['keydown', 'keyup']) canvas.addEventListener(event, keyEvent => {
    const key = keyEvent as KeyboardEvent;
    if (key.ctrlKey || key.metaKey || key.altKey || key.isComposing) return;
    const code = /^(Key[A-Z]|Digit[0-9])$/.test(key.code) ? key.code.at(-1)!.charCodeAt(0) : punctuation[key.code];
    if (code !== undefined) {
      key.preventDefault();
      session?.sendKeyEvent(code, event === 'keydown');
    }
  });
  canvas.addEventListener('blur', () => {
    if (!session) return;
    for (const code of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') session.sendKeyEvent(code.charCodeAt(0), false);
    for (const code of Object.values(punctuation)) session.sendKeyEvent(code, false);
  });
  canvas.addEventListener('pointerdown', event => {
    if (!session || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    const box = canvas.getBoundingClientRect();
    session.sendMouseMotion((event.clientX - box.x) / box.width, (event.clientY - box.y) / box.height);
    session.sendMouseButton(0, true);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, () => session?.sendMouseButton(0, false));
  }

  notice.textContent = 'DOS 版已就绪';
  launch.disabled = false;
}
