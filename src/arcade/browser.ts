import { arcadeArchives, checkArcadeArchive, type ArcadeArchive } from './archives';
import { mountCabinet } from './controls';
import { arcadeGames, type ArcadeGameId, type CabinetWindow } from './cabinet';
import { gameAnalytics } from '../game/analytics';

async function fetchArcadeArchive(directory: string, { name, maxMB }: ArcadeArchive, controller: AbortController, onProgress: (bytes: number) => void) {
  const maxBytes = maxMB * 1024 * 1024;
  let idle: ReturnType<typeof setTimeout>;
  const resetIdle = () => {
    clearTimeout(idle);
    idle = setTimeout(() => controller.abort(), 30000);
  };
  resetIdle();
  try {
    const { signal } = controller;
    const response = await fetch(directory + name, { signal, mode: 'same-origin', redirect: 'error' });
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
        onProgress(bytes);
      }
    } finally {
      reader.releaseLock();
    }
    return new File(chunks, name, { type: 'application/zip' });
  } finally {
    clearTimeout(idle!);
  }
}

export function mountArcade(root: HTMLElement) {
  const id = root.dataset.game as ArcadeGameId;
  const specs = arcadeArchives[id];
  const form = root.querySelector<HTMLFormElement>('[data-arcade-form]')!;
  const screen = root.querySelector<HTMLElement>('[data-arcade-screen]')!;
  const cover = root.querySelector<HTMLImageElement>('[data-arcade-cover]')!;
  const status = root.querySelector<HTMLElement>('[data-arcade-status]')!;
  const retry = root.querySelector<HTMLButtonElement>('[data-arcade-retry]')!;
  const guide = root.querySelector<HTMLDetailsElement>('[data-arcade-guide]')!;
  const start = root.querySelector<HTMLButtonElement>('[data-arcade-start]')!;
  const game = form.querySelector<HTMLInputElement>('[name="game"]')!;
  const bios = form.querySelector<HTMLInputElement>('[name="bios"]');
  const assets = root.dataset.assets;
  const track = gameAnalytics(id);
  let frame: HTMLIFrameElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let active = false;
  let source = 'bundled';
  const connectCabinet = mountCabinet(root, id, () => track('game_start_attempt', { source }));

  function report(message: string) {
    clearTimeout(timer);
    active = false;
    status.textContent = message;
    start.disabled = false;
  }

  function fail(message: string, stage: string, failedSource = source) {
    connectCabinet();
    frame?.remove();
    frame = undefined;
    cover.hidden = false;
    guide.hidden = true;
    form.hidden = false;
    retry.hidden = !assets;
    report(message);
    track('game_load_error', { stage, source: failedSource });
  }

  window.addEventListener('message', event => {
    if (!active || event.origin !== location.origin || !frame || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'arcade-ready') status.textContent = '读取游戏中';
    if (event.data?.type === 'arcade-started') {
      connectCabinet(frame.contentWindow as CabinetWindow);
      cover.hidden = true;
      guide.hidden = false;
      report('运行中');
      track('game_ready', { source });
    }
    if (event.data?.type === 'arcade-error') {
      const names = specs.bios ? 'ROM 和 BIOS' : specs.game.name;
      fail(`启动失败，请核对 ${names} 是否与 FBNeo 兼容。`, 'emulator');
    }
  });

  async function launch(load: () => Promise<[File, File?]>, auto: boolean) {
    if (active) return;
    active = true;
    retry.hidden = true;
    if (auto) form.hidden = true;
    start.disabled = true;
    let stage = auto ? 'download' : 'archive';
    status.textContent = auto ? '下载游戏中' : '检查本机文件中';
    let archives: [File, File?];
    try {
      archives = await load();
      stage = 'archive';
      if (auto) status.textContent = '检查游戏文件中';
      await checkArcadeArchive(archives[0], specs.game);
      if (specs.bios && archives[1]) await checkArcadeArchive(archives[1], specs.bios);
    } catch (error) {
      if (auto) fail('自动加载失败，可选择本机文件启动。', stage, 'bundled');
      else {
        retry.hidden = !assets || Boolean(frame);
        report(error instanceof Error ? error.message : '读取文件失败。');
        track('game_load_error', { stage, source: 'local' });
      }
      return;
    }
    const [rom, system] = archives;
    source = auto ? 'bundled' : 'local';
    clearTimeout(timer);
    connectCabinet(undefined, auto);
    frame?.remove();
    cover.hidden = false;
    guide.hidden = true;
    status.textContent = '加载街机内核中';
    const next = document.createElement('iframe');
    next.title = `${arcadeGames[id].title}游戏`;
    next.allow = 'autoplay; gamepad';
    next.allowFullscreen = true;
    next.src = root.dataset.player!;
    frame = next;
    next.addEventListener('load', () => {
      if (frame === next) next.contentWindow?.postMessage({ type: 'arcade-load', rom, system }, location.origin);
    }, { once: true });
    screen.append(next);
    timer = setTimeout(() => fail('启动超时，可以重试。', 'emulator_timeout'), 45000);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const rom = game.files?.[0];
    const system = bios?.files?.[0];
    if (rom && (!specs.bios || system) && !start.disabled) void launch(async () => [rom, system], false);
  });

  function downloadGame(directory: string) {
    return launch(async () => {
      const controller = new AbortController();
      const bytes = { game: 0, bios: 0 };
      const download = (kind: keyof typeof bytes, spec: ArcadeArchive) => fetchArcadeArchive(directory, spec, controller, received => {
        if (controller.signal.aborted) return;
        bytes[kind] = received;
        const megabytes = (bytes.game + bytes.bios) / 1024 ** 2;
        const message = `下载游戏中 · ${megabytes.toFixed(1)} MB`;
        if (status.textContent !== message) status.textContent = message;
      });
      try {
        return await Promise.all([download('game', specs.game), specs.bios && download('bios', specs.bios)]);
      } finally {
        controller.abort();
      }
    }, true);
  }

  if (assets) {
    retry.addEventListener('click', () => {
      status.focus({ preventScroll: true });
      void downloadGame(assets);
    });
    void downloadGame(assets);
  } else {
    start.disabled = false;
  }
}
