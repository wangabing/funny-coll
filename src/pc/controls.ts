export interface PlayerBinding {
  id: string;
  label: string;
  code: string;
  direction?: 'up' | 'down' | 'left' | 'right';
  primary?: boolean;
}

const keyNames: Record<string, string> = {
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Space: '空格', Escape: 'Esc', Enter: 'Enter', ControlLeft: 'Ctrl',
};
const keyName = (code: string) => keyNames[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, '小键盘 ');
const allowedCode = /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Numpad[0-9]|Space|Enter|Escape)$/;

export function mountPcControls(root: HTMLElement, options: {
  bindings: readonly PlayerBinding[];
  storageKey: string;
  input: (id: string, down: boolean) => void;
  aliases?: Readonly<Record<string, string>>;
}) {
  const { bindings, storageKey, input, aliases = {} } = options;
  const canvas = root.querySelector('canvas')!;
  const controller = root.querySelector<HTMLFieldSetElement>('[data-pc-controller]')!;
  const dialog = root.querySelector<HTMLDialogElement>('[data-pc-settings]')!;
  const settings = root.querySelector<HTMLButtonElement>('[data-pc-options]')!;
  const fullscreen = root.querySelector<HTMLButtonElement>('[data-pc-fullscreen]')!;
  const captureStatus = root.querySelector<HTMLElement>('[data-pc-capture-status]')!;
  const mirror = dialog.querySelector<HTMLInputElement>('[name="mirror"]')!;
  const picture = dialog.querySelector<HTMLSelectElement>('[name="picture"]')!;
  const touch = new Map([...controller.querySelectorAll<HTMLButtonElement>('[data-pc-input]')]
    .map(button => [button.dataset.pcInput!, button]));
  const editors = [...dialog.querySelectorAll<HTMLButtonElement>('[data-pc-binding]')];
  const defaults = () => ({
    keys: Object.fromEntries(bindings.map(({ id, code }) => [id, code])),
    mirror: false,
    picture: 'pixel',
  });
  const original = new Set(bindings.map(({ code }) => code));
  const canBind = (code: string) => allowedCode.test(code) || (code === 'ControlLeft' && original.has(code));
  const preferences = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    const codes = bindings.map(({ id }) => saved?.keys?.[id]);
    if (codes.every(code => typeof code === 'string' && canBind(code)) && new Set(codes).size === codes.length) {
      preferences.keys = Object.fromEntries(bindings.map(({ id }, index) => [id, codes[index]]));
    }
    preferences.mirror = saved?.mirror === true;
    if (saved?.picture === 'smooth') preferences.picture = 'smooth';
  } catch { /* Preferences are optional. */ }

  let enabled = false;
  let capture: string | undefined;
  const sources = new Map<string, string>();
  const held = new Map<string, number>();
  const timers = new Map<string, number>();

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { /* Preferences are optional. */ }
  }

  function render() {
    for (const editor of editors) {
      const id = editor.dataset.pcBinding!;
      editor.textContent = capture === id ? '按一个键' : keyName(preferences.keys[id]);
      editor.toggleAttribute('data-capturing', capture === id);
    }
    for (const { id, label, code } of bindings) {
      const button = touch.get(id)!;
      button.querySelector('kbd')!.textContent = keyName(preferences.keys[id]);
      button.toggleAttribute('data-remapped', preferences.keys[id] !== code);
      button.setAttribute('aria-keyshortcuts', preferences.keys[id].replace(/^Key/, '').replace(/^Digit/, '').replace(/^ControlLeft$/, 'Control'));
      button.title = label + ' · ' + keyName(preferences.keys[id]);
    }
    mirror.checked = preferences.mirror;
    picture.value = preferences.picture;
    root.dataset.picture = preferences.picture;
    controller.toggleAttribute('data-mirrored', preferences.mirror);
  }

  function press(source: string, id: string) {
    if (sources.has(source)) return;
    sources.set(source, id);
    window.clearTimeout(timers.get(id));
    timers.delete(id);
    touch.get(id)?.setAttribute('data-down', '');
    if (held.has(id)) return;
    held.set(id, performance.now());
    input(id, true);
  }

  function release(source: string) {
    const id = sources.get(source);
    if (!id) return;
    sources.delete(source);
    if ([...sources.values()].includes(id)) return;
    touch.get(id)?.removeAttribute('data-down');
    // The engine polls input. Keep a quick tap down for one game frame.
    timers.set(id, window.setTimeout(() => {
      timers.delete(id);
      held.delete(id);
      input(id, false);
    }, Math.max(0, 110 - (performance.now() - held.get(id)!))));
  }

  function releaseAll() {
    sources.clear();
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    for (const id of held.keys()) input(id, false);
    held.clear();
    for (const button of touch.values()) button.removeAttribute('data-down');
  }

  function keyboard(event: KeyboardEvent) {
    // Synthetic canonical keys go only to the engine.
    if (!event.isTrusted) return;
    const down = event.type === 'keydown';
    const source = 'key:' + event.code;
    const controlKey = event.code === 'ControlLeft';
    const ctrlShortcut = event.ctrlKey && !controlKey;
    if (dialog.open) {
      event.stopImmediatePropagation();
      if (!capture || !down || event.repeat || event.code === 'Tab') return;
      if (!canBind(event.code) || event.altKey || event.metaKey || ctrlShortcut) return;
      event.preventDefault();
      const other = bindings.find(({ id }) => preferences.keys[id] === event.code);
      if (other) preferences.keys[other.id] = preferences.keys[capture];
      preferences.keys[capture] = event.code;
      capture = undefined;
      captureStatus.textContent = '键位已保存。';
      render();
      save();
      return;
    }
    if (!enabled) return;
    if (down && event.code === 'Escape' && root.hasAttribute('data-expanded')) {
      delete root.dataset.expanded;
      syncFullscreen();
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const target = event.target as HTMLElement | null;
    if ((!sources.has(source) || down) && (event.altKey || event.metaKey || ctrlShortcut)) return;
    if (!sources.has(source) && target?.closest?.('button, a, input, select, textarea, summary, [contenteditable]')) {
      event.stopImmediatePropagation();
      return;
    }
    const id = bindings.find(({ id }) => preferences.keys[id] === event.code)?.id
      ?? (original.has(event.code) ? undefined : aliases[event.code]);
    if (!id && !original.has(event.code) && !sources.has(source)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (down && id && !event.repeat) press(source, id);
    if (!down) release(source);
  }

  for (const [id, button] of touch) {
    button.addEventListener('pointerdown', event => {
      if (!enabled || dialog.open || event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      press('pointer:' + event.pointerId, id);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      button.addEventListener(name, event => release('pointer:' + event.pointerId));
    }
    button.addEventListener('click', event => {
      if (!enabled || event.detail !== 0) return;
      press('button:' + id, id);
      release('button:' + id);
      canvas.focus({ preventScroll: true });
    });
  }
  window.addEventListener('keydown', keyboard, true);
  window.addEventListener('keyup', keyboard, true);
  window.addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

  settings.addEventListener('click', () => {
    releaseAll();
    captureStatus.textContent = '';
    dialog.showModal();
  });
  dialog.querySelector('form')!.addEventListener('submit', event => {
    event.preventDefault();
    dialog.close();
    if (enabled) canvas.focus({ preventScroll: true });
  });
  dialog.addEventListener('close', () => {
    capture = undefined;
    if (enabled) canvas.focus({ preventScroll: true });
    render();
  });
  for (const editor of editors) editor.addEventListener('click', () => {
    capture = editor.dataset.pcBinding!;
    captureStatus.textContent = '正在修改' + editor.dataset.label + '。';
    render();
  });
  dialog.querySelector('[data-pc-defaults]')!.addEventListener('click', () => {
    Object.assign(preferences, defaults());
    capture = undefined;
    captureStatus.textContent = '已恢复默认设置。';
    render();
    save();
  });
  mirror.addEventListener('change', () => {
    preferences.mirror = mirror.checked;
    render();
    save();
  });
  picture.addEventListener('change', () => {
    preferences.picture = picture.value;
    render();
    save();
  });

  function syncFullscreen() {
    const expanded = document.fullscreenElement === root || root.hasAttribute('data-expanded');
    const label = expanded ? '退出全屏' : '全屏';
    fullscreen.setAttribute('aria-label', label);
    fullscreen.setAttribute('aria-pressed', String(expanded));
    fullscreen.title = label;
  }
  fullscreen.addEventListener('click', async () => {
    if (document.fullscreenElement === root) await document.exitFullscreen();
    else if (root.hasAttribute('data-expanded')) delete root.dataset.expanded;
    else {
      try {
        if (!root.requestFullscreen) throw new Error();
        await root.requestFullscreen();
      } catch { root.dataset.expanded = ''; }
    }
    if (enabled) canvas.focus({ preventScroll: true });
    syncFullscreen();
  });
  document.addEventListener('fullscreenchange', syncFullscreen);

  render();
  return (active: boolean) => {
    if (!active) releaseAll();
    enabled = active;
    controller.disabled = !active;
  };
}
