import { zipSync } from 'fflate';
import { gameAnalytics } from '../game/analytics';
import { downloadCdnArchive, verifyArchive, type CdnArchive } from '../game/cdn-archive';
import { mountPcControls } from '../pc/controls';
import { palBindings } from './bindings';
import { maxArchiveBytes, readGameArchive } from './archive';
import { loadPalEngine, syncPalStorage } from './engine';
import { canFollowPalStory, mountPalGuide, palStoryLogLevel } from './guide';

const library = '/funny-coll-pal';
const cachedZip = library + '/game.zip';
const editions = { dos: 'DOS 版', win: 'Windows 版（98 柔情篇）' };

async function prepareArchive(bytes: Uint8Array) {
  const archive = await readGameArchive(bytes);
  const story = archive.edition === 'dos' && await canFollowPalStory(archive.files.get('sss.mkf'));
  return { ...archive, story };
}

export async function mountPal(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const status = root.querySelector<HTMLElement>('[data-pc-status]')!;
  const storageNotice = root.querySelector<HTMLElement>('[data-pc-storage]')!;
  const setup = root.querySelector<HTMLElement>('[data-pc-setup]')!;
  const picker = root.querySelector<HTMLInputElement>('[data-pc-file]')!;
  const launch = root.querySelector<HTMLButtonElement>('[data-pc-launch]')!;
  const saves = root.querySelector<HTMLButtonElement>('[data-pc-saves]')!;
  const restart = root.querySelector<HTMLButtonElement>('[data-pc-restart]')!;
  const report = gameAnalytics('pal');
  const external = JSON.parse(root.dataset.cdnArchive ?? 'null') as CdnArchive | null;
  let running = false;
  let source: 'local' | 'bundled' = 'local';
  let followStory = false;
  let archive: Awaited<ReturnType<typeof prepareArchive>> | undefined;
  let savePath = '';
  const onStoryLog = mountPalGuide(root);

  const virtualKeys: Record<string, number> = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Escape: 27 };
  const setControlsEnabled = mountPcControls(root.querySelector<HTMLElement>('[data-pc-player]')!, {
    bindings: palBindings,
    storageKey: 'funny-coll-pal-controls',
    aliases: { Space: 'confirm' },
    input(id, down) {
      const key = palBindings.find(binding => binding.id === id)!.code;
      canvas.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {
        key, code: key, keyCode: virtualKeys[key], bubbles: true, cancelable: true,
      } as KeyboardEventInit));
      if (down && id === 'confirm') report('game_start_attempt', { source });
    },
  });

  function stopped(message: string) {
    running = false;
    setControlsEnabled(false);
    status.textContent = message;
    restart.hidden = false;
  }

  const { fs, idbfs, play } = await loadPalEngine(root.dataset.engine!, canvas, stopped, message => {
    if (followStory) onStoryLog(message);
  });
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
    status.textContent = edition ? `${editions[edition]}已就绪` : external ? '请选择开始游戏或本地资源。' : '请选择原作资源 ZIP';
    launch.disabled = !edition && !external;
    saves.disabled = !edition;
    if (edition) savePath = `${library}/${edition}`;
  }

  if (fs.analyzePath(cachedZip).exists) {
    status.textContent = '正在读取已导入的资源…';
    try { archive = await prepareArchive(fs.readFile(cachedZip)); } catch { /* Replace via the file picker. */ }
  }
  if (!archive && !external && root.dataset.preview) {
    status.textContent = '正在载入 DOS 版…';
    try {
      const response = await fetch(root.dataset.preview);
      if (response.ok) {
        archive = await prepareArchive(new Uint8Array(await response.arrayBuffer()));
        source = 'bundled';
      }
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
      if (external && file.size !== external.bytes) throw Error('资源大小与当前版本不符。');
      const data = await file.arrayBuffer();
      const bytes = external ? await verifyArchive(data, external) : new Uint8Array(data);
      archive = await prepareArchive(bytes);
      source = 'local';
      if (persistent && !external) {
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

  launch.addEventListener('click', async () => {
    if (running || launch.disabled) return;
    if (!archive && external) {
      launch.disabled = picker.disabled = true;
      status.textContent = '正在下载原作…';
      try {
        if (external.bytes > maxArchiveBytes) throw Error('原作资源 ZIP 超过播放器上限。');
        archive = await prepareArchive(await downloadCdnArchive(external, status));
        source = 'bundled';
        showArchive();
      } catch (error) {
        showArchive();
        status.textContent = error instanceof Error ? error.message : '加载失败，请重试。';
        report('game_load_error', { reason: 'archive' });
        return;
      } finally {
        picker.disabled = false;
      }
    }
    if (!archive || running) return;
    const { edition, files, story } = archive;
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
      const storyLog = story ? `LogLevel=${palStoryLogLevel}\n` : '';
      fs.writeFile('/data/sdlpal.cfg', `SavePath=${savePath}/\nMusic=${music}\nEnableAviPlay=0\n${storyLog}`);
      followStory = story;
      archive = undefined;
      running = true;
      setup.hidden = true;
      restart.hidden = false;
      canvas.hidden = false;
      canvas.focus({ preventScroll: true });
      setControlsEnabled(true);
      status.textContent = `正在运行 · ${editions[edition]}`;
      report('game_ready', { source, edition });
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

  saves.addEventListener('click', () => {
    if (running) canvas.focus({ preventScroll: true });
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
