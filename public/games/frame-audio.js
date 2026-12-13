(() => {
  const contexts = new Set();
  let muted = false;

  // Both engines route Web Audio through the context destination.
  const BaseContext = window.AudioContext ?? window.webkitAudioContext;
  if (BaseContext) {
    const GameAudioContext = class extends BaseContext {
      constructor(...args) {
        super(...args);
        const master = this.createGain();
        master.gain.value = muted ? 0 : 1;
        master.connect(this.destination);
        Object.defineProperty(this, 'destination', { value: master });
        contexts.add({ context: this, master });
      }
    };
    window.AudioContext = GameAudioContext;
    if (window.webkitAudioContext) window.webkitAudioContext = GameAudioContext;
  }

  function unlockAudio() {
    for (const { context } of contexts) {
      if (context.state === 'suspended' || context.state === 'interrupted') {
        void context.resume().catch(() => {});
      }
    }
  }

  window.addEventListener('pointerdown', unlockAudio, { capture: true });
  window.addEventListener('pointerup', unlockAudio, { capture: true });
  window.addEventListener('keydown', unlockAudio, { capture: true });
  window.addEventListener('message', ({ origin, source, data }) => {
    if (origin !== location.origin || source !== parent || data?.type !== 'game-audio') return;
    muted = data.muted === true;
    for (const { master } of contexts) master.gain.value = muted ? 0 : 1;
    for (const media of document.querySelectorAll('audio, video')) media.muted = muted;
  });

  window.gameFrameStatus = (status, message) => {
    parent.postMessage({ type: 'game-frame', status, message }, location.origin);
  };
})();
