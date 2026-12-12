import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import { localPalZip } from '../../../pal/local';

export const getStaticPaths = (() => localPalZip() ? [{ params: { sample: 'preview' } }] : []) satisfies GetStaticPaths;

export const GET: APIRoute = async () => {
  const path = localPalZip();
  if (!path) return new Response(null, { status: 404 });
  const bytes = await readFile(path);
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'application/zip', 'Cache-Control': 'no-store' } });
};
