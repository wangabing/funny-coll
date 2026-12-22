import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cabinetCore, cabinetCoreName, arcadeEngine, arcadeGames, type ArcadeGameId } from './cabinet';
import { arcadeArchives } from './archives';
import { cdnArchive } from '../game/cdn-config';
import { arcadeArchiveBytes } from './asset-bytes';

export const arcadeAssets = (id: ArcadeGameId) => `games/${id}/`;

export function arcadeCdnArchive(id: ArcadeGameId) {
  const { game } = arcadeArchives[id];
  const archive = cdnArchive(arcadeAssets(id) + game.name);
  if (archive && archive.bytes > game.maxMB * 1024 * 1024) {
    throw Error(`CDN archive for ${id} exceeds its emulator limit`);
  }
  return archive;
}

export function arcadeVersions(id: ArcadeGameId, directory: string) {
  const { game, bios } = arcadeArchives[id];
  const names = arcadeCdnArchive(id) ? [] : [game.name];
  if (bios && !arcadeArchives[id].sharedBios) names.push(bios.name);
  const files: [string, string][] = names.map(name => [name, resolve(directory, name)]);
  const core = cabinetCore(id);
  files.push([core, resolve('public', arcadeEngine, 'cores', core)]);
  const versions = Object.fromEntries(files.filter(([, path]) => existsSync(path)).map(([name, path]) => [
    name, createHash('sha256').update(name === game.name ? arcadeArchiveBytes(id, directory) : readFileSync(path)).digest('hex'),
  ]));
  return versions;
}

export function arcadeAssetDir(id: ArcadeGameId) {
  const prefix = id.toUpperCase();
  const publish = process.env[`${prefix}_PUBLISH_ASSET_DIR`];
  const released = resolve('release-assets', id);
  if (id === 'ssriders' || id === 'twinspri') {
    const directories = [publish && resolve(publish), released, resolve('resources')].filter((path): path is string => Boolean(path));
    return directories.find(directory => existsSync(resolve(directory, arcadeArchives[id].game.name)));
  }
  if (arcadeCdnArchive(id) && !import.meta.env.DEV) return publish ?? released;
  if (cabinetCoreName(id) === 'snes9x' || id === 'mslug' || id === 'snowbros') return publish ?? released;
  if (!import.meta.env.DEV) return publish;

  const configured = process.env[`${prefix}_LOCAL_ASSET_DIR`] ?? publish;
  if (configured) return configured;

  const local = resolve('.local-assets', id);
  const { game, bios } = arcadeArchives[id];
  return [local, released].find(directory =>
    (arcadeCdnArchive(id) || existsSync(resolve(directory, game.name))) && (!bios || existsSync(resolve(directory, bios.name))),
  );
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
