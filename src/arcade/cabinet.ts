import { chronoTrigger, dino, dkc, finalFantasy6, kof97, mslug, snowbros, ssriders, twinspri, wofa } from '../data/games';

export const arcadeEngine = 'arcade/4.2.3/';
export const arcadeCore = 'fbneo-legacy-wasm.data';
export const arcadeEmulatorScript = 'src/emulator.js?v=2';
export const arcadeGameManagerScript = 'src/GameManager.js?v=2';

const directions = [
  { id: 4, label: '上', code: 'ArrowUp' }, { id: 5, label: '下', code: 'ArrowDown' },
  { id: 6, label: '左', code: 'ArrowLeft' }, { id: 7, label: '右', code: 'ArrowRight' },
] as const;

export const arcadeCommands = [
  { id: 2, label: '投币', code: 'KeyV' }, { id: 3, label: '开始', code: 'Enter' },
] as const;

const consoleCommands = [
  { id: 2, label: '选择', code: 'KeyV' }, { id: 3, label: '开始', code: 'Enter' },
] as const;

const attackAndJump = [
  { id: 0, label: '攻击', name: '攻击', code: 'KeyX' },
  { id: 8, label: '跳跃', name: '跳跃', code: 'KeyZ' },
] as const;

const snesActions = [
  { id: 10, label: 'L', name: '按键 L', code: 'KeyQ' },
  { id: 11, label: 'R', name: '按键 R', code: 'KeyW' },
  { id: 9, label: 'X', name: '按键 X', code: 'KeyS' },
  { id: 1, label: 'Y', name: '按键 Y', code: 'KeyX' },
  { id: 8, label: 'A', name: '按键 A', code: 'KeyA' },
  { id: 0, label: 'B', name: '按键 B', code: 'KeyZ' },
] as const;

export const arcadeGames = {
  ssriders: {
    ...ssriders, subtitle: 'SUNSET RIDERS · 2P EBD', platform: 'KONAMI', board: '街机', year: 1991,
    secondPad: true,
    actions: [
      { id: 0, label: '射击', name: '射击', code: 'KeyX' },
      { id: 8, label: '跳跃', name: '跳跃', code: 'KeyZ' },
    ],
  },
  twinspri: {
    ...twinspri, subtitle: '双人弹幕对战', platform: 'NEO GEO', board: 'MVS', year: 1996,
    secondPad: true,
    actions: [
      { id: 0, label: '射击', name: '射击', code: 'KeyX' },
      { id: 8, label: '炸弹', name: '炸弹', code: 'KeyZ' },
    ],
  },
  snowbros: {
    ...snowbros, subtitle: 'SNOW BROS.', platform: 'TOAPLAN', board: '街机', year: 1990,
    secondPad: true,
    actions: attackAndJump,
  },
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
  mslug: {
    ...mslug, subtitle: 'METAL SLUG', platform: 'NEO GEO', board: 'MVS', year: 1996,
    actions: [
      { id: 0, label: '射击', name: '射击', code: 'KeyX' },
      { id: 8, label: '跳跃', name: '跳跃', code: 'KeyZ' },
      { id: 1, label: '手雷', name: '手雷', code: 'KeyC' },
    ],
  },
  dkc: {
    ...dkc, subtitle: 'SUPER DONKEY KONG', platform: 'SUPER FAMICOM', board: 'SFC', year: 1994,
    actions: snesActions,
  },
  'chrono-trigger': {
    ...chronoTrigger, subtitle: 'CHRONO TRIGGER · 简中剧情版', platform: 'SUPER FAMICOM', board: 'SFC', year: 1995,
    actions: snesActions,
  },
  'final-fantasy-6': {
    ...finalFantasy6, subtitle: 'FINAL FANTASY VI · 简中剧情版', platform: 'SUPER FAMICOM', board: 'SFC', year: 1994,
    actions: snesActions,
  },
} as const;

export type ArcadeGameId = keyof typeof arcadeGames;
export const cabinetHasSaves = (id: ArcadeGameId) => id === 'chrono-trigger' || id === 'final-fantasy-6';
export const cabinetCoreName = (id: ArcadeGameId) => arcadeGames[id].board === 'SFC' ? 'snes9x' : 'fbneo';
export const cabinetCommands = (id: ArcadeGameId) => cabinetCoreName(id) === 'fbneo' ? arcadeCommands : consoleCommands;
// Keep each player's RetroPad IDs (0–15) in a separate range for key remapping.
export const padStride = 16;
const secondKeys: Record<number, string> = {
  4: 'KeyW', 5: 'KeyS', 6: 'KeyA', 7: 'KeyD', 0: 'KeyG', 8: 'KeyF', 2: 'KeyQ', 3: 'KeyE',
};
export function arcadeKeys(id: ArcadeGameId) {
  const first = [...directions, ...arcadeGames[id].actions, ...cabinetCommands(id)];
  if (!('secondPad' in arcadeGames[id])) return first;
  return [...first, ...first.map(key => ({
    id: key.id + padStride, label: '2P ' + key.label, code: secondKeys[key.id],
  }))];
}
export const cabinetCore = (id: ArcadeGameId) => cabinetCoreName(id) + '-legacy-wasm.data';

export const videoModes = ['pixel', 'smooth', 'crt'] as const;
export type VideoMode = typeof videoModes[number];
export type Cabinet = {
  input(id: number, down: boolean): void;
  pause(paused: boolean): void;
  sound(volume: number, unlock?: boolean): void;
  video(mode: VideoMode): void;
  reset(): void;
  save?(): Promise<Uint8Array<ArrayBuffer>>;
  restore?(bytes: Uint8Array<ArrayBuffer>): Promise<void>;
};

export type CabinetWindow = Window & { arcadeCabinet?: Cabinet };
