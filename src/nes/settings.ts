import type { ButtonKey } from 'jsnes';
import { allowedCode, bindingTargets, defaultKeys, keyLabel, keyShortcut, padButtons } from './bindings';

const storageKey = 'funny-coll:nes:keys';
const selectIndex = defaultKeys.indexOf('ShiftRight');

export function mountSettings(root: HTMLElement, buttons: Map<ButtonKey, HTMLButtonElement>, onOpen: () => void, onClose: () => void) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-settings]')!;
  const options = root.querySelector<HTMLButtonElement>('[data-options]')!;
  const message = dialog.querySelector<HTMLElement>('[data-capture-status]')!;
  const editors = [...dialog.querySelectorAll<HTMLButtonElement>('[data-binding]')];
  let keys = [...defaultKeys];
  let capturing: number | undefined;

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (Array.isArray(saved) && saved.length === keys.length && new Set(saved).size === keys.length
      && saved.every(code => typeof code === 'string' && allowedCode.test(code))) keys = saved;
  } catch { /* Preferences are optional. */ }

  function render() {
    editors.forEach((editor, index) => {
      const active = capturing === index;
      editor.querySelector('kbd')!.textContent = active ? '按新键' : keyLabel(keys[index]);
      editor.setAttribute('aria-pressed', String(active));
    });
    padButtons.forEach(({ button, label }, index) => {
      const control = buttons.get(button)!;
      const code = keys[index];
      const eitherShift = index === selectIndex && code === 'ShiftRight' && !keys.includes('ShiftLeft');
      control.title = label + ' · ' + (eitherShift ? 'Shift' : keyLabel(code));
      control.setAttribute('aria-keyshortcuts', keyShortcut(code));
    });
  }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(keys)); } catch { /* Preferences are optional. */ }
    render();
  }

  options.disabled = false;
  options.addEventListener('click', () => {
    message.textContent = '';
    onOpen();
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    capturing = undefined;
    render();
    onClose();
  });
  editors.forEach((editor, index) => editor.addEventListener('click', () => {
    capturing = index;
    message.textContent = '正在修改 ' + padButtons[index % padButtons.length].label;
    render();
  }));
  dialog.querySelector('[data-defaults]')!.addEventListener('click', () => {
    keys = [...defaultKeys];
    capturing = undefined;
    message.textContent = '已恢复默认键位';
    save();
  });
  render();

  return {
    get open() { return dialog.open; },
    target(code: string) {
      const index = keys.indexOf(code);
      if (index !== -1) return bindingTargets[index];
      if (code === 'ShiftLeft' && keys[selectIndex] === 'ShiftRight') return bindingTargets[selectIndex];
    },
    capture(event: KeyboardEvent) {
      if (capturing === undefined || event.repeat || event.isComposing
        || event.ctrlKey || event.altKey || event.metaKey || !allowedCode.test(event.code)) return;
      event.preventDefault();
      const conflict = keys.indexOf(event.code);
      if (conflict !== -1) keys[conflict] = keys[capturing];
      keys[capturing] = event.code;
      capturing = undefined;
      message.textContent = '键位已保存';
      save();
    },
  };
}
