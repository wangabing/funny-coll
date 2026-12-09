import { checkArcadeArchive } from './archives';
import { mountCabinet } from './controls';
import type { CabinetWindow } from './cabinet';

async function fetchArcadeArchive(directory: string, name: string, signal: AbortSignal) {
  const response = await fetch(directory + name, { signal, mode: 'same-origin', redirect: 'error' });
  if (!response.ok) throw Error(`Could not load ${name}`);
  return new File([await response.blob()], name, { type: 'application/zip' });
}

export function mountArcade(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('[data-arcade-form]')!;
  const screen = root.querySelector<HTMLElement>('[data-arcade-screen]')!;
  const cover = root.querySelector<HTMLImageElement>('[data-arcade-cover]')!;
  const status = root.querySelector<HTMLElement>('[data-arcade-status]')!;
  const start = root.querySelector<HTMLButtonElement>('[data-arcade-start]')!;
  const game = form.querySelector<HTMLInputElement>('[name="game"]')!;
  const bios = form.querySelector<HTMLInputElement>('[name="bios"]')!;
  let frame: HTMLIFrameElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const connectCabinet = mountCabinet(root);

  function report(message: string) {
    clearTimeout(timer);
    status.textContent = message;
    start.disabled = false;
  }

  function fail(message: string) {
    connectCabinet();
    frame?.remove();
    frame = undefined;
    cover.hidden = false;
    form.hidden = false;
    report(message);
  }

  window.addEventListener('message', event => {
    if (event.origin !== location.origin || !frame || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'arcade-ready') status.textContent = '读取游戏中';
    if (event.data?.type === 'arcade-started') {
      connectCabinet(frame.contentWindow as CabinetWindow);
      cover.hidden = true;
      report('运行中');
    }
    if (event.data?.type === 'arcade-error') fail('启动失败，请核对 ROM 和 BIOS 是否与 FBNeo 兼容。');
  });

  async function launch(load: () => Promise<readonly [File, File]>, auto: boolean) {
    start.disabled = true;
    status.textContent = auto ? '下载游戏中' : '检查本机文件中';
    let archives: readonly [File, File];
    try {
      archives = await load();
      await checkArcadeArchive(archives[0], 'game');
      await checkArcadeArchive(archives[1], 'bios');
    } catch (error) {
      if (auto) fail('自动加载失败，可选择本机文件启动。');
      else report(error instanceof Error ? error.message : '读取文件失败。');
      return;
    }
    const [rom, system] = archives;
    clearTimeout(timer);
    connectCabinet(undefined, auto);
    frame?.remove();
    status.textContent = '加载街机内核中';
    const next = document.createElement('iframe');
    next.title = '拳皇97游戏';
    next.allow = 'autoplay; gamepad';
    next.allowFullscreen = true;
    next.src = root.dataset.player!;
    frame = next;
    next.addEventListener('load', () => {
      if (frame === next) next.contentWindow?.postMessage({ type: 'arcade-load', rom, system }, location.origin);
    }, { once: true });
    screen.append(next);
    timer = setTimeout(() => fail('启动超时，可以重试。'), 45000);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const rom = game.files?.[0];
    const system = bios.files?.[0];
    if (rom && system && !start.disabled) void launch(async () => [rom, system], false);
  });

  const assets = root.dataset.assets;
  if (assets) {
    form.hidden = true;
    void launch(async () => {
      const controller = new AbortController();
      const downloadTimer = setTimeout(() => controller.abort(), 25000);
      try {
        return await Promise.all([
          fetchArcadeArchive(assets, 'kof97.zip', controller.signal),
          fetchArcadeArchive(assets, 'neogeo.zip', controller.signal),
        ]);
      } finally {
        clearTimeout(downloadTimer);
        controller.abort();
      }
    }, true);
  } else {
    start.disabled = false;
  }
}
