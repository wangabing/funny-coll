import { unzipSync } from 'fflate';
import { romCrc } from '../game/rom-crc.ts';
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
  checksums?: Record<string, number>;
  missing: string;
};

// FBNeo lists sizes and CRC32s together. Require a self-contained set for a single ZIP launch.
function verifiedSet(entries: Record<string, [number, number]>) {
  const members: Record<string, number> = {};
  const checksums: Record<string, number> = {};
  for (const [name, [size, checksum]] of Object.entries(entries)) {
    members[name] = size;
    checksums[name] = checksum;
  }
  return { members, checksums };
}

export const arcadeArchives: Record<ArcadeGameId, { game: ArcadeArchive; bios?: ArcadeArchive; sharedBios?: ArcadeGameId }> = {
  ssriders: {
    game: {
      name: 'ssridersebd.zip', label: '游戏', maxMB: 8, missing: '双人 EBD 版的完整文件（含父集共用文件）',
      ...verifiedSet({
        '064ebd02.8e': [0x40000, 0x8deef9ac], '064ebd03.8g': [0x40000, 0x2370c107],
        '064eab04.10e': [0x20000, 0xef2315bd], '064eab05.10g': [0x20000, 0x51d6fbc4],
        '064e01.2f': [0x10000, 0x44b9bc52], '064e12.16k': [0x80000, 0xe2bdc619],
        '064e11.12k': [0x80000, 0x2d8ca8b0], '064e09.7l': [0x100000, 0x4160c372],
        '064e07.3l': [0x100000, 0x64dd673c], '064e06.1d': [0x100000, 0x59810df9],
      }),
    },
  },
  twinspri: {
    game: {
      name: 'twinspri.zip', label: '游戏', maxMB: 24, missing: 'Neo Geo MVS 原版所需的游戏文件',
      ...verifiedSet({
        '224-p1.p1': [0x200000, 0x7697e445], '224-s1.s1': [0x20000, 0xeeed5758],
        '224-c1.c1': [0x400000, 0xf7da64ab], '224-c2.c2': [0x400000, 0x4c09bbfb],
        '224-c3.c3': [0x100000, 0xc59e4129], '224-c4.c4': [0x100000, 0xb5532e53],
        '224-m1.m1': [0x20000, 0x364d6f96], '224-v1.v1': [0x400000, 0xff57f088],
        '224-v2.v2': [0x200000, 0x7ad26599],
      }),
    },
    bios: neoGeoArchive, sharedBios: 'mslug',
  },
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

export async function checkArcadeArchive(file: File, { name, maxMB, label, members, checksums, missing }: ArcadeArchive) {
  if (file.name !== name || file.size > maxMB * 1024 * 1024) {
    throw Error(`${label}文件须为 ${name}（${maxMB} MB 以内）。`);
  }

  const entries = new Map<string, number>();
  let files;
  try {
    files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter({ name: path, originalSize, compression }) {
        const key = path.toLowerCase();
        if (!Object.hasOwn(members, key)) return false;
        if (entries.has(key)) throw Error('Duplicate ROM member');
        entries.set(key, compression === 0 || compression === 8 ? originalSize : -1);
        // Only inflate known, size-bounded members of sets with a CRC manifest.
        return Boolean(checksums) && entries.get(key) === members[key];
      },
    });
  } catch {
    throw Error(`${name} 不是有效的 ZIP 压缩包。`);
  }

  if (!Object.entries(members).every(([member, size]) => entries.get(member) === size)) {
    throw Error(`${name} 缺少${missing}，或文件大小不符。`);
  }
  if (checksums) {
    for (const [path, bytes] of Object.entries(files)) {
      if (romCrc(bytes) !== checksums[path.toLowerCase()]) throw Error(`${path} 校验失败，请核对游戏版本。`);
    }
  }
}
