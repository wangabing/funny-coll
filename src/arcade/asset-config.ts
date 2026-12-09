import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { kof97 } from '../data/games';

export const kof97AssetDir = import.meta.env.DEV
  ? process.env.KOF97_LOCAL_ASSET_DIR ?? process.env.KOF97_PUBLISH_ASSET_DIR
  : process.env.KOF97_PUBLISH_ASSET_DIR;

export const kof97Assets = 'games/kof97/';

const coverPath = kof97AssetDir && resolve(kof97AssetDir, 'classic-cover.jpg');
export const kof97ClassicCover = coverPath && existsSync(coverPath) ? coverPath : undefined;
export const kof97Cover = kof97ClassicCover ? kof97Assets + 'classic-cover.jpg' : kof97.cover;
