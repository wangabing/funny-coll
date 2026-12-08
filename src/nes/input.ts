import type { ButtonKey, ControllerId } from 'jsnes';

type Target = readonly [ControllerId, ButtonKey];

export function createInput(send: (target: Target, pressed: boolean) => void) {
  const sources = new Map<string, Target>();
  const counts = new Map<string, number>();
  const key = (target: Target) => target.join(':');

  function up(source: string) {
    const target = sources.get(source);
    if (!target) return;
    sources.delete(source);
    const id = key(target);
    const count = counts.get(id)! - 1;
    if (count) counts.set(id, count);
    else { counts.delete(id); send(target, false); }
  }

  return {
    down(source: string, target: Target) {
      if (sources.has(source)) return;
      sources.set(source, target);
      const id = key(target);
      const count = counts.get(id) ?? 0;
      counts.set(id, count + 1);
      if (!count) send(target, true);
    },
    up,
    clear() { for (const source of sources.keys()) up(source); },
  };
}
