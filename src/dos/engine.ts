export interface DosSession {
  width(): number;
  height(): number;
  soundFrequency(): number;
  sendKeyEvent(code: number, down: boolean): void;
  sendMouseMotion(x: number, y: number): void;
  sendMouseButton(button: number, down: boolean): void;
  persist(onlyChanges: boolean): Promise<Uint8Array<ArrayBuffer> | null>;
  exit(): Promise<void>;
  events(): {
    onFrameSize(listener: (width: number, height: number) => void): void;
    onFrame(listener: (rgb: Uint8Array | null, rgba: Uint8Array | null) => void): void;
    onSoundPush(listener: (samples: Float32Array) => void): void;
    onExit(listener: () => void): void;
  };
}

interface DosRuntime {
  pathPrefix: string;
  dosboxWorker(bundles: Uint8Array[], options: {
    onExtractProgress: (bundle: number, file: string, done: number, total: number) => void;
  }): Promise<DosSession>;
}

export async function loadDosRuntime(path: string) {
  const url = new URL(path, location.href);
  const script = document.createElement('script');
  script.src = new URL('emulators.js', url).href;
  await new Promise<void>((resolve, reject) => {
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(Error('DOS 模拟器加载失败。'));
    };
    document.head.append(script);
  });
  const runtime = (window as Window & { emulators?: DosRuntime }).emulators;
  if (!runtime) throw Error('DOS 模拟器未能初始化。');
  runtime.pathPrefix = url.href;
  return runtime;
}

export function drawDosFrames(dos: DosSession, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d', { alpha: false })!;
  let image: ImageData | undefined;
  const resize = (width: number, height: number) => {
    if (!width || !height) return;
    canvas.width = width;
    canvas.height = height;
    canvas.closest<HTMLElement>('[data-pc-player]')?.style.setProperty('--pc-ratio', width + ' / ' + height);
    image = context.createImageData(width, height);
  };
  resize(dos.width(), dos.height());
  dos.events().onFrameSize(resize);
  dos.events().onFrame((rgb, rgba) => {
    if (!image) return;
    if (rgba) image.data.set(rgba);
    else if (rgb) {
      for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
        image.data[j] = rgb[i];
        image.data[j + 1] = rgb[i + 1];
        image.data[j + 2] = rgb[i + 2];
        image.data[j + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
  });
}

export function playDosAudio(dos: DosSession, audio: AudioContext, gain: GainNode) {
  let next = 0;
  dos.events().onSoundPush(samples => {
    const rate = dos.soundFrequency();
    if (audio.state !== 'running' || !rate || !samples.length) return;
    const now = audio.currentTime;
    if (next > now + 0.2) return;
    if (next < now) next = now + 0.045;
    const buffer = audio.createBuffer(1, samples.length, rate);
    buffer.getChannelData(0).set(samples);
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    source.start(next);
    next += buffer.duration;
  });
}
