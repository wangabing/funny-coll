const device = document.querySelector(".device");
const board = device.querySelector(".board");
const phaseLabel = device.querySelector(".phase");
const directionKeys = device.querySelectorAll(".dpad button");
const phaseButtons = document.querySelectorAll("[data-phase]");
const pauseKey = device.querySelector('[data-action="pause"]');
const primaryKey = device.querySelector('[data-action="primary"]');
const soundKey = device.querySelector('[data-action="sound"]');

const phases = {
  ready: ["待机", "开始", "play", "00000", "00"],
  playing: ["对局中", "落下", "drop", "01240", "08"],
  paused: ["已暂停", "继续", "play", "01240", "08"],
  ended: ["本局结束", "开始", "play", "01540", "09"],
};

function setIcon(button, name) {
  button.querySelector("use").setAttribute("href", "#i-" + name);
}

function setPhase(phase) {
  const [label, primary, icon, score, lines] = phases[phase];
  device.dataset.current = phase;
  phaseLabel.textContent = label;
  primaryKey.querySelector("span").textContent = primary;
  setIcon(primaryKey, icon);
  device.querySelector('[data-stat="score"]').textContent = score;
  device.querySelector('[data-stat="lines"]').textContent = lines;
  board.querySelectorAll(".tile").forEach((tile) => { tile.hidden = phase === "ready"; });
  directionKeys.forEach((key) => { key.disabled = phase !== "playing"; });
  pauseKey.disabled = phase !== "playing" && phase !== "paused";
  pauseKey.title = phase === "paused" ? "继续" : "暂停";
  pauseKey.setAttribute("aria-label", pauseKey.title);
  setIcon(pauseKey, phase === "paused" ? "play" : "pause");
  phaseButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.phase === phase));
  });
}

phaseButtons.forEach((button) => button.addEventListener("click", () => setPhase(button.dataset.phase)));
pauseKey.addEventListener("click", () => setPhase(device.dataset.current === "paused" ? "playing" : "paused"));
device.querySelector('[data-action="reset"]').addEventListener("click", () => setPhase("ready"));
soundKey.addEventListener("click", () => {
  const enabled = soundKey.getAttribute("aria-pressed") === "true";
  soundKey.setAttribute("aria-pressed", String(!enabled));
  setIcon(soundKey, enabled ? "muted" : "sound");
});

// These controls show fixture feedback only; this page does not run a game.
let feedbackTimer;
function pulseBoard() {
  board.classList.add("is-pulsed");
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => board.classList.remove("is-pulsed"), 100);
}
directionKeys.forEach((key) => key.addEventListener("click", pulseBoard));
primaryKey.addEventListener("click", () => {
  if (device.dataset.current === "playing") pulseBoard();
  else setPhase("playing");
});
