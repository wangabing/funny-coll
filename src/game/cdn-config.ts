import { largeArchiveBytes, type CdnArchive } from './cdn-archive';

export function cdnArchive(path: string): CdnArchive | undefined {
  const archives = JSON.parse(process.env.GAME_CDN_ARCHIVES || '{}') as Record<string, CdnArchive>;
  if (!Object.hasOwn(archives, path)) return;
  const archive = archives[path];
  const url = new URL(archive.url);
  const loopback = url.protocol === 'http:' && url.hostname === '127.0.0.1';
  if ((url.protocol !== 'https:' && !loopback) || url.username || url.password ||
      !Number.isSafeInteger(archive.bytes) || archive.bytes <= largeArchiveBytes ||
      !/^[0-9a-f]{64}$/.test(archive.sha256)) {
    throw Error(`Invalid CDN archive for ${path}`);
  }
  return { url: url.href, bytes: archive.bytes, sha256: archive.sha256 };
}
