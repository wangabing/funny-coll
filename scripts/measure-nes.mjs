import { chromium, expect } from '@playwright/test';

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4337/');
const duration = 8000;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  await page.route('https://cloud.umami.is/**', route => route.abort());
  await page.addInitScript(() => {
    const data = window.nesMeasurement = { frames: [], audio: [], marked: false };
    const paint = CanvasRenderingContext2D.prototype.putImageData;
    CanvasRenderingContext2D.prototype.putImageData = function (image, ...args) {
      if (data.marked && image.width === 256 && image.height === 240) data.frames.push(performance.now());
      return paint.call(this, image, ...args);
    };
    const create = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function () {
      const source = create.call(this);
      const start = source.start;
      source.start = (time, ...args) => {
        if (data.marked) {
          const buffer = source.buffer;
          const samples = buffer.getChannelData(0);
          data.audio.push({
            time, duration: buffer.duration,
            peak: samples.reduce((peak, value) => Math.max(peak, Math.abs(value)), 0),
          });
        }
        return start.call(source, time, ...args);
      };
      return source;
    };
  });

  await page.goto(new URL('mario/', base).href);
  await expect(page.getByRole('status')).toHaveText('运行中');
  const screen = page.locator('canvas');
  await expect.poll(() => screen.evaluate(canvas => [...canvas.getContext('2d').getImageData(60, 40, 1, 1).data])).toEqual([177, 84, 0, 255]);
  await page.getByRole('button', { name: '声音' }).tap();
  await expect(page.getByRole('button', { name: '声音' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'START', exact: true }).tap();
  await expect.poll(() => screen.evaluate(canvas => [...canvas.getContext('2d').getImageData(60, 40, 1, 1).data])).toEqual([129, 121, 255, 255]);
  await page.evaluate(() => { window.nesMeasurement.marked = true; });
  await page.waitForTimeout(duration);
  const { frames, audio } = await page.evaluate(() => window.nesMeasurement);
  const intervals = frames.slice(1).map((time, index) => time - frames[index]).sort((a, b) => a - b);
  const gaps = audio.slice(1).map(({ time }, index) => time - audio[index].time - audio[index].duration);
  const metrics = {
    chromium: browser.version(),
    viewport: [390, 844],
    durationMs: duration,
    frames: frames.length,
    fps: (frames.length - 1) * 1000 / (frames.at(-1) - frames[0]),
    frameIntervalP95Ms: intervals[Math.floor(intervals.length * .95)],
    audioChunks: audio.length,
    peak: Math.max(...audio.map(chunk => chunk.peak)),
    audioGapCount: gaps.filter(gap => gap > .002).length,
    largestAudioGapMs: Math.max(0, ...gaps) * 1000,
  };
  console.log(JSON.stringify(metrics, null, 2));
  expect(metrics.fps).toBeGreaterThan(58);
  expect(metrics.fps).toBeLessThan(62);
  expect(metrics.peak).toBeGreaterThan(.02);
} finally {
  await browser.close();
}
