import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { GetStaticPaths, APIRoute } from 'astro';
import { arcadeArchives, checkArcadeArchive, type ArcadeArchive } from '../../../arcade/archives';
import { arcadeAssetDir, arcadeCdnArchive } from '../../../arcade/asset-config';
import { arcadeArchiveBytes } from '../../../arcade/asset-bytes';
import type { ArcadeGameId } from '../../../arcade/cabinet';

export const getStaticPaths = (() => Object.entries(arcadeArchives).flatMap(([cabinet, { game, bios, sharedBios }]) => {
  const directory = arcadeAssetDir(cabinet as ArcadeGameId);
  if (!directory) return [];
  const archives = arcadeCdnArchive(cabinet as ArcadeGameId) ? [] : [game];
  if (bios && !sharedBios) archives.push(bios);
  return archives.map(spec => ({
    params: { cabinet, archive: spec.name.slice(0, -4) },
    props: { directory, spec },
  }));
})) satisfies GetStaticPaths;

export const GET: APIRoute<{ directory: string; spec: ArcadeArchive }> = async ({ props: { directory, spec } }) => {
  const cabinet = Object.entries(arcadeArchives).find(([, archives]) => archives.game === spec)?.[0] as ArcadeGameId | undefined;
  const bytes = cabinet ? arcadeArchiveBytes(cabinet, directory) : await readFile(resolve(directory, spec.name)).catch(() => {
    throw new Error(`Arcade asset directory is missing ${spec.name}.`);
  });
  const body = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(body).set(bytes);
  const file = new File([body], spec.name, { type: 'application/zip' });
  await checkArcadeArchive(file, spec);
  return new Response(file, { headers: { 'Content-Type': file.type } });
};
