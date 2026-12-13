import type { PlayerBinding } from '../pc/controls';

export const jinyongBindings = [
  { id: 'up', label: '上', code: 'ArrowUp', direction: 'up' },
  { id: 'down', label: '下', code: 'ArrowDown', direction: 'down' },
  { id: 'left', label: '左', code: 'ArrowLeft', direction: 'left' },
  { id: 'right', label: '右', code: 'ArrowRight', direction: 'right' },
  { id: 'confirm', label: '确认', code: 'Enter', primary: true },
  { id: 'menu', label: '菜单', code: 'Escape' },
  { id: 'space', label: '空格', code: 'Space' },
] as const satisfies readonly PlayerBinding[];

// The emulators 8.5.3 API uses its own virtual key codes.
export const jinyongKeys: Record<string, number> = {
  up: 265, down: 264, left: 263, right: 262, confirm: 257, menu: 256, space: 32,
};

export const zhuyinKeys = [
  ['ㄅ', 49], ['ㄉ', 50], ['ˇ', 51], ['ˋ', 52], ['ㄓ', 53], ['ˊ', 54], ['˙', 55], ['ㄚ', 56], ['ㄞ', 57], ['ㄢ', 48],
  ['ㄆ', 81], ['ㄊ', 87], ['ㄍ', 69], ['ㄐ', 82], ['ㄔ', 84], ['ㄗ', 89], ['ㄧ', 85], ['ㄛ', 73], ['ㄟ', 79], ['ㄣ', 80],
  ['ㄇ', 65], ['ㄋ', 83], ['ㄎ', 68], ['ㄑ', 70], ['ㄕ', 71], ['ㄘ', 72], ['ㄨ', 74], ['ㄜ', 75], ['ㄠ', 76], ['ㄤ', 59],
  ['ㄈ', 90], ['ㄌ', 88], ['ㄏ', 67], ['ㄒ', 86], ['ㄖ', 66], ['ㄙ', 78], ['ㄩ', 77], ['ㄝ', 44], ['ㄡ', 46], ['ㄥ', 47],
  ['ㄦ', 45],
] as const;
