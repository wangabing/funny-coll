import { dino, kof97, wofa } from '../data/games';

export const arcadeEngine = 'arcade/4.2.3/';
export const arcadeCore = 'fbneo-legacy-wasm.data';
export const arcadeEmulatorScript = 'src/emulator.js?v=2';

const directions = [
  { id: 4, label: '上', code: 'ArrowUp' }, { id: 5, label: '下', code: 'ArrowDown' },
  { id: 6, label: '左', code: 'ArrowLeft' }, { id: 7, label: '右', code: 'ArrowRight' },
] as const;

export const arcadeCommands = [
  { id: 2, label: '投币', code: 'KeyV' }, { id: 3, label: '开始', code: 'Enter' },
] as const;

const attackAndJump = [
  { id: 0, label: '攻击', name: '攻击', code: 'KeyX' },
  { id: 8, label: '跳跃', name: '跳跃', code: 'KeyZ' },
] as const;

export const arcadeGames = {
  kof97: {
    ...kof97, subtitle: "THE KING OF FIGHTERS '97", platform: 'NEO GEO', board: 'MVS', year: 1997,
    actions: [
      { id: 0, label: 'A', name: '按键 A', code: 'KeyX' }, { id: 8, label: 'B', name: '按键 B', code: 'KeyZ' },
      { id: 1, label: 'C', name: '按键 C', code: 'KeyS' }, { id: 9, label: 'D', name: '按键 D', code: 'KeyA' },
    ],
  },
  dino: {
    ...dino, subtitle: 'CADILLACS AND DINOSAURS', platform: 'CAPCOM', board: 'CPS-1', year: 1993,
    actions: attackAndJump,
  },
  wofa: {
    ...wofa, subtitle: 'SANGOKUSHI II', platform: 'CAPCOM', board: 'CPS-1', year: 1992,
    actions: attackAndJump,
  },
} as const;

export type ArcadeGameId = keyof typeof arcadeGames;
export const arcadeKeys = (id: ArcadeGameId) => [...directions, ...arcadeGames[id].actions, ...arcadeCommands];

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
