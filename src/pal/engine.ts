interface PalFileSystem {
  mkdir(path: string): void;
  mkdirTree(path: string): void;
  mount(type: unknown, options: object, path: string): void;
  unmount(path: string): void;
  syncfs(populate: boolean, callback: (error: unknown) => void): void;
  analyzePath(path: string): { exists: boolean };
  readdir(path: string): string[];
  readFile(path: string): Uint8Array;
  writeFile(path: string, bytes: Uint8Array | string): void;
  unlink(path: string): void;
}

type PalModule = {
  canvas?: HTMLCanvasElement;
  locateFile?: (name: string) => string;
  print?: (message: string) => void;
  printErr?: (message: string) => void;
  onRuntimeInitialized?: () => void;
  onAbort?: () => void;
  onExit?: (code: number) => void;
  cwrap?: (name: string, result: string, args: string[], options: { async: boolean }) =>
    (argc: number, argv: number) => Promise<number>;
};

export function loadPalEngine(
  directory: string,
  canvas: HTMLCanvasElement,
  onStop: (message: string) => void,
  onStoryLog: (message: string) => void,
) {
  const runtime = window as Window & { Module?: PalModule; FS?: PalFileSystem; IDBFS?: unknown };
  return new Promise<{ fs: PalFileSystem; idbfs: unknown; play: () => Promise<number> }>((resolve, reject) => {
    let ready = false;
    const script = document.createElement('script');
    const timeout = window.setTimeout(() => fail(), 30_000);

    function fail() {
      window.clearTimeout(timeout);
      const message = '播放器加载失败，请重新载入页面。';
      if (ready) onStop('游戏运行中断。请重新载入页面并检查原作 ZIP。');
      else reject(new Error(message));
    }

    runtime.Module = {
      canvas,
      locateFile: name => directory + name,
      onAbort: fail,
      onExit: code => onStop(code ? '游戏运行中断，请检查原作 ZIP。' : '游戏已退出。'),
      onRuntimeInitialized: () => {
        window.clearTimeout(timeout);
        if (!runtime.FS || !runtime.IDBFS || !runtime.Module?.cwrap) {
          fail();
          return;
        }
        ready = true;
        resolve({
          fs: runtime.FS,
          idbfs: runtime.IDBFS,
          play: () => runtime.Module!.cwrap!('EMSCRIPTEN_main', 'number', ['number', 'number'], { async: true })(0, 0),
        });
      },
      print: message => {
        if (message.includes('[AUTOSCRIPT]')) return;
        if (message.includes('[SCRIPT]')) onStoryLog(message);
        else console.info(message);
      },
      printErr: message => console.warn(message),
    };
    script.src = directory + 'sdlpal.js';
    script.addEventListener('error', fail, { once: true });
    document.head.append(script);
  });
}

export function syncPalStorage(fs: PalFileSystem, populate: boolean) {
  return new Promise<void>((resolve, reject) => fs.syncfs(populate, error => error ? reject(error) : resolve()));
}
