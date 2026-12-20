import { gameAnalytics } from '../game/analytics';

export const element = (selector: string) => document.querySelector<HTMLElement>(selector)!;
export const digits = (value: number) => String(value).padStart(3, '0');

export function controls(slug: 'snake' | 'minesweeper' | 'gomoku') {
  const track = gameAnalytics(slug);
  const sound = element('#sound');
  let audio: AudioContext | undefined;
  function beep(hz: number, length = 0.08) {
    if (!audio || sound.ariaPressed !== 'true') return;
    const t = audio.currentTime;
    const oscillator = audio.createOscillator(), volume = audio.createGain();
    oscillator.frequency.value = hz;
    oscillator.type = slug === 'snake' ? 'square' : 'sine';
    volume.gain.setValueAtTime(0.08, t);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + length);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start();
    oscillator.stop(t + length);
  }
  sound.onclick = () => {
    if (!window.AudioContext) return;
    audio ??= new AudioContext();
    void audio.resume();
    const on = sound.ariaPressed !== 'true';
    sound.ariaPressed = String(on);
    sound.querySelector('[data-icon=sound]')!.toggleAttribute('data-hidden', !on);
    sound.querySelector('[data-icon=muted]')!.toggleAttribute('data-hidden', on);
    beep(660);
  };
  track('game_ready');
  return { beep, start: () => track('game_start'), status: element('[role=status]') };
}

export function choices(onSwitch: (second: boolean) => void) {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.choices button');
  buttons.forEach((button, i) => {
    button.onclick = () => {
      if (button.ariaPressed === 'true') return;
      buttons.forEach(b => b.ariaPressed = String(b === button));
      onSwitch(i === 1);
    };
  });
}

// A single tab stop for the board. Native buttons handle Enter and Space.
export function grid(n: number, play: (index: number) => void) {
  const board = element('#board');
  board.style.setProperty('--n', String(n));
  const cells = Array.from({ length: n * n }, (_, i) => {
    const cell = document.createElement('button');
    cell.tabIndex = i === Math.floor(n / 2) * (n + 1) ? 0 : -1;
    cell.onclick = () => play(i);
    cell.onfocus = () => {
      cells.forEach(other => other.tabIndex = other === cell ? 0 : -1);
    };
    cell.onkeydown = event => {
      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[event.key];
      if (!delta) return;
      event.preventDefault();
      if (Math.abs((i + delta) % n - i % n) <= 1) cells[i + delta]?.focus();
    };
    return cell;
  });
  board.replaceChildren(...cells);
  return cells;
}

export function label(cell: HTMLElement, i: number, n: number, text: string) {
  cell.ariaLabel = `第${Math.floor(i / n) + 1}行第${i % n + 1}列，${text}`;
}
