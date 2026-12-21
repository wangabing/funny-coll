import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { validateRom } from './cartridge';

// Only the explicit public cartridge can enable automatic startup.
export function bundledCartridge(slug: string) {
  const cartridge = `games/${slug}/${slug}.nes`;
  const filename = resolve('public', cartridge);
  if (!existsSync(filename)) return;
  try {
    validateRom(readFileSync(filename));
  } catch (cause) {
    throw new Error(`Invalid cartridge: ${cartridge}`, { cause });
  }
  return cartridge;
}
