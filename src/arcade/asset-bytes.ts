import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { unzipSync, zipSync } from 'fflate';
import type { ArcadeGameId } from './cabinet';
import { arcadeArchives } from './archives';

function entries(path: string) {
  return Object.fromEntries(Object.entries(unzipSync(readFileSync(path))).map(([name, bytes]) => [name.toLowerCase(), bytes]));
}

/**
 * Return the archive that the browser should validate and boot.
 *
 * The Sunset Riders EBD download is a clone set. FBNeo expects its eight
 * parent ROMs alongside the two EBD program ROMs, so combine those members
 * when a sibling `ssriders.zip` parent set is available.
 */
export function arcadeArchiveBytes(id: ArcadeGameId, directory: string) {
  const spec = arcadeArchives[id].game;
  const primaryPath = resolve(directory, spec.name);
  const primary = new Uint8Array(readFileSync(primaryPath));
  if (id !== 'ssriders') return primary;

  const primaryEntries = entries(primaryPath);
  const expected = Object.keys(spec.members);
  if (expected.every(name => primaryEntries[name] && primaryEntries[name].byteLength === spec.members[name])) {
    return primary;
  }

  const parentCandidates = [
    resolve(directory, 'ssriders.zip'),
    resolve('resources', 'ssriders.zip'),
    resolve('release-assets', 'ssriders', 'ssriders.zip'),
  ];
  const parentPath = parentCandidates.find(path => existsSync(path));
  if (!parentPath) return primary;
  const parentEntries = entries(parentPath);
  const merged: Record<string, Uint8Array> = {};
  for (const name of expected) {
    const bytes = primaryEntries[name] ?? parentEntries[name];
    if (bytes) merged[name] = bytes;
  }
  if (Object.keys(merged).length !== expected.length) return primary;
  // Keep the generated archive byte-stable so the browser cache version and
  // the static endpoint refer to the same package.
  return zipSync(merged, { level: 6, mtime: new Date(1980, 0, 1) });
}
