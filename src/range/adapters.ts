import type { NES } from 'jsnes';
import type { Cabinet } from '../arcade/cabinet';
import { createRange } from './game';
import { painter } from './render';

export function nesRange(canvas: HTMLCanvasElement, push: (l: number, r: number) => void): Pick<NES, 'buttonDown' | 'buttonUp' | 'frame' | 'reset'> {
  let tone = 0;
  const game = createRange('crossfire', hz => { tone = hz; });
  const draw = painter(canvas, game);
  // The drill uses RetroPad directions and maps NES A to its second action.
  const id = (key: number) => key === 0 ? 8 : key === 1 ? 0 : key;
  return {
    buttonDown(player, button) { if (player === 1) game.input(id(button), true); },
    buttonUp(player, button) { if (player === 1) game.input(id(button), false); },
    reset: game.reset,
    frame() {
      game.tick();
      draw();
      for (let i = 0; i < 800; i++) {
        const sample = tone ? .18 * Math.sin(i * tone * Math.PI / 24000) * (1 - i / 800) : 0;
        push(sample, sample);
      }
      tone = 0;
    },
  };
}

export function arcadeRange(canvas: HTMLCanvasElement, id: 'ssriders' | 'twinspri'): Cabinet {
  let audio: AudioContext | undefined;
  let volume = 0;
  const game = createRange(id === 'ssriders' ? 'trail' : 'orbit', hz => {
    if (!volume || audio?.state !== 'running') return;
    const source = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    source.frequency.value = hz;
    gain.gain.setValueAtTime(volume * .18, now);
    gain.gain.linearRampToValueAtTime(0, now + .08);
    source.connect(gain).connect(audio.destination);
    source.start();
    source.stop(now + .08);
  });
  const draw = painter(canvas, game);
  let request = 0;
  let last = 0;
  function step(time: number) {
    last = Math.max(last, time - 50);
    while (time - last >= 1000 / 60) {
      game.tick();
      last += 1000 / 60;
    }
    draw();
    request = requestAnimationFrame(step);
  }
  return {
    input: game.input,
    reset: game.reset,
    pause(paused) {
      cancelAnimationFrame(request);
      last = performance.now();
      if (!paused) request = requestAnimationFrame(step);
    },
    video(mode) { canvas.dataset.video = mode; },
    sound(level, unlock) {
      volume = level;
      if (level && (unlock || !audio) && window.AudioContext) {
        audio ??= new AudioContext();
        void audio.resume().catch(() => {});
      }
    },
  };
}
