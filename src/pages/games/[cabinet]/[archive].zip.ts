import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { GetStaticPaths, APIRoute } from 'astro';
import { arcadeArchives, checkArcadeArchive, type ArcadeArchive } from '../../../arcade/archives';
import { arcadeAssetDir } from '../../../arcade/asset-config';
import type { ArcadeGameId } from '../../../arcade/cabinet';

export const getStaticPaths = (() => Object.entries(arcadeArchives).flatMap(([cabinet, { game, bios }]) => {
  const directory = arcadeAssetDir(cabinet as ArcadeGameId);
  if (!directory) return [];
  return (bios ? [game, bios] : [game]).map(spec => ({
    params: { cabinet, archive: spec.name.slice(0, -4) },
    props: { directory, spec },
  }));
})) satisfies GetStaticPaths;

export const GET: APIRoute<{ directory: string; spec: ArcadeArchive }> = async ({ props: { directory, spec } }) => {
  const bytes = await readFile(resolve(directory, spec.name)).catch(() => {
    throw new Error(`Arcade asset directory is missing ${spec.name}.`);
  });
  const file = new File([bytes], spec.name, { type: 'application/zip' });
  await checkArcadeArchive(file, spec);
  return new Response(file, { headers: { 'Content-Type': file.type } });
};
