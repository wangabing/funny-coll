import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import { localPalCover } from '../../../pal/local';

export const getStaticPaths = (() => localPalCover() ? [{ params: { cover: 'classic-cover' } }] : []) satisfies GetStaticPaths;

export const GET: APIRoute = async () => {
  const path = localPalCover();
  if (!path) return new Response(null, { status: 404 });
  const bytes = await readFile(path);
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'no-store' } });
};
