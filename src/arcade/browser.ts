import { arcadeArchives, checkArcadeArchive, type ArcadeArchive } from './archives';
import { mountCabinet } from './controls';
import { arcadeGames, cabinetCore, cabinetCoreName, type ArcadeGameId, type CabinetWindow } from './cabinet';
import { gameAnalytics } from '../game/analytics';
import { downloadCdnArchive, verifyArchive, type CdnArchive } from '../game/cdn-archive';

async function fetchArcadeFile(path: string, { name, maxMB }: { name: string; maxMB: number },
  controller: AbortController, version?: string, onProgress?: (bytes: number) => void) {
  const request = new URL(path, location.href);
  const cacheKey = request.href;
  const cache = version ? await openArcadeCache() : undefined;
  const saved = await cache?.match(cacheKey).catch(() => undefined);
  if (saved && saved.headers.get('x-arcade-version') === version) {
    const blob = await saved.blob().catch(() => undefined);
    if (blob) return new File([blob], name, { type: blob.type });
  }
  if (version) request.searchParams.set('v', version);

  const maxBytes = maxMB * 1024 * 1024;
  let idle: ReturnType<typeof setTimeout>;
  const resetIdle = () => {
    clearTimeout(idle);
    idle = setTimeout(() => controller.abort(), 30000);
  };
  resetIdle();
  try {
    const { signal } = controller;
    const response = await fetch(request.href, { signal, mode: 'same-origin', redirect: 'error' });
    if (!response.ok || !response.body || Number(response.headers.get('content-length')) > maxBytes) throw Error(`Could not load ${name}`);
    const reader = response.body.getReader();
    const chunks: BlobPart[] = [];
    let bytes = 0;
    resetIdle();
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > maxBytes) throw Error(`Download too large: ${name}`);
        chunks.push(value);
        resetIdle();
        onProgress?.(bytes);
      }
    } finally {
      reader.releaseLock();
    }
    const file = new File(chunks, name, { type: response.headers.get('content-type') ?? '' });
    if (version && globalThis.crypto?.subtle) {
      const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      const actualVersion = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
      if (actualVersion !== version) throw Error(`Unexpected version of ${name}`);
      void cache?.put(cacheKey, new Response(file, {
        headers: { 'content-type': file.type, 'x-arcade-version': version },
      })).catch(() => {});
    }
    return file;
  } finally {
    clearTimeout(idle!);
  }
}

async function openArcadeCache() {
  try { return await globalThis.caches?.open('funny-coll-arcade-v1'); }
  catch { return undefined; }
}

export function mountArcade(root: HTMLElement) {
  const id = root.dataset.game as ArcadeGameId;
  const coreName = cabinetCore(id);
  const specs = arcadeArchives[id];
  const form = root.querySelector<HTMLFormElement>('[data-arcade-form]')!;
  const screen = root.querySelector<HTMLElement>('[data-arcade-screen]')!;
  const cover = root.querySelector<HTMLImageElement>('[data-arcade-cover]')!;
  const status = root.querySelector<HTMLElement>('[data-arcade-status]')!;
  const retry = root.querySelector<HTMLButtonElement>('[data-arcade-retry]')!;
  const guide = root.querySelector<HTMLDetailsElement>('[data-arcade-guide]')!;
  const saveTools = root.querySelector<HTMLDetailsElement>('[data-arcade-saves]');
  const start = root.querySelector<HTMLButtonElement>('[data-arcade-start]')!;
  const game = form.querySelector<HTMLInputElement>('[name="game"]')!;
  const bios = form.querySelector<HTMLInputElement>('[name="bios"]');
  const assets = root.dataset.assets;
  const shared = root.dataset.sharedBios && JSON.parse(root.dataset.sharedBios) as { url: string; version: string };
  const external = JSON.parse(root.dataset.cdnArchive ?? 'null') as CdnArchive | null;
  const versions: Record<string, string> = JSON.parse(root.dataset.versions ?? '{}');
  const track = gameAnalytics(id);
  let frame: HTMLIFrameElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let active = false;
  let source = 'bundled';
  const connectCabinet = mountCabinet(root, id, () => track('game_start_attempt', { source }));
  const range = root.querySelector<HTMLButtonElement>('[data-range]');
  range?.addEventListener('click', async () => {
    if (active || frame || (id !== 'ssriders' && id !== 'twinspri')) return;
    range.disabled = true;
    const module = await import('../range/adapters').catch(() => undefined);
    if (active || frame) return;
    if (!module) { report('练习加载失败，请重试。'); return; }
    const canvas = document.createElement('canvas');
    canvas.tabIndex = -1;
    screen.append(canvas);
    connectCabinet(undefined, true, module.arcadeRange(canvas, id));
    status.textContent = '原创练习';
    root.querySelector('[data-range-launch]')!.setAttribute('hidden', '');
    root.querySelector('[data-local-note]')!.setAttribute('hidden', '');
    root.querySelector('[data-exit-range]')!.removeAttribute('hidden');
    form.hidden = cover.hidden = true;
    canvas.focus({ preventScroll: true });
  });

  function report(message: string) {
    clearTimeout(timer);
    timer = undefined;
    active = false;
    status.textContent = message;
    start.disabled = false;
    if (range) range.disabled = false;
  }

  function fail(message: string, stage: string, failedSource = source) {
    connectCabinet();
    frame?.remove();
    frame = undefined;
    cover.hidden = false;
    guide.hidden = !range;
    if (saveTools) saveTools.hidden = true;
    form.hidden = false;
    retry.hidden = !assets;
    if (external) retry.textContent = '重试下载';
    report(message);
    track('game_load_error', { stage, source: failedSource });
  }

  function openPlayer() {
    frame?.remove();
    const player = document.createElement('iframe');
    player.title = `${arcadeGames[id].title}游戏`;
    player.allow = 'autoplay; gamepad';
    player.allowFullscreen = true;
    player.src = root.dataset.player!;
    const loaded = new Promise<void>(resolve => player.addEventListener('load', () => resolve(), { once: true }));
    frame = player;
    screen.append(player);
    return (message: { type: 'arcade-prepare'; core: File } | { type: 'arcade-load'; rom: File; system?: File }) => {
      void loaded.then(() => {
        if (frame === player) player.contentWindow?.postMessage(message, location.origin);
      });
    };
  }

  window.addEventListener('message', event => {
    if (!active || event.origin !== location.origin || !frame || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'arcade-ready' && timer !== undefined) status.textContent = '读取游戏中';
    if (event.data?.type === 'arcade-started') {
      connectCabinet(frame.contentWindow as CabinetWindow);
      cover.hidden = true;
      root.querySelector('[data-range-launch]')?.setAttribute('hidden', '');
      if (range) form.hidden = true;
      root.querySelector('[data-local-note]')?.setAttribute('hidden', '');
      guide.hidden = false;
      if (saveTools) saveTools.hidden = false;
      report('运行中');
      track('game_ready', { source });
    }
    if (event.data?.type === 'arcade-error') {
      const names = specs.bios ? 'ROM 和 BIOS' : specs.game.name;
      const coreLabels = { snes9x: 'Snes9x', fbneo: 'FBNeo' };
      fail(`启动失败，请核对 ${names} 是否与 ${coreLabels[cabinetCoreName(id)]} 兼容。`, 'emulator');
    }
  });

  if (saveTools) {
    const download = saveTools.querySelector<HTMLButtonElement>('[data-save-download]')!;
    const picker = saveTools.querySelector<HTMLInputElement>('[data-save-import]')!;
    const notice = saveTools.querySelector<HTMLElement>('[data-save-status]')!;
    async function withSave(action: () => Promise<void>) {
      download.disabled = picker.disabled = true;
      try { await action(); }
      catch (error) { notice.textContent = error instanceof Error ? error.message : '无法使用浏览器存档。'; }
      finally { download.disabled = picker.disabled = false; }
    }
    const cabinet = () => (frame?.contentWindow as CabinetWindow | undefined)?.arcadeCabinet;
    download.addEventListener('click', () => void withSave(async () => {
      const bytes = await cabinet()?.save?.();
      if (!bytes) return;
      const url = URL.createObjectURL(new Blob([bytes]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${id}-jp.srm`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notice.textContent = '存档已保存在浏览器。';
    }));
    picker.addEventListener('change', () => {
      const file = picker.files?.[0];
      picker.value = '';
      if (!file) return;
      void withSave(async () => {
        if (file.name !== `${id}-jp.srm` || file.size > 128 * 1024) throw Error('请选择这款游戏导出的存档。');
        await cabinet()?.restore?.(new Uint8Array(await file.arrayBuffer()));
        notice.textContent = '已恢复。请在原作标题菜单读取进度。';
      });
    });
  }

  async function launch(load: (controller: AbortController) => Promise<[File, File?]>, auto: boolean) {
    if (active) return;
    active = true;
    if (range) range.disabled = true;
    retry.hidden = true;
    if (auto || external) form.hidden = true;
    start.disabled = true;
    let stage = auto ? 'download' : 'archive';
    status.textContent = auto ? '下载游戏中' : '检查本机文件中';
    const archiveController = new AbortController();
    const coreController = new AbortController();
    const corePath = auto && root.dataset.core;
    const playerInPreparation = corePath ? openPlayer() : undefined;
    const prepared = corePath && playerInPreparation
      ? fetchArcadeFile(corePath, { name: coreName, maxMB: 24 }, coreController, versions[coreName])
        .then(core => playerInPreparation({ type: 'arcade-prepare', core }), () => {})
      : undefined;
    let archives: [File, File?];
    try {
      archives = await load(archiveController);
      stage = 'archive';
      if (auto) status.textContent = '检查游戏文件中';
      await checkArcadeArchive(archives[0], specs.game);
      if (specs.bios) {
        if (!archives[1] && shared) {
          status.textContent = '读取 Neo Geo BIOS';
          archives[1] = await fetchArcadeFile(shared.url, specs.bios, archiveController, shared.version)
            .catch(() => { throw Error('站内 BIOS 加载失败，可选择本机 neogeo.zip。'); });
        }
        if (!archives[1]) throw Error('请提供 ' + specs.bios.name);
        await checkArcadeArchive(archives[1], specs.bios);
      }
      if (prepared) {
        status.textContent = '准备模拟器内核中';
        await prepared;
      }
    } catch (error) {
      if (auto) fail('自动加载失败，可选择本机文件启动。', stage, 'bundled');
      else if (external) {
        fail(error instanceof Error ? error.message : '读取文件失败。', stage, 'local');
      } else {
        retry.hidden = !assets || Boolean(frame);
        report(error instanceof Error ? error.message : '读取文件失败。');
        track('game_load_error', { stage, source: 'local' });
      }
      return;
    } finally {
      archiveController.abort();
      coreController.abort();
    }
    const [rom, system] = archives;
    source = auto ? 'bundled' : 'local';
    clearTimeout(timer);
    connectCabinet(undefined, auto);
    cover.hidden = false;
    guide.hidden = true;
    status.textContent = '加载模拟器内核中';
    const send = playerInPreparation ?? openPlayer();
    send({ type: 'arcade-load', rom, system });
    timer = setTimeout(() => fail('启动超时，可以重试。', 'emulator_timeout'), 45000);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const rom = game.files?.[0];
    const system = bios?.files?.[0];
    if (!rom || (!external && specs.bios && !system && !shared) || start.disabled) return;
    void launch(async controller => {
      if (!external) return [rom, system];
      if (rom.size !== external.bytes) throw Error('资源大小与当前版本不符。');
      await verifyArchive(await rom.arrayBuffer(), external);
      const bios = specs.bios && assets
        ? await fetchArcadeFile(assets + specs.bios.name, specs.bios, controller, versions[specs.bios.name])
        : system;
      return [new File([rom], specs.game.name), bios];
    }, false);
  });

  function downloadGame(directory: string) {
    return launch(async controller => {
      const bytes = { game: 0, bios: 0 };
      const download = async (kind: keyof typeof bytes, spec: ArcadeArchive) => {
        if (kind === 'game' && external) {
          const archive = await downloadCdnArchive(external, status, controller.signal);
          return new File([archive], spec.name);
        }
        return fetchArcadeFile(directory + spec.name, spec, controller, versions[spec.name], received => {
          if (external || controller.signal.aborted) return;
          bytes[kind] = received;
          const megabytes = (bytes.game + bytes.bios) / 1024 ** 2;
          const message = `下载游戏中 · ${megabytes.toFixed(1)} MB`;
          if (status.textContent !== message) status.textContent = message;
        });
      };
      return Promise.all([download('game', specs.game), specs.bios && !shared ? download('bios', specs.bios) : undefined]);
    }, true);
  }

  if (assets) {
    retry.addEventListener('click', () => {
      status.focus({ preventScroll: true });
      void downloadGame(assets);
    });
    if (external) {
      retry.hidden = false;
      start.disabled = false;
    } else void downloadGame(assets);
  } else {
    start.disabled = false;
  }
}
