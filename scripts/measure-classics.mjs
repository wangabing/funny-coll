import { chromium, expect } from '@playwright/test';

const base = new URL(process.argv[2] ?? 'https://fun.xiaozhan.info/');
const games = process.argv.slice(3);
const browser = await chromium.launch();
const viewport = { width: 390, height: 844 };
const actionButtons = { tank: 'B', island: 'A', dd2: 'A', dkc: '按键 B', mslug: '射击' };

async function measure(game) {
  const page = await browser.newPage({ viewport, hasTouch: true, isMobile: true });
  try {
    const from = Date.now();
    await page.route('https://cloud.umami.is/**', route => route.abort());
    await page.addInitScript(() => {
      let frames = 0;
      let analyser;
      const put = CanvasRenderingContext2D.prototype.putImageData;
      CanvasRenderingContext2D.prototype.putImageData = function (image, ...args) {
        if (image.width === 256 && image.height === 240) frames++;
        return put.call(this, image, ...args);
      };
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (destination, ...args) {
        if (destination instanceof AudioDestinationNode) {
          if (!analyser) {
            analyser = this.context.createAnalyser();
            connect.call(analyser, destination);
          }
          return connect.call(this, analyser, ...args);
        }
        return connect.call(this, destination, ...args);
      };
      window.sampleGame = () => {
        const samples = new Float32Array(analyser?.fftSize ?? 0);
        analyser?.getFloatTimeDomainData(samples);
        return {
          frames: window.EJS_emulator?.gameManager?.getFrameNum() ?? frames,
          audio: samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0),
          audioState: analyser?.context.state,
        };
      };
    });

    await page.goto(new URL(game + '/', base).href);
    await expect(page.getByRole('status')).toHaveText('运行中', { timeout: 45000 });
    const readyMs = Date.now() - from;
    const nes = game === 'tank' || game === 'island' || game === 'dd2';
    const canvas = nes ? page.locator('canvas') : page.frameLocator('iframe').locator('canvas.ejs_canvas');
    const sample = () => canvas.evaluate(() => window.sampleGame());
    const advance = async frames => {
      const start = (await sample()).frames;
      await expect.poll(async () => (await sample()).frames, { timeout: 60000, intervals: [150] }).toBeGreaterThanOrEqual(start + frames);
    };
    const tap = name => page.getByRole('button', { name, exact: true }).tap();
    await tap('声音');
    if (nes) {
      await advance(360);
      await tap('START');
      if (game === 'tank') {
        await advance(120);
        await tap('START');
      }
      if (game === 'dd2') {
        await advance(30);
        await tap('START');
        await advance(150);
        await tap('START');
      }
      await advance(265);
    } else if (game === 'dkc') {
      await advance(2200);
      await tap('开始游戏');
      await advance(240);
      for (let press = 0; press < 7; press++) {
        await tap('按键 B');
        await advance(145);
      }
    } else {
      await advance(1170);
      await tap('投币');
      await advance(35);
      await tap('开始游戏');
      await advance(150);
      await tap('射击');
      await advance(300);
    }
    const first = await sample();
    const begin = performance.now();
    let peak = first.audio;
    await page.keyboard.down('ArrowRight');
    let last;
    for (let poll = 0; poll < 70; poll++) {
      if (poll % 12 === 0) await tap(actionButtons[game]);
      await page.waitForTimeout(100);
      last = await sample();
      peak = Math.max(peak, last.audio);
    }
    await page.keyboard.up('ArrowRight');
    const elapsed = (performance.now() - begin) / 1000;
    const fps = (last.frames - first.frames) / elapsed;
    const output = { game, readyMs, viewport, seconds: Number(elapsed.toFixed(2)), fps: Number(fps.toFixed(2)), peak, audio: last.audioState };
    console.log(JSON.stringify(output));
    expect(fps).toBeGreaterThan(55);
    expect(fps).toBeLessThan(63);
    expect(peak).toBeGreaterThan(.008);
  } finally {
    await page.close();
  }
}

try {
  for (const game of games.length ? games : ['tank', 'island', 'dkc', 'mslug']) await measure(game);
} finally {
  await browser.close();
}
