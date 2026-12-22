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

export const tank = {
  slug: 'tank', title: '坦克大战', category: '红白机动作', cover: 'games/tank/cover.webp',
  cartridge: 'games/tank/battle-city.nes', cartridgeTitle: '坦克大战（日版）',
} as const;

export const island = {
  slug: 'island', title: '冒险岛', category: '平台跳跃', cover: 'games/island/cover.webp',
  cartridge: 'games/island/adventure-island.nes', cartridgeTitle: '冒险岛（日版）',
} as const;

export const dd2 = {
  slug: 'dd2', title: '双截龙2', category: '红白机动作', cover: 'games/dd2/cover.webp',
  cartridge: 'games/dd2/double-dragon-ii.nes', cartridgeTitle: '双截龙2：复仇（日版）',
} as const;

export const chipDale = {
  slug: 'chip-dale', title: '松鼠大战', category: '双人合作闯关', cover: 'games/chip-dale/cover.webp',
  cartridge: 'games/chip-dale/chip-dale.nes', cartridgeTitle: '松鼠大战（初代美版）',
} as const;

export const bomberman2 = {
  slug: 'bomberman-2', title: '炸弹人 II', category: '迷宫闯关与对战', cover: 'games/bomberman-2/cover.webp',
  cartridge: 'games/bomberman-2/bomberman-2.nes', cartridgeTitle: '炸弹人 II（美版）',
} as const;

export const snowbros = {
  slug: 'snowbros', title: '雪人兄弟', category: '双人街机动作', cover: 'games/snowbros/cover.webp',
} as const;

export const gunsmoke = {
  slug: 'gunsmoke', title: '荒野大镖客', category: '西部双枪射击', cover: 'games/gunsmoke/cover.svg',
  cartridge: 'games/gunsmoke/gunsmoke.nes', cartridgeTitle: 'Gun.Smoke（美版）',
} as const;

export const ssriders = {
  slug: 'ssriders', title: '日落骑士', category: '双人西部闯关', cover: 'games/ssriders/cover.svg',
} as const;

export const twinspri = {
  slug: 'twinspri', title: 'Twinkle Star Sprites', category: '双人弹幕对战', cover: 'games/twinspri/cover.svg',
} as const;

export const nesGames = { contra, mario, tank, island, dd2, chipDale, bomberman2, gunsmoke } as const;
export type NesGame = typeof nesGames[keyof typeof nesGames];

export const dkc = {
  slug: 'dkc', title: '超级大金刚', category: '超任平台跳跃', cover: 'games/dkc/cover.webp',
} as const;

export const mslug = {
  slug: 'mslug', title: '合金弹头', category: '街机动作', cover: 'games/mslug/cover.webp',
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

export const angryBirds = {
  slug: 'angry-birds', title: '愤怒的小鸟', category: '弹弓闯关', cover: 'games/angry-birds/cover.webp',
} as const;

export const pvz = {
  slug: 'pvz', title: '植物大战僵尸', category: '经典塔防', cover: 'games/pvz/cover.webp',
} as const;

export const jinyong = {
  slug: 'jinyong', title: '金庸群侠传', category: '经典角色扮演', cover: 'games/jinyong/cover.webp',
} as const;

export const windDance = {
  slug: 'wind-dance', title: '轩辕剑外传：枫之舞', category: '经典角色扮演', cover: 'games/wind-dance/cover.webp',
} as const;

export const xuanYuan2 = {
  slug: 'xuan-yuan-2', title: '轩辕剑贰', category: '经典角色扮演', cover: 'games/xuan-yuan-2/cover.webp',
} as const;

export const chronoTrigger = {
  slug: 'chrono-trigger', title: '时空之轮', category: '经典角色扮演', cover: 'games/chrono-trigger/cover.webp',
} as const;

export const finalFantasy6 = {
  slug: 'final-fantasy-6', title: '最终幻想 VI', category: '经典角色扮演', cover: 'games/final-fantasy-6/cover.webp',
} as const;

export const mir2 = {
  slug: 'mir2', title: '热血传奇', category: '单机角色扮演', cover: 'games/mir2/cover.webp',
} as const;

export const snake = { slug: 'snake', title: '贪吃蛇', category: '复古掌机', cover: 'games/snake/cover.svg' } as const;
export const minesweeper = { slug: 'minesweeper', title: '扫雷', category: '经典益智', cover: 'games/minesweeper/cover.svg' } as const;
export const gomoku = { slug: 'gomoku', title: '五子棋', category: '人机与双人', cover: 'games/gomoku/cover.svg' } as const;

export const games = [
  { slug: 'tetris', title: '俄罗斯方块', category: '经典小游戏', cover: 'tetris-cover.svg' },
  chipDale,
  snowbros,
  bomberman2,
  kof97,
  contra,
  mario,
  dino,
  wofa,
  pal,
  snake,
  minesweeper,
  gomoku,
  tank,
  island,
  dkc,
  mslug,
  dd2,
  angryBirds,
  pvz,
  windDance,
  xuanYuan2,
  jinyong,
  chronoTrigger,
  finalFantasy6,
  mir2,
  ssriders,
  gunsmoke,
  twinspri,
] as const;
