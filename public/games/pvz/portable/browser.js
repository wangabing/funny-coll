const canvas = document.getElementById('canvas');
const keyboard = document.getElementById('pvz-soft-keyboard');
const properties = ['partner.xml', 'partner.xml.sig', 'partner.xml.sig2', 'partner_logo.jpg'];
const paths = ['main.pak', ...properties.map((file) => 'properties/' + file)];
const pakSize = 44925610;

var Module = {
  canvas,
  noInitialRun: true,
  onRuntimeInitialized: () => void startGame(),
  onAbort: (error) => showError(error),
};
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
canvas.addEventListener('pointerup', (event) => {
  if (event.pointerType !== 'touch' || !Module.wasmSoftKeyboardState?.active) return;
  const { left, top } = canvas.getBoundingClientRect();
  const x = event.clientX - left;
  const y = event.clientY - top;
  // Safari may require a direct tap on the name field to open its keyboard.
  if (x >= 185 && x <= 610 && y >= 292 && y <= 335) keyboard.focus({ preventScroll: true });
});
window.onGameExit = async () => {
  await saveProgress();
  gameFrameStatus('ended');
};

let mounted = false;
let pendingSave;
function syncFilesystem(fromStorage) {
  return new Promise((resolve, reject) => {
    Module.FS.syncfs(fromStorage, (error) => error ? reject(error) : resolve());
  });
}

function saveProgress() {
  if (!mounted) return Promise.resolve();
  pendingSave ??= syncFilesystem(false).catch((error) => {
    console.warn('Could not persist PvZ saves:', error);
    gameFrameStatus('save-error');
  }).finally(() => { pendingSave = undefined; });
  return pendingSave;
}

async function getResource(path) {
  const response = await fetch('../goty/' + path);
  if (!response.ok) throw new Error(path + ' HTTP ' + response.status);
  if (path !== 'main.pak' || !response.body) return new Uint8Array(await response.arrayBuffer());

  const bytes = new Uint8Array(pakSize);
  const reader = response.body.getReader();
  let offset = 0;
  let nextUpdate = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes.set(value, offset);
    offset += value.byteLength;
    if (performance.now() >= nextUpdate) {
      gameFrameStatus('loading', `下载原版资源 ${Math.floor(offset * 100 / pakSize)}%`);
      nextUpdate = performance.now() + 300;
    }
  }
  if (offset !== pakSize) throw new Error('Incomplete main.pak');
  return bytes;
}

gameFrameStatus('loading', '正在下载原版游戏资源…');
const resources = Promise.all(paths.map(getResource)).catch((error) => {
  showError(error);
  return null;
});

async function startGame() {
  try {
    const files = await resources;
    if (!files) return;
    Module.FS.mkdir('/properties');
    for (const [index, path] of paths.entries()) {
      Module.FS.writeFile('/' + path, files[index], { canOwn: true });
    }

    gameFrameStatus('loading', '正在读取存档…');
    try {
      Module.FS.mkdir('/saves');
      Module.FS.mount(Module.IDBFS, {}, '/saves');
      await syncFilesystem(true);
      mounted = true;
    } catch (error) {
      console.warn('Could not restore PvZ saves:', error);
    }

    Module.callMain([]);
    gameFrameStatus('ready');
    if (!mounted) gameFrameStatus('save-error');
    window.setInterval(saveProgress, 2000);
  } catch (error) {
    showError(error);
  }
}

function showError(error) {
  console.error(error);
  gameFrameStatus('error');
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) void saveProgress();
});
window.addEventListener('pagehide', saveProgress);
