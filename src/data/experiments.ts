export const silk = {
  slug: 'silk',
  title: '星尘画布',
  original: 'Silk',
  category: '生成艺术',
  cover: 'experiments/silk/cover.svg',
  description: '拖动指尖，画一张只在此刻出现的星图。',
} as const;

export const earth = {
  slug: 'earth',
  title: '风的地球',
  original: 'Earth',
  category: '数据漫游',
  cover: 'experiments/earth/cover.svg',
  description: '把风的方向变成一张会呼吸的蓝色地图。',
} as const;

export const songMaker = {
  slug: 'song-maker',
  title: '声音格子',
  original: 'Song Maker',
  category: '音乐创作',
  cover: 'experiments/song-maker/cover.svg',
  description: '点亮几格，把今天编成一段短歌。',
} as const;

export const slowRoads = {
  slug: 'slow-roads',
  title: '慢慢开',
  original: 'Slow Roads',
  category: '3D 休闲驾驶',
  cover: 'experiments/slow-roads/cover.svg',
  description: '驶向无尽地平线，把一段路开成放松的风景。',
} as const;

export const experiments = [silk, earth, songMaker, slowRoads] as const;
