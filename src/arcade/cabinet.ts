export const arcadeKeys = [
  { id: 4, label: '上', code: 'ArrowUp' }, { id: 5, label: '下', code: 'ArrowDown' },
  { id: 6, label: '左', code: 'ArrowLeft' }, { id: 7, label: '右', code: 'ArrowRight' },
  { id: 0, label: 'A', code: 'KeyX' }, { id: 8, label: 'B', code: 'KeyZ' },
  { id: 1, label: 'C', code: 'KeyS' }, { id: 9, label: 'D', code: 'KeyA' },
  { id: 2, label: '投币', code: 'KeyV' }, { id: 3, label: '开始', code: 'Enter' },
] as const;

export const videoModes = ['pixel', 'smooth', 'crt'] as const;
export type VideoMode = typeof videoModes[number];
export type Cabinet = {
  input(id: number, down: boolean): void;
  pause(paused: boolean): void;
  sound(volume: number, unlock?: boolean): void;
  video(mode: VideoMode): void;
  reset(): void;
};

export type CabinetWindow = Window & { arcadeCabinet?: Cabinet };
