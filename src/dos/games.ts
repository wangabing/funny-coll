import type { PlayerBinding } from '../pc/controls';
import { jinyongBindings, jinyongKeys } from './jinyong';

const xuanyuanBindings = [
  ...jinyongBindings.slice(0, 4),
  { id: 'confirm', label: '确认／菜单', code: 'Enter', primary: true },
  { id: 'talk', label: '对话／调查', code: 'Space' },
  { id: 'cancel', label: '取消', code: 'ControlLeft' },
  { id: 'leave', label: '退出', code: 'Escape' },
] as const satisfies readonly PlayerBinding[];

const xuanyuanKeys: Readonly<Record<string, number>> = {
  up: 265, down: 264, left: 263, right: 262, confirm: 257, talk: 32, cancel: 341, leave: 256,
};

interface DosGame {
  bindings: readonly PlayerBinding[];
  keyCodes: Readonly<Record<string, number>>;
  saveId: string;
  savePath: RegExp;
  saveDirectory?: string;
}

export const dosGames: Readonly<Record<'jinyong' | 'wind-dance' | 'xuan-yuan-2', DosGame>> = {
  jinyong: {
    bindings: jinyongBindings, keyCodes: jinyongKeys, saveId: 'jinyong-dos-v1',
    savePath: /^[DRS][1-3]\.(GRP|IDX)$/i,
  },
  'wind-dance': {
    bindings: xuanyuanBindings, keyCodes: xuanyuanKeys, saveId: 'wind-dance-dos-community-v1',
    savePath: /^SAVE\/(?:(?:BOOK|MAPZ|SAVE)\.ZA|NAME\.DA)[1-5]$/i, saveDirectory: 'SAVE/',
  },
  'xuan-yuan-2': {
    bindings: xuanyuanBindings, keyCodes: xuanyuanKeys, saveId: 'xuan-yuan-2-dos-community-v1',
    savePath: /^SWD2\/(?:SAVE|MAPZ)\.DA[1-5]$/i, saveDirectory: 'swd2/',
  },
};

export type DosGameId = keyof typeof dosGames;
