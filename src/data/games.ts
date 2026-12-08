export const emulatorTitle = '红白机模拟器';

export const games: ReadonlyArray<{ slug: string; title: string; category: string; cover: string }> = [
  { slug: 'tetris', title: '俄罗斯方块', category: '经典小游戏', cover: 'tetris-cover.svg' },
  { slug: 'contra', title: emulatorTitle, category: '自备卡带', cover: 'nes-cover.svg' },
];
