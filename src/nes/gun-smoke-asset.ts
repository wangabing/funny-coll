import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { unzipSync } from 'fflate';
import { gunsmoke } from '../data/games';
import { validateGunSmoke } from './gunsmoke';

const publicCartridge = resolve('public', gunsmoke.cartridge);

function resourceArchives() {
  const root = resolve('resources');
  if (!existsSync(root)) return [];
  return readdirSync(root).filter(name => /gun[ ._-]*smoke/i.test(name) && name.toLowerCase().endsWith('.zip'))
    .map(name => resolve(root, name));
}

/** Read the configured Gun.Smoke cartridge from the published NES file or a resources ZIP. */
export function readGunSmokeCartridge() {
  let data: Uint8Array | undefined;
  if (existsSync(publicCartridge)) data = new Uint8Array(readFileSync(publicCartridge));
  else {
    const archive = resourceArchives()[0];
    if (!archive) return;
    const files = unzipSync(readFileSync(archive));
    const entry = Object.entries(files).find(([name]) => name.toLowerCase().endsWith('.nes'));
    if (!entry) throw new Error('Gun.Smoke 资源 ZIP 中没有 .nes 卡带。');
    data = new Uint8Array(entry[1]);
  }
  validateGunSmoke(data);
  return data;
}
