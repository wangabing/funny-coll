export const largeArchiveBytes = 50_000_000;

export interface CdnArchive {
  url: string;
  bytes: number;
  sha256: string;
}

export async function verifyArchive(data: ArrayBuffer, archive: CdnArchive) {
  if (data.byteLength !== archive.bytes) throw Error('资源大小与当前版本不符。');
  const hash = await crypto.subtle.digest('SHA-256', data);
  const checksum = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  if (checksum !== archive.sha256) throw Error('资源校验失败，请下载当前版本。');
  return new Uint8Array(data);
}

export async function downloadCdnArchive(archive: CdnArchive, notice: HTMLElement, cancel?: AbortSignal) {
  const cache = await globalThis.caches?.open('funny-coll-cdn-archives').catch(() => undefined);
  const saved = await cache?.match(archive.url).catch(() => undefined);
  if (saved?.headers.get('x-game-sha256') === archive.sha256) {
    notice.textContent = '正在读取已缓存的资源…';
    const data = await saved.arrayBuffer().catch(() => undefined);
    if (data) {
      const verified = await verifyArchive(data, archive).catch(() => undefined);
      if (verified) return verified;
    }
    await cache?.delete(archive.url).catch(() => {});
  }
  const controller = new AbortController();
  const signal = cancel ? AbortSignal.any([controller.signal, cancel]) : controller.signal;
  let timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(archive.url, { signal, credentials: 'omit' });
    if (!response.ok || !response.body) throw Error('资源下载失败，请重试或选择本地资源。');
    const reader = response.body.getReader();
    const bytes = new Uint8Array(archive.bytes);
    let received = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        if (received + value.length > bytes.length) throw Error('资源大小与当前版本不符。');
        bytes.set(value, received);
        received += value.length;
        clearTimeout(timer);
        timer = setTimeout(() => controller.abort(), 30000);
        const progress = `正在下载原作… ${Math.floor(100 * received / bytes.length)}%`;
        if (notice.textContent !== progress) notice.textContent = progress;
      }
    } finally {
      reader.releaseLock();
    }
    if (received !== bytes.length) throw Error('资源下载不完整，请重试。');
    notice.textContent = '正在校验资源…';
    const verified = await verifyArchive(bytes.buffer, archive);
    await cache?.put(archive.url, new Response(bytes, {
      headers: { 'content-type': 'application/zip', 'x-game-sha256': archive.sha256 },
    })).catch(() => {});
    return verified;
  } catch (error) {
    if (error instanceof TypeError || error instanceof DOMException) {
      throw Error('资源下载中断，请重试或选择本地资源。');
    }
    throw error;
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}
