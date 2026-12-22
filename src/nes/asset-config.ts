import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { validateRom } from './cartridge';
import { validateGunSmoke } from './gunsmoke';
import { gunsmoke } from '../data/games';

export function gunSmokeCartridge() {
  const filename = resolve('public', gunsmoke.cartridge);
  if (!existsSync(filename)) return;
  validateGunSmoke(readFileSync(filename));
  return gunsmoke.cartridge;
}

// Only the explicit public cartridge can enable automatic startup.
export function bundledCartridge(cartridge: string) {
  const filename = resolve('public', cartridge);
  try {
    validateRom(readFileSync(filename));
  } catch (cause) {
    throw new Error(`Invalid cartridge: ${cartridge}`, { cause });
  }
  return cartridge;
}
