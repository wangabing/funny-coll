import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { arcadeGames, type ArcadeGameId } from './cabinet';

export const arcadeAssets = (id: ArcadeGameId) => `games/${id}/`;

export function arcadeAssetDir(id: ArcadeGameId) {
  const prefix = id.toUpperCase();
  const publish = process.env[`${prefix}_PUBLISH_ASSET_DIR`];
  if (!import.meta.env.DEV) return publish;

  const configured = process.env[`${prefix}_LOCAL_ASSET_DIR`] ?? publish;
  if (configured || id === 'kof97') return configured;

  const local = resolve('.local-assets', id);
  return existsSync(resolve(local, `${id}.zip`)) ? local : undefined;
}

export function arcadeClassicCover(id: ArcadeGameId) {
  const directory = arcadeAssetDir(id);
  const path = directory && resolve(directory, 'classic-cover.jpg');
  return path && existsSync(path) ? path : undefined;
}

export function gameCover(slug: string, fallback: string) {
  const id = slug as ArcadeGameId;
  if (Object.hasOwn(arcadeGames, id) && arcadeClassicCover(id)) {
    return arcadeAssets(id) + 'classic-cover.jpg';
  }
  return fallback;
}
