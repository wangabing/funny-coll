import { unzipSync } from 'fflate';

// Neo Geo MVS parent set (NGM-2320), from FBNeo's d_neogeo.cpp.
const program = {
  '232-p1.p1': 0x100000, '232-p2.sp2': 0x400000, '232-s1.s1': 0x20000,
  '232-c1.c1': 0x800000, '232-c2.c2': 0x800000, '232-c3.c3': 0x800000,
  '232-c4.c4': 0x800000, '232-c5.c5': 0x400000, '232-c6.c6': 0x400000,
  '232-m1.m1': 0x20000, '232-v1.v1': 0x400000, '232-v2.v2': 0x400000,
  '232-v3.v3': 0x400000,
};
const bios = { 'sp-s3.sp1': 0x20000, 'sm1.sm1': 0x20000, 'sfix.sfix': 0x20000, '000-lo.lo': 0x20000 };

export const arcadeArchives = { game: { name: 'kof97.zip', maxMB: 64 }, bios: { name: 'neogeo.zip', maxMB: 16 } } as const;
export type ArcadeArchive = keyof typeof arcadeArchives;

export async function checkArcadeArchive(file: File, kind: ArcadeArchive) {
  const { name, maxMB } = arcadeArchives[kind];
  const label = kind === 'game' ? '游戏' : 'BIOS';
  if (file.name !== name || file.size > maxMB * 1024 * 1024) {
    throw Error(`${label}文件须为 ${name}（${maxMB} MB 以内）。`);
  }

  const entries = new Map<string, number>();
  try {
    // Read the ZIP directory, without inflating any of the ROM data.
    unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter({ name, originalSize, compression }) {
        if (compression === 0 || compression === 8) entries.set(name.toLowerCase(), originalSize);
        return false;
      },
    });
  } catch {
    throw Error(`${name} 不是有效的 ZIP 压缩包。`);
  }

  const required = kind === 'game' ? program : bios;
  const complete = Object.entries(required).every(([member, size]) => entries.get(member) === size);
  if (kind === 'game' && !complete) throw Error('kof97.zip 缺少原版 MVS（NGM-2320）所需的游戏文件，或文件大小不符。');
  if (kind === 'bios' && !complete) throw Error('neogeo.zip 缺少兼容的 Neo Geo MVS BIOS 文件，或文件大小不符。');
}
