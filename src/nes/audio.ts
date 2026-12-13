const batchSize = 1024;
export const sampleRate = 48000;

export function createAudio() {
  let context: AudioContext | undefined;
  let enabled = false;
  let cursor = 0;
  let length = 0;
  const left = new Float32Array(batchSize);
  const right = new Float32Array(batchSize);
  const playing = new Set<AudioBufferSourceNode>();

  function clear() {
    for (const source of playing) {
      source.stop();
      source.disconnect();
    }
    playing.clear();
    length = cursor = 0;
  }

  return {
    async enable() {
      if (enabled) return true;
      try {
        context ??= new AudioContext();
        await context.resume();
        enabled = context.state === 'running';
      } catch {
        enabled = false;
      }
      return enabled;
    },
    disable() { enabled = false; clear(); },
    clear,
    push(l: number, r: number) {
      if (!enabled || context?.state !== 'running') return;
      left[length] = l;
      right[length++] = r;
      if (length !== batchSize) return;
      length = 0;
      const now = context.currentTime;
      if (cursor > now + .10) return;
      if (cursor < now) cursor = now + .025;
      const buffer = context.createBuffer(2, batchSize, sampleRate);
      buffer.copyToChannel(left, 0);
      buffer.copyToChannel(right, 1);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = () => { playing.delete(source); source.disconnect(); };
      source.start(cursor);
      playing.add(source);
      cursor += buffer.duration;
    },
  };
}
