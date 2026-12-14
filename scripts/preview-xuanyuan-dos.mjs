import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const [windBundle, swd2Bundle] = process.argv.slice(2);
if (!windBundle || !swd2Bundle) {
  console.error('用法：node scripts/preview-xuanyuan-dos.mjs <枫之舞 ZIP> <轩辕剑贰 ZIP>');
  process.exit(1);
}

const games = {
  '/wind/': { title: '枫之舞', bundle: windBundle },
  '/swd2/': { title: '轩辕剑贰', bundle: swd2Bundle },
};
for (const { bundle } of Object.values(games)) {
  if (!(await stat(bundle)).isFile()) throw Error('请选择 js-dos ZIP 文件。');
}

const engineDirectory = new URL('../public/dos/8.5.4/', import.meta.url);
const engineComponent = await readFile(new URL('../src/dos/engine.ts', import.meta.url), 'utf8');
const browserEngine = ts.transpileModule(engineComponent, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
}).outputText;
const keys = { 上: 265, 下: 264, 左: 263, 右: 262, 确认: 257, 交谈: 32, 取消: 341, 离开: 256 };
const keyboard = { ArrowUp: 265, ArrowDown: 264, ArrowLeft: 263, ArrowRight: 262, Enter: 257, Space: 32, ControlLeft: 341, Escape: 256 };
const runtimeFiles = {
  'emulators.js': 'text/javascript',
  'wdosbox.js': 'text/javascript',
  'wdosbox.wasm': 'application/wasm',
  'wlibzip.js': 'text/javascript',
  'wlibzip.wasm': 'application/wasm',
};

function preview(title) {
  return `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  body { color-scheme: dark; font: 16px system-ui; max-width: 640px; margin: 16px auto; padding: 0 12px; }
  canvas { width: 100%; aspect-ratio: 8 / 5; background: black; image-rendering: pixelated; }
  fieldset { display: flex; flex-wrap: wrap; gap: 6px; border: 0; padding: 0; margin-top: 10px; }
  button { min-width: 60px; min-height: 44px; touch-action: none; }
</style>
<h1>${title}</h1>
<canvas width="320" height="200" aria-label="游戏画面" tabindex="0"></canvas>
<button id="start" type="button">开始游戏</button>
<p role="status"></p>
<fieldset aria-label="游戏按键" disabled>
  ${Object.keys(keys).map(label => `<button type="button">${label}</button>`).join('')}
</fieldset>
<script type="module">
  import { loadDosRuntime, drawDosFrames, playDosAudio } from '/engine.js';
  const canvas = document.querySelector('canvas');
  const start = document.querySelector('#start');
  const status = document.querySelector('[role=status]');
  const controls = document.querySelector('fieldset');
  const keys = ${JSON.stringify(keys)};
  const keyboard = ${JSON.stringify(keyboard)};
  let session;
  let audio;

  start.onclick = async () => {
    start.disabled = true;
    status.textContent = '正在启动…';
    try {
      audio = new AudioContext();
      void audio.resume().catch(() => {});
      const gain = audio.createGain();
      gain.gain.value = 0.6;
      gain.connect(audio.destination);
      const runtime = await loadDosRuntime('/dos/');
      const response = await fetch('./game.zip');
      if (!response.ok) throw Error('无法读取原作包。');
      session = await runtime.dosboxWorker([new Uint8Array(await response.arrayBuffer())], {});
      drawDosFrames(session, canvas);
      playDosAudio(session, audio, gain);
      controls.disabled = false;
      canvas.focus({ preventScroll: true });
      status.textContent = '运行中';
    } catch (error) {
      await audio?.close();
      start.disabled = false;
      status.textContent = error.message;
    }
  };

  canvas.addEventListener('keydown', event => input(event, true));
  canvas.addEventListener('keyup', event => input(event, false));
  canvas.addEventListener('blur', () => {
    for (const code of Object.values(keyboard)) session?.sendKeyEvent(code, false);
  });
  function input(event, down) {
    const key = keyboard[event.code];
    if (!key || (event.ctrlKey && event.code !== 'ControlLeft') || event.metaKey || event.altKey) return;
    event.preventDefault();
    session?.sendKeyEvent(key, down);
  }

  for (const button of controls.querySelectorAll('button')) {
    const key = keys[button.textContent];
    button.onclick = () => {
      const active = session;
      active?.sendKeyEvent(key, true);
      setTimeout(() => active?.sendKeyEvent(key, false), 130);
    };
  }
</script>
</html>`;
}

async function serveFile(response, path, type) {
  response.setHeader('Content-Type', type);
  response.setHeader('Content-Length', (await stat(path)).size);
  await pipeline(createReadStream(path), response);
}

const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  try {
    if (Object.hasOwn(games, path)) {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      return response.end(preview(games[path].title));
    }
    if (path === '/engine.js') {
      response.setHeader('Content-Type', 'text/javascript');
      return response.end(browserEngine);
    }
    if (path.endsWith('/game.zip')) {
      const game = games[path.slice(0, -'game.zip'.length)];
      if (game) return await serveFile(response, game.bundle, 'application/zip');
    }
    const asset = path.slice('/dos/'.length);
    if (path.startsWith('/dos/') && Object.hasOwn(runtimeFiles, asset)) {
      const file = fileURLToPath(new URL(asset, engineDirectory));
      return await serveFile(response, file, runtimeFiles[asset]);
    }
    response.writeHead(404).end();
  } catch (error) {
    if (!response.headersSent && !response.destroyed) response.writeHead(500).end('本机资源读取失败');
    else if (!response.destroyed) response.destroy(error);
  }
});

server.listen(0, '127.0.0.1', () => {
  for (const [path, { title }] of Object.entries(games)) {
    console.log(`${title} http://127.0.0.1:${server.address().port}${path}`);
  }
});
