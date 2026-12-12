import { gameAnalytics } from '../game/analytics';

const roundLength = 45000;
const stageLength = 15000;
const trainDurations = [2500, 1875, 1500];
const stopLine = 0.62;
const bestKey = 'funny-coll-station-best';

function trainAt(elapsed: number) {
  const stage = Math.min(trainDurations.length - 1, Math.floor(elapsed / stageLength));
  const period = trainDurations[stage];
  const passed = elapsed - stage * stageLength;
  return { stage, train: Math.floor(passed / period), position: (passed % period) / period };
}

export function mountStation(root: HTMLElement) {
  const start = root.querySelector<HTMLButtonElement>('[data-start]')!;
  const stop = root.querySelector<HTMLButtonElement>('[data-stop]')!;
  const score = root.querySelector<HTMLElement>('[data-score]')!;
  const time = root.querySelector<HTMLElement>('[data-time]')!;
  const best = root.querySelector<HTMLElement>('[data-best]')!;
  const feedback = root.querySelector<HTMLElement>('[data-feedback]')!;
  const train = root.querySelector<HTMLElement>('[data-train]')!;
  const track = gameAnalytics('station');
  let state: 'ready' | 'playing' | 'paused' | 'finished' = 'ready';
  let points = 0;
  let previousStage = -1;
  let previousTrain = -1;
  let frame = 0;
  let startedAt = 0;
  let elapsedBeforePause = 0;
  let bestScore = 0;
  try {
    const saved = Number(localStorage.getItem(bestKey));
    if (Number.isSafeInteger(saved) && saved > 0) bestScore = saved;
  } catch { /* Storage can be disabled. */ }
  best.textContent = String(bestScore);

  function finish() {
    state = 'finished';
    cancelAnimationFrame(frame);
    time.textContent = '0';
    if (points > bestScore) {
      bestScore = points;
      best.textContent = String(bestScore);
      try { localStorage.setItem(bestKey, String(bestScore)); } catch { /* Play remains available. */ }
    }
    track('game_complete');
    feedback.textContent = `本局 ${points} 分`;
    start.textContent = '再玩一次';
    start.hidden = false;
    stop.hidden = true;
    start.focus({ preventScroll: true });
  }

  function draw(now: number) {
    const elapsed = Math.max(0, now - startedAt);
    if (elapsed >= roundLength) return finish();
    const today = trainAt(elapsed);
    train.style.setProperty('--train-position', String(today.position * 100) + '%');
    time.textContent = String(Math.ceil((roundLength - elapsed) / 1000));
    frame = requestAnimationFrame(draw);
  }

  start.addEventListener('click', () => {
    if (state === 'playing') return;
    if (state !== 'paused') {
      if (state === 'finished') track('game_replay');
      else track('game_start');
      points = 0;
      score.textContent = '0';
      previousStage = -1;
      previousTrain = -1;
      elapsedBeforePause = 0;
    }
    state = 'playing';
    feedback.textContent = '';
    startedAt = performance.now() - elapsedBeforePause;
    start.hidden = true;
    stop.hidden = false;
    stop.focus({ preventScroll: true });
    frame = requestAnimationFrame(draw);
  });

  stop.addEventListener('keydown', event => {
    if (event.repeat && (event.key === ' ' || event.key === 'Enter')) event.preventDefault();
  });

  stop.addEventListener('click', () => {
    if (state !== 'playing') return;
    const elapsed = performance.now() - startedAt;
    if (elapsed >= roundLength) return finish();
    const current = trainAt(elapsed);
    if (previousTrain === current.train && previousStage === current.stage) return;
    previousTrain = current.train;
    previousStage = current.stage;
    const distance = Math.abs(current.position - stopLine);
    const awarded = distance <= 0.055 ? 2 : distance <= 0.11 ? 1 : 0;
    points += awarded;
    score.textContent = String(points);
    feedback.textContent = awarded ? `进站 +${awarded}` : current.position < stopLine ? '停车早了' : '停车晚了';
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || state !== 'playing') return;
    elapsedBeforePause = performance.now() - startedAt;
    if (elapsedBeforePause >= roundLength) return finish();
    cancelAnimationFrame(frame);
    state = 'paused';
    feedback.textContent = '已暂停';
    start.textContent = '继续';
    start.hidden = false;
    stop.hidden = true;
  });

  start.disabled = false;
  track('game_ready');
}
