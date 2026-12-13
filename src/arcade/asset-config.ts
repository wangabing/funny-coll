import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cabinetCore, cabinetCoreName, arcadeEngine, arcadeGames, type ArcadeGameId } from './cabinet';
import { arcadeArchives } from './archives';

export const arcadeAssets = (id: ArcadeGameId) => `games/${id}/`;

export function arcadeVersions(id: ArcadeGameId, directory: string) {
  const { game, bios } = arcadeArchives[id];
  const files: [string, string][] = [game.name, ...(bios ? [bios.name] : [])].map(name => [name, resolve(directory, name)]);
  const core = cabinetCore(id);
  files.push([core, resolve('public', arcadeEngine, 'cores', core)]);
  return Object.fromEntries(files.filter(([, path]) => existsSync(path)).map(([name, path]) => [
    name, createHash('sha256').update(readFileSync(path)).digest('hex'),
  ]));
}

export function arcadeAssetDir(id: ArcadeGameId) {
  const prefix = id.toUpperCase();
  const publish = process.env[`${prefix}_PUBLISH_ASSET_DIR`];
  const released = resolve('release-assets', id);
  if (cabinetCoreName(id) === 'snes9x' || id === 'mslug') return publish ?? released;
  if (!import.meta.env.DEV) return publish;

  const configured = process.env[`${prefix}_LOCAL_ASSET_DIR`] ?? publish;
  if (configured) return configured;

  const local = resolve('.local-assets', id);
  const { game, bios } = arcadeArchives[id];
  return [local, released].find(directory =>
    existsSync(resolve(directory, game.name)) && (!bios || existsSync(resolve(directory, bios.name))),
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
