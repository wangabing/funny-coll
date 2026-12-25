// Run after the root build. Pass the dev server URL for local verification.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const base = new URL(process.argv[2] ?? 'https://fun.xiaozhan.info/');
const catalog = (await download('')).toString();

async function download(path) {
  const url = new URL(path, base);
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt >= 2) throw error;
      await delay(1000 * (attempt + 1));
    }
  }
}

for (const name of ['silk', 'song-maker', 'slow-roads']) {
  const directory = `replicas/${name}`;
  assert.ok(catalog.includes(`href="${base.pathname}${name}/"`), `目录缺少 ${name}`);
  const page = await download(name + '/');
  assert.ok(page.includes(`src="${base.pathname}${directory}/index.html"`), `入口错误 ${name}`);

  const files = (await readdir('public/' + directory, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile())
    .map(entry => entry.parentPath + '/' + entry.name);
  const tracked = execFileSync('git', ['ls-files', '-z', '--', 'public/' + directory], { encoding: 'utf8' });
  assert.deepEqual(files.sort(), tracked.split('\0').filter(Boolean).sort(), `Git 文件清单不一致 ${name}`);
  const total = files.length;
  assert.ok(total > 0);
  await Promise.all(Array.from({ length: 5 }, async () => {
    while (files.length) {
      const file = files.pop();
      const path = file.slice('public/'.length);
      const bytes = await readFile(file);
      assert.ok((await readFile('dist/' + path)).equals(bytes), `构建差异 ${path}`);
      assert.ok((await download(path)).equals(bytes), `服务响应差异 ${path}`);
    }
  }));
  console.log(name, total, '个文件一致');
}
