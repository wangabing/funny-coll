import { zipSync } from 'fflate';
import { gameAnalytics } from '../game/analytics';
import { maxArchiveBytes, readGameArchive } from './archive';
import { loadPalEngine, syncPalStorage } from './engine';

const library = '/funny-coll-pal';
const cachedZip = library + '/game.zip';
const editions = { dos: 'DOS 版', win: 'Windows 版（98 柔情篇）' };

export async function mountPal(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const status = root.querySelector<HTMLElement>('[data-pal-status]')!;
  const storageNotice = root.querySelector<HTMLElement>('[data-pal-storage]')!;
  const setup = root.querySelector<HTMLElement>('[data-pal-setup]')!;
  const picker = root.querySelector<HTMLInputElement>('[data-pal-file]')!;
  const launch = root.querySelector<HTMLButtonElement>('[data-pal-launch]')!;
  const saves = root.querySelector<HTMLButtonElement>('[data-pal-saves]')!;
  const restart = root.querySelector<HTMLButtonElement>('[data-pal-restart]')!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-pal-key]')];
  const report = gameAnalytics('pal');
  let running = false;
  let archive: Awaited<ReturnType<typeof readGameArchive>> | undefined;
  let savePath = '';

  function stopped(message: string) {
    running = false;
    for (const button of buttons) button.disabled = true;
    status.textContent = message;
    restart.hidden = false;
  }

  const { fs, idbfs, play } = await loadPalEngine(root.dataset.engine!, canvas, stopped);
  fs.mkdir('/data');
  fs.mkdir(library);
  let persistent = false;
  let mounted = false;
  try {
    if (navigator.locks) {
      const available = await new Promise<boolean>((resolve, reject) => {
        void navigator.locks.request('funny-coll-pal', { ifAvailable: true }, lock => {
          resolve(Boolean(lock));
          if (lock) return new Promise<void>(release => window.addEventListener('pagehide', () => release(), { once: true }));
        }).catch(reject);
      });
      if (!available) throw new Error('正在其他标签页使用');
    }
    fs.mount(idbfs, {}, library);
    mounted = true;
    await syncPalStorage(fs, true);
    persistent = true;
  } catch {
    if (mounted) fs.unmount(library);
    storageNotice.textContent = '本页暂时无法使用浏览器存储。离开前可下载存档。';
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });

  function showArchive() {
    const edition = archive?.edition;
    status.textContent = edition ? `${editions[edition]}已就绪` : '请选择原作资源 ZIP';
    launch.disabled = !edition;
    saves.disabled = !edition;
    if (edition) savePath = `${library}/${edition}`;
  }

  if (fs.analyzePath(cachedZip).exists) {
    status.textContent = '正在读取已导入的资源…';
    try { archive = await readGameArchive(fs.readFile(cachedZip)); } catch { /* Replace via the file picker. */ }
  }
  if (!archive && root.dataset.preview) {
    status.textContent = '正在载入本机试玩样本…';
    try {
      const response = await fetch(root.dataset.preview);
      if (response.ok) archive = await readGameArchive(new Uint8Array(await response.arrayBuffer()));
    } catch { /* The file picker remains available. */ }
  }
  showArchive();
  picker.disabled = false;

  picker.addEventListener('change', async () => {
    const file = picker.files?.[0];
    if (!file) return;
    picker.disabled = launch.disabled = saves.disabled = true;
    status.textContent = '正在检查原作资源…';
    try {
      if (file.size > maxArchiveBytes) throw new Error('请选择 192 MB 以内的原作资源 ZIP。');
      const bytes = new Uint8Array(await file.arrayBuffer());
      archive = await readGameArchive(bytes);
      if (persistent) {
        try {
          fs.writeFile(cachedZip, bytes);
          await syncPalStorage(fs, false);
        } catch {
          if (fs.analyzePath(cachedZip).exists) fs.unlink(cachedZip);
          storageNotice.textContent = '资源无法保留，刷新后可重新导入。请下载存档留作备份。';
        }
      }
      showArchive();
    } catch (error) {
      showArchive();
      status.textContent = error instanceof Error ? error.message : '读取 ZIP 失败，请重新选择。';
      report('game_load_error', { reason: 'archive' });
    } finally {
      picker.value = '';
      picker.disabled = false;
    }
  });

  launch.addEventListener('click', () => {
    if (!archive || running) return;
    const { edition, files } = archive;
    try {
      fs.mkdirTree(savePath);
      for (const [name, data] of files) {
        if (name.endsWith('.rpg')) {
          if (/^[1-5]\.rpg$/.test(name) && !fs.analyzePath(`${savePath}/${name}`).exists) {
            fs.writeFile(`${savePath}/${name}`, data);
          }
        } else {
          const path = '/data/' + name;
          fs.mkdirTree(path.slice(0, path.lastIndexOf('/')));
          fs.writeFile(path, data);
        }
      }
      const music = edition === 'win' && !files.has('mus.mkf') ? 'MIDI' : 'RIX';
      fs.writeFile('/data/sdlpal.cfg', `SavePath=${savePath}/\nMusic=${music}\nEnableAviPlay=0\n`);
      archive = undefined;
      running = true;
      setup.hidden = true;
      restart.hidden = false;
      canvas.hidden = false;
      canvas.focus({ preventScroll: true });
      for (const button of buttons) button.disabled = false;
      status.textContent = `正在运行 · ${editions[edition]}`;
      report('game_ready', { source: 'local', edition });
      if (persistent) void syncPalStorage(fs, false).catch(() => { /* Saves also sync when written by SDLPAL. */ });
      void Promise.resolve(play()).then(code => {
        if (running) stopped(code ? '游戏运行中断，请检查原作 ZIP。' : '游戏已退出。');
      }).catch(() => stopped('游戏运行中断，请检查原作 ZIP。'));
    } catch {
      stopped('游戏启动失败，请重新载入页面。');
      launch.disabled = true;
      report('game_load_error', { reason: 'startup' });
    }
  });

  const pressed = new Map<number, HTMLButtonElement>();
  const keyDownAt = new Map<HTMLButtonElement, number>();
  const releaseTimers = new Map<HTMLButtonElement, number>();
  const activate = () => report('game_start_attempt', { source: 'local' });
  const keys: Record<string, number> = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Escape: 27 };
  function send(button: HTMLButtonElement, down: boolean) {
    const key = button.dataset.palKey!;
    button.toggleAttribute('data-pressed', down);
    canvas.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {
      key, code: key, keyCode: keys[key], bubbles: true, cancelable: true,
    } as KeyboardEventInit));
    if (down && key === 'Enter') activate();
  }

  function pressKey(button: HTMLButtonElement) {
    window.clearTimeout(releaseTimers.get(button));
    releaseTimers.delete(button);
    keyDownAt.set(button, performance.now());
    send(button, true);
  }

  function releaseKey(button: HTMLButtonElement, immediately = false) {
    window.clearTimeout(releaseTimers.get(button));
    const finish = () => {
      releaseTimers.delete(button);
      keyDownAt.delete(button);
      send(button, false);
    };
    // The original polls SDL input. A quick tap needs to span a game frame.
    const remaining = 110 - (performance.now() - (keyDownAt.get(button) ?? 0));
    if (immediately || remaining <= 0) finish();
    else releaseTimers.set(button, window.setTimeout(finish, remaining));
  }

  function release(pointer: number) {
    const button = pressed.get(pointer);
    if (!button) return;
    pressed.delete(pointer);
    if (![...pressed.values()].includes(button)) releaseKey(button);
  }

  for (const button of buttons) {
    button.addEventListener('pointerdown', event => {
      if (!running || event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      const held = [...pressed.values()].includes(button);
      pressed.set(event.pointerId, button);
      if (!held) pressKey(button);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      button.addEventListener(event, pointer => release(pointer.pointerId));
    }
    button.addEventListener('click', event => {
      if (!running || event.detail !== 0) return;
      canvas.focus({ preventScroll: true });
      pressKey(button);
      releaseKey(button);
    });
  }
  window.addEventListener('blur', () => {
    pressed.clear();
    keyDownAt.forEach((_, button) => releaseKey(button, true));
  });
  canvas.addEventListener('keydown', event => {
    if (!running) return;
    if (event.key in keys || event.code === 'Space') event.preventDefault();
    if (event.key === 'Enter' || event.code === 'Space') activate();
  });

  saves.addEventListener('click', () => {
    const slots = fs.analyzePath(savePath).exists
      ? fs.readdir(savePath).filter(name => /^[1-5]\.rpg$/.test(name))
      : [];
    if (!slots.length) {
      status.textContent = '还没有存档。请先在游戏菜单中存档。';
      return;
    }
    const zip = zipSync(Object.fromEntries(slots.map(name => [name, fs.readFile(`${savePath}/${name}`)])));
    const url = URL.createObjectURL(new Blob([new Uint8Array(zip)], { type: 'application/zip' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = '仙剑奇侠传-存档.zip';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  restart.addEventListener('click', () => location.reload());
}
