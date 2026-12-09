import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { GetStaticPaths, APIRoute } from 'astro';
import { checkArcadeArchive } from '../../../arcade/archives';
import { kof97AssetDir } from '../../../arcade/asset-config';

export const getStaticPaths = (() => kof97AssetDir ? [
  { params: { archive: 'kof97' }, props: { kind: 'game' } },
  { params: { archive: 'neogeo' }, props: { kind: 'bios' } },
] : []) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, props }) => {
  const name = `${params.archive}.zip`;
  const bytes = await readFile(resolve(kof97AssetDir!, name)).catch(() => {
    throw new Error(`KOF97 asset directory is missing ${name}.`);
  });
  const file = new File([bytes], name, { type: 'application/zip' });
  await checkArcadeArchive(file, props.kind);
  return new Response(file, { headers: { 'Content-Type': file.type } });
};
