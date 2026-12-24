export const zoomquilt = {
  slug: 'zoomquilt',
  title: '无尽画室',
  original: 'Zoomquilt',
  category: '沉浸空间',
  cover: 'experiments/zoomquilt/cover.svg',
  description: '沿着一幅画继续往里走，每一层都有一件小事。',
} as const;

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

export const experiments = [zoomquilt, silk, earth, songMaker] as const;
