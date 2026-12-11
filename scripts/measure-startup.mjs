import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, expect } from '@playwright/test';

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4420/');
const sampleCount = Number(process.argv[3] ?? 3);
const firstSample = Number(process.argv.find(arg => arg.startsWith('--from-sample='))?.split('=', 2)[1] ?? 1);
const measureFirstPlay = process.argv.includes('--first-play');
const measureWarmFirstPlayOnly = process.argv.includes('--warm-first-play-only');
const screenshotDir = process.argv.find(arg => arg.startsWith('--first-play-screens='))?.split('=', 2)[1];
const selectedGames = process.argv.find(arg => arg.startsWith('--games='))?.split('=', 2)[1].split(',');
const games = ['tetris', 'contra', 'dino', 'wofa', 'kof97'].filter(game => !selectedGames || selectedGames.includes(game));
if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
const browser = await chromium.launch({ headless: !measureFirstPlay });

async function playFirstRound(page, game) {
  const button = name => page.getByRole('button', { name, exact: true });
  if (game === 'tetris') {
    const start = page.getByRole('button', { name: /^(开始|继续)$/ }).first();
    await start.tap();
    await expect(page.getByRole('status')).toHaveText('对局中');
    return page.getByRole('img', { name: '棋盘' });
  }
  if (game === 'contra') {
    const screen = page.getByRole('img', { name: '红白机游戏画面' });
    await expect.poll(() => screen.evaluate(node => {
      const pixels = node.getContext('2d').getImageData(0, 0, node.width, node.height).data;
      const colors = new Set();
      for (let i = 0; i < pixels.length; i += 4) colors.add(pixels[i] << 16 | pixels[i + 1] << 8 | pixels[i + 2]);
      return colors.size;
    }), { timeout: 10000 }).toBe(13);
    await button('START').tap();
    await expect.poll(() => screen.evaluate(node => {
      const pixels = node.getContext('2d').getImageData(0, 0, node.width, node.height).data;
      let foliage = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
        if (g >= 96 && g > r + 20 && g > b + 12) foliage++;
      }
      return foliage;
    }), { timeout: 15000 }).toBeGreaterThan(1500);
    return screen;
  }
  const counts = {
    dino: { boot: 160, coin: 26, select: 38, stage: 835 },
    wofa: { boot: 520, coin: 60, select: 720, stage: 835 },
    kof97: { boot: 1450, coin: 60, select: 180, stage: 910 },
  }[game];
  const canvas = page.frameLocator('iframe').locator('canvas.ejs_canvas');
  const frame = () => canvas.evaluate(() => window.EJS_emulator.gameManager.getFrameNum());
  const advance = async count => {
    const start = await frame();
    await expect.poll(frame, { timeout: 55000, intervals: [125, 250] }).toBeGreaterThanOrEqual(start + count);
  };
  await advance(counts.boot);
  await button('投币').tap();
  await advance(counts.coin);
  await button('开始游戏').tap();
  await advance(counts.select);
  if (game === 'kof97') {
    for (let member = 0; member < 9; member++) {
      await button('按键 A').tap();
      await advance(115);
    }
  } else await button('攻击').tap();
  await advance(counts.stage);
  if (game === 'kof97') {
    await expect.poll(async () => {
      const image = (await canvas.screenshot()).toString('base64');
      return page.evaluate(async encoded => {
        const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
        const frame = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
        const reader = document.createElement('canvas');
        reader.width = frame.width;
        reader.height = frame.height;
        const context = reader.getContext('2d');
        context.drawImage(frame, 0, 0);
        frame.close();
        return [[0.14, 0.43], [0.57, 0.86]].every(([left, right]) => {
          const pixels = context.getImageData(
            Math.floor(reader.width * left), Math.floor(reader.height * 0.07),
            Math.floor(reader.width * (right - left)), Math.floor(reader.height * 0.06),
          ).data;
          let colored = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            const [red, green, blue] = [pixels[i], pixels[i + 1], pixels[i + 2]];
            if (red >= 185 && green >= 65 && green <= 210 && blue < 130 && red > green + 22 && green > blue + 20) colored++;
          }
          return colored * 4 / pixels.length > 0.15;
        });
      }, image);
    }, { timeout: 18000, intervals: [250, 500] }).toBe(true);
  }
  return canvas;
}

try {
  console.log(JSON.stringify({ browser: browser.version(), base, sampleCount, viewport: [390, 844], mbps: 8, latencyMs: 120 }));
  for (const game of games) {
    for (let sample = firstSample; sample <= sampleCount; sample++) {
      const context = await browser.newContext({ locale: 'zh-CN', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      try {
        const page = await context.newPage();
        const network = await context.newCDPSession(page);
        await network.send('Network.enable');
        await network.send('Network.emulateNetworkConditions', {
          offline: false, latency: 120, downloadThroughput: 1_000_000, uploadThroughput: 1_000_000,
        });
        const requests = new Map();
        network.on('Network.requestWillBeSent', ({ requestId, request, timestamp }) => {
          if (new URL(request.url).origin === base.origin) requests.set(requestId, { url: request.url, start: timestamp });
        });
        network.on('Network.loadingFinished', ({ requestId, encodedDataLength, timestamp }) => {
          const request = requests.get(requestId);
          if (request) Object.assign(request, { bytes: encodedDataLength, end: timestamp });
        });
        let finishFirstPlay;
        if (measureFirstPlay) {
          await page.exposeFunction('benchmarkMarkFirstPlay', confirmed => finishFirstPlay?.(confirmed ? performance.now() : undefined));
          await page.addInitScript(() => {
            window.addEventListener('keydown', event => {
              if (event.code !== 'F8' && event.code !== 'F9') return;
              event.preventDefault();
              event.stopImmediatePropagation();
              void window.benchmarkMarkFirstPlay(event.code === 'F8');
            }, true);
          });
        }
        await page.addInitScript(() => {
          window.benchmarkStatuses = {};
          const observer = new MutationObserver(() => {
            const status = document.querySelector('[role="status"]')?.textContent?.trim().split(' · ')[0];
            if (status && !(status in window.benchmarkStatuses)) window.benchmarkStatuses[status] = performance.now();
          });
          observer.observe(document, { subtree: true, childList: true, characterData: true });
        });
        const visits = process.argv.includes('--cold-only') ? ['cold'] : ['cold', 'repeat'];
        for (const visit of visits) {
          requests.clear();
          await page.goto(base.href, { waitUntil: 'load' });
          const homeBytes = [...requests.values()].reduce((total, request) => total + (request.bytes ?? 0), 0);
          requests.clear();
          const link = page.locator(`a[href="${new URL(`${game}/`, base).pathname}"]`);
          const firstPlay = measureFirstPlay ? new Promise(resolve => { finishFirstPlay = resolve; }) : undefined;
          if (firstPlay) console.error(`${game} ${sample} ${visit}。可操控首局出现时按 F8，无法完成时按 F9。`);
          const start = performance.now();
          await link.tap({ timeout: 10000 });
          const readyStatuses = game === 'tetris' ? ['待机', '已暂停'] : ['运行中'];
          const ready = await page.waitForFunction(
            texts => texts.find(text => window.benchmarkStatuses[text] !== undefined),
            readyStatuses,
            { timeout: 120000 },
          ).catch(async error => {
            console.error(game, sample, visit, await page.getByRole('status').textContent().catch(() => 'no status'));
            throw error;
          });
          const status = await ready.jsonValue();
          const readyMs = Math.round(performance.now() - start);
          const phases = await page.evaluate(() => window.benchmarkStatuses);
          const resources = [...requests.values()];
          const zip = resources.filter(request => new URL(request.url).pathname.endsWith('.zip') && request.end !== undefined);
          const archiveDownloadMs = zip.length ? Math.round((Math.max(...zip.map(request => request.end)) - Math.min(...zip.map(request => request.start))) * 1000) : undefined;
          const kernelAt = phases['加载街机内核中'] ?? phases['初始化街机中'];
          const downloadAt = phases['下载游戏中'];
          let firstPlayAt = await firstPlay;
          if (screenshotDir && (!measureWarmFirstPlayOnly || visit === 'repeat')) {
            const screen = await playFirstRound(page, game);
            firstPlayAt = performance.now();
            await screen.screenshot({ path: join(screenshotDir, `${game}-${sample}-${visit}.png`) });
          }
          console.log(JSON.stringify({
            game, sample, visit, homeBytes, readyMs, firstPlayMs: firstPlayAt === undefined ? undefined : Math.round(firstPlayAt - start),
            archiveDownloadMs,
            downloadAndValidationMs: downloadAt === undefined || kernelAt === undefined ? undefined : Math.round(kernelAt - downloadAt),
            kernelAndStartupMs: kernelAt === undefined ? undefined : Math.round(phases[status] - kernelAt),
            gameBytes: resources.reduce((total, request) => total + (request.bytes ?? 0), 0),
          }));
        }
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
