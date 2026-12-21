import { unzipSync } from 'fflate';
import type { ArcadeGameId } from './cabinet';

// Neo Geo MVS parent set (NGM-2320), from FBNeo's d_neogeo.cpp.
const program = {
  '232-p1.p1': 0x100000, '232-p2.sp2': 0x400000, '232-s1.s1': 0x20000,
  '232-c1.c1': 0x800000, '232-c2.c2': 0x800000, '232-c3.c3': 0x800000,
  '232-c4.c4': 0x800000, '232-c5.c5': 0x400000, '232-c6.c6': 0x400000,
  '232-m1.m1': 0x20000, '232-v1.v1': 0x400000, '232-v2.v2': 0x400000,
  '232-v3.v3': 0x400000,
};
const neoGeoBios = { 'sp-s3.sp1': 0x20000, 'sm1.sm1': 0x20000, 'sfix.sfix': 0x20000, '000-lo.lo': 0x20000 };
const neoGeoArchive = { name: 'neogeo.zip', label: 'BIOS', maxMB: 16, members: neoGeoBios, missing: '兼容的 Neo Geo MVS BIOS 文件' } as const;

const metalSlug = {
  '201-p1.p1': 0x200000, '201-s1.s1': 0x20000, '201-m1.m1': 0x20000,
  '201-c1.c1': 0x400000, '201-c2.c2': 0x400000, '201-c3.c3': 0x400000, '201-c4.c4': 0x400000,
  '201-v1.v1': 0x400000, '201-v2.v2': 0x400000,
};

// Capcom CPS-1 parent set (World 930201), from FBNeo's d_cps1.cpp.
const dinoProgram = {
  'cde_23a.8f': 0x80000, 'cde_22a.7f': 0x80000, 'cde_21a.6f': 0x80000,
  'cd-1m.3a': 0x80000, 'cd-3m.5a': 0x80000, 'cd-2m.4a': 0x80000, 'cd-4m.6a': 0x80000,
  'cd-5m.7a': 0x80000, 'cd-7m.9a': 0x80000, 'cd-6m.8a': 0x80000, 'cd-8m.10a': 0x80000,
  'cd_q.5k': 0x20000,
  'cd-q1.1k': 0x80000, 'cd-q2.2k': 0x80000, 'cd-q3.3k': 0x80000, 'cd-q4.4k': 0x80000,
};

// Capcom CPS-1 Asia 921005, including the graphics and sound shared with the parent set.
const wofaProgram = {
  'tk2a_23c.8f': 0x80000, 'tk2a_22c.7f': 0x80000,
  'tk2-1m.3a': 0x80000, 'tk2-3m.5a': 0x80000, 'tk2-2m.4a': 0x80000, 'tk2-4m.6a': 0x80000,
  'tk2-5m.7a': 0x80000, 'tk2-7m.9a': 0x80000, 'tk2-6m.8a': 0x80000, 'tk2-8m.10a': 0x80000,
  'tk2_qa.5k': 0x20000,
  'tk2-q1.1k': 0x80000, 'tk2-q2.2k': 0x80000, 'tk2-q3.3k': 0x80000, 'tk2-q4.4k': 0x80000,
};

export type ArcadeArchive = {
  name: `${string}.zip`;
  label: '游戏' | 'BIOS';
  maxMB: number;
  members: Record<string, number>;
  missing: string;
};

export const arcadeArchives: Record<ArcadeGameId, { game: ArcadeArchive; bios?: ArcadeArchive }> = {
  snowbros: {
    game: {
      name: 'snowbros.zip', label: '游戏', maxMB: 4,
      members: { 'sn6.bin': 0x20000, 'sn5.bin': 0x20000, 'sbros-1.41': 0x80000, 'sbros-4.29': 0x8000 },
      missing: '初代街机版所需文件',
    },
  },
  kof97: {
    game: { name: 'kof97.zip', label: '游戏', maxMB: 64, members: program, missing: '原版 MVS（NGM-2320）所需的游戏文件' },
    bios: neoGeoArchive,
  },
  dino: {
    game: { name: 'dino.zip', label: '游戏', maxMB: 16, members: dinoProgram, missing: '街机原版（World 930201）所需的游戏文件' },
  },
  wofa: {
    game: { name: 'wofa.zip', label: '游戏', maxMB: 16, members: wofaProgram, missing: '街机亚洲版（Asia 921005）所需的游戏文件' },
  },
  mslug: {
    game: { name: 'mslug.zip', label: '游戏', maxMB: 24, members: metalSlug, missing: '初代原版（NGM-2010）所需的游戏文件' },
    bios: neoGeoArchive,
  },
  dkc: {
    game: { name: 'dkc.zip', label: '游戏', maxMB: 8, members: { 'super donkey kong (japan).sfc': 0x400000 }, missing: '超级大金刚日版卡带' },
  },
  // Keep the original SFC member names so Snes9x finds existing cartridge saves.
  'chrono-trigger': {
    game: { name: 'chrono-trigger.zip', label: '游戏', maxMB: 8, members: { 'chrono trigger (japan).sfc': 0x400000 }, missing: '时空之轮卡带' },
  },
  'final-fantasy-6': {
    game: { name: 'final-fantasy-6.zip', label: '游戏', maxMB: 8, members: { 'final fantasy vi (japan).sfc': 0x380000 }, missing: '最终幻想 VI 中文剧情版卡带' },
  },
};

export async function checkArcadeArchive(file: File, { name, maxMB, label, members, missing }: ArcadeArchive) {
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

  if (!Object.entries(members).every(([member, size]) => entries.get(member) === size)) {
    throw Error(`${name} 缺少${missing}，或文件大小不符。`);
  }
}
