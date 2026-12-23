import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { gunsmoke } from '../../../data/games';
import { readGunSmokeCartridge } from '../../../nes/gun-smoke-asset';

export const getStaticPaths: GetStaticPaths = () => {
  if (existsSync(resolve('public', gunsmoke.cartridge))) return [];
  return [{ params: { file: 'gunsmoke' } }];
};

export const GET: APIRoute = () => {
  const data = readGunSmokeCartridge();
  if (!data) return new Response('Gun.Smoke cartridge unavailable', { status: 404 });
  const body = new ArrayBuffer(data.byteLength);
  new Uint8Array(body).set(data);
  return new Response(body, { headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-cache' } });
};
