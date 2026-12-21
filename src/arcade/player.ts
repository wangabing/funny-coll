import { arcadeEmulatorScript, arcadeGameManagerScript, padStride, type CabinetWindow, type VideoMode } from './cabinet';

type SaveFileSystem = {
  writeFile(path: string, bytes: Uint8Array): void;
  syncfs(populate: boolean, callback: (error: unknown) => void): void;
};
type ArcadeFrameWindow = CabinetWindow & { EJS_emulator?: {
  gameManager?: {
    getFrameNum(): number;
    simulateInput(player: number, id: number, value: number): void;
    restart(): void;
    getSaveFile(): Uint8Array<ArrayBuffer> | null;
    getSaveFilePath(): string;
    loadSaveFiles(): void;
    FS: SaveFileSystem;
  };
  play(): void;
  pause(): void;
  setVolume(volume: number): void;
  enableShader(shader: string): void;
  Module?: { AL?: { currentCtx?: { audioCtx?: AudioContext } } };
} };

const shaders: Record<VideoMode, string> = { pixel: 'disabled', smooth: '2xScaleHQ.glslp', crt: 'crt-easymode.glslp' };

export function mountArcadePlayer(host: HTMLElement) {
  const base = host.dataset.engine!;
  // The bundled core requests a screen wake lock without handling denial.
  // The iframe can keep playing when battery saver or browser policy refuses it.
  window.addEventListener('unhandledrejection', event => {
    const error = event.reason;
    if (error?.name === 'NotAllowedError' && /wake lock/i.test(error.message)) event.preventDefault();
  });
  let loading = false;
  type GameFiles = { gameUrl: File; biosUrl?: File };
  let provideGameFiles!: (files: GameFiles) => void;
  const gameFiles = new Promise<GameFiles>(resolve => { provideGameFiles = resolve; });
  const notify = (type: string) => parent.postMessage({ type }, location.origin);
  window.addEventListener('message', event => {
    if (event.source !== parent || event.origin !== location.origin) return;
    const data = event.data;
    if (data?.type === 'arcade-prepare' && data.core instanceof File) {
      if (!loading) start(data.core);
      return;
    }
    if (data?.type !== 'arcade-load' || !(data.rom instanceof File) ||
        (host.hasAttribute('data-bios') && !(data.system instanceof File))) return;
    provideGameFiles({ gameUrl: data.rom, biosUrl: data.system });
    if (!loading) start();
  });

  function start(core?: File) {
    loading = true;
    let finished = false;
    function finish(type: 'arcade-started' | 'arcade-error') {
      if (finished) return;
      finished = true;
      observer.disconnect();
      // The cabinet handles emulator results once it has handed off the validated archives.
      void gameFiles.then(() => notify(type));
    }
    const observer = new MutationObserver(() => {
      if (host.querySelector('.ejs_error_text')) finish('arcade-error');
    });
    observer.observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    const paths: Record<string, string> = {
      'emulator.js': base + arcadeEmulatorScript,
      'GameManager.js': base + arcadeGameManagerScript,
    };
    if (core) paths[core.name] = URL.createObjectURL(core);
    Object.assign(window, {
      EJS_player: '#arcade-player',
      EJS_paths: paths,
      EJS_core: host.dataset.core,
      EJS_pathtodata: base,
      EJS_gameUrl: host.dataset.archive,
      EJS_prepareGameFiles: () => gameFiles,
      EJS_dontExtractBIOS: true,
      EJS_language: 'zh-CN',
      EJS_startOnLoaded: true,
      EJS_volume: 0,
      EJS_disableLocalStorage: true,
      EJS_threads: false,
      EJS_forceLegacyCores: true,
      EJS_disableDatabases: true,
      EJS_CacheLimit: 0,
      EJS_DEBUG_XX: true,
      EJS_ready: () => notify('arcade-ready'),
      EJS_onCoreLog: (message: string) => {
        if (/\[libretro ERROR\] \[FBNeo\]|\bFailed to load content\b/i.test(message)) finish('arcade-error');
      },
      EJS_onGameStart: async () => {
        // EmulatorJS can dispatch "start" before the core has run a frame.
        const scope = window as ArcadeFrameWindow;
        const engine = scope.EJS_emulator;
        const manager = engine?.gameManager;
        const initial = manager?.getFrameNum() ?? 0;
        for (let i = 0; i < 20 && !finished; i++) {
          await new Promise(resolve => setTimeout(resolve, 250));
          if (!finished && engine && manager && manager.getFrameNum() > initial) {
            const syncSaves = () => new Promise<void>((resolve, reject) => {
              manager.FS.syncfs(false, error => error ? reject(error) : resolve());
            });
            scope.arcadeCabinet = {
              input: (id, down) => manager.simulateInput(Math.floor(id / padStride), id % padStride, Number(down)),
              pause: paused => paused ? engine.pause() : engine.play(),
              sound: (volume, unlock) => {
                if (unlock) void engine.Module?.AL?.currentCtx?.audioCtx?.resume().catch(() => {});
                engine.setVolume(volume);
              },
              video: mode => { host.dataset.video = mode; engine.enableShader(shaders[mode]); },
              reset: () => { manager.restart(); engine.play(); },
            };
            if (host.hasAttribute('data-saves')) {
              scope.arcadeCabinet.save = async () => {
                const bytes = manager.getSaveFile();
                if (!bytes?.length) throw Error('没有可下载的存档。请先在游戏内保存。');
                await syncSaves();
                return bytes;
              };
              scope.arcadeCabinet.restore = async bytes => {
                const current = manager.getSaveFile();
                if (!current?.length || bytes.length !== current.length) throw Error('存档大小与这张卡带不符。');
                manager.FS.writeFile(manager.getSaveFilePath(), bytes);
                manager.loadSaveFiles();
                await syncSaves();
              };
              document.addEventListener('visibilitychange', () => {
                if (document.hidden) manager.getSaveFile();
              });
            }
            return finish('arcade-started');
          }
        }
        finish('arcade-error');
      },
    });
    const loader = document.createElement('script');
    loader.src = base + 'loader.js';
    loader.addEventListener('error', () => finish('arcade-error'), { once: true });
    document.head.append(loader);
  }
}
