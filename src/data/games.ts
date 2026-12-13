export const contra = {
  slug: 'contra',
  title: '魂斗罗',
  category: '街机动作',
  cover: 'games/contra/cover.png',
  cartridge: 'games/contra/contra-usa.nes',
  cartridgeTitle: '魂斗罗（美版）',
} as const;

export const mario = {
  slug: 'mario',
  title: '超级马里奥',
  category: '平台跳跃',
  cover: 'games/mario/cover.webp',
  cartridge: 'games/mario/super-mario-bros.nes',
  cartridgeTitle: '超级马里奥（初代）',
} as const;

export const kof97 = {
  slug: 'kof97', title: '拳皇97', category: '街机格斗', cover: 'games/kof97/cover.svg',
} as const;

export const dino = {
  slug: 'dino', title: '恐龙快打', category: '街机动作', cover: 'games/dino/cover.png',
} as const;

export const wofa = {
  slug: 'wofa', title: '三国志 II', category: '街机动作', cover: 'games/wofa/cover.png',
} as const;

export const pal = {
  slug: 'pal', title: '仙剑奇侠传', category: '经典角色扮演', cover: 'games/pal/classic-cover.webp',
} as const;

export const games: ReadonlyArray<{ slug: string; title: string; category: string; cover: string }> = [
  { slug: 'tetris', title: '俄罗斯方块', category: '经典小游戏', cover: 'tetris-cover.svg' },
  contra,
  mario,
  kof97,
  dino,
  wofa,
  pal,
];
