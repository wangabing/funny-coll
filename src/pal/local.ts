import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export function localPalZip() {
  if (!import.meta.env.DEV) return undefined;
  const path = resolve('.local-assets/pal/pal.zip');
  return existsSync(path) ? path : undefined;
}
