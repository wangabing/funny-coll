import type { APIRoute } from 'astro';
import { readGunSmokeCartridge } from '../../../nes/gun-smoke-asset';

export const GET: APIRoute = () => {
  const data = readGunSmokeCartridge();
  if (!data) return new Response('Gun.Smoke cartridge unavailable', { status: 404 });
  const body = new ArrayBuffer(data.byteLength);
  new Uint8Array(body).set(data);
  return new Response(body, { headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-cache' } });
};
