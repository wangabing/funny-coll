import type { PlayerBinding } from '../pc/controls';

export const palBindings = [
  { id: 'up', label: '上', code: 'ArrowUp', direction: 'up' },
  { id: 'left', label: '左', code: 'ArrowLeft', direction: 'left' },
  { id: 'down', label: '下', code: 'ArrowDown', direction: 'down' },
  { id: 'right', label: '右', code: 'ArrowRight', direction: 'right' },
  { id: 'menu', label: '菜单', code: 'Escape' },
  { id: 'confirm', label: '确认', code: 'Enter', primary: true },
] as const satisfies readonly PlayerBinding[];
