import type { ButtonKey, ControllerId } from 'jsnes';

export const padButtons = [
  { button: 4, label: '上', icon: 'up', defaults: ['ArrowUp', 'KeyW'] },
  { button: 5, label: '下', icon: 'down', defaults: ['ArrowDown', 'KeyS'] },
  { button: 6, label: '左', icon: 'left', defaults: ['ArrowLeft', 'KeyA'] },
  { button: 7, label: '右', icon: 'right', defaults: ['ArrowRight', 'KeyD'] },
  { button: 1, label: 'B', defaults: ['KeyX', 'KeyG'] },
  { button: 0, label: 'A', defaults: ['KeyZ', 'KeyF'] },
  { button: 2, label: 'SELECT', defaults: ['ShiftRight', 'KeyQ'] },
  { button: 3, label: 'START', defaults: ['Enter', 'KeyE'] },
] as const satisfies readonly { button: ButtonKey; label: string; icon?: string; defaults: readonly [string, string] }[];

export const players = [1, 2] as const satisfies readonly ControllerId[];
export const defaultKeys = players.flatMap(player => padButtons.map(({ defaults }) => String(defaults[player - 1])));
export const bindingTargets = players.flatMap(player => padButtons.map(({ button }) => [player, button] as const));
export const allowedCode = /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Numpad[0-9]|Space|Enter|Shift(Left|Right))$/;

const keyLabels: Record<string, string> = { ShiftLeft: '左 Shift', ShiftRight: '右 Shift', Space: '空格' };
export const keyLabel = (code: string) => keyLabels[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, '小键盘 ').replace(/^Arrow(Up|Down|Left|Right)$/, (_, direction: string) =>
  ({ Up: '↑', Down: '↓', Left: '←', Right: '→' })[direction]!);

export const keyShortcut = (code: string) => code.replace(/^(Key|Digit|Numpad)/, '').replace(/^Shift(Left|Right)$/, 'Shift');
