import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import { kof97ClassicCover } from '../../../arcade/asset-config';

export const getStaticPaths = (() => kof97ClassicCover ? [{ params: { cover: 'classic-cover' } }] : []) satisfies GetStaticPaths;

export const GET: APIRoute = async () => {
  if (!kof97ClassicCover) return new Response(null, { status: 404 });
  return new Response(await readFile(kof97ClassicCover), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-cache' },
  });
};
