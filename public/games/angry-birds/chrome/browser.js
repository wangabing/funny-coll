const root = document.getElementById('playn-root');
const observer = new MutationObserver(() => {
  if (!root.querySelector('canvas') || document.getElementById('loading')) return;
  observer.disconnect();
  gameFrameStatus('ready');
});
observer.observe(root, { childList: true, subtree: true });

window.addEventListener('error', (event) => {
  if (event.target instanceof HTMLScriptElement && event.target.src.includes('/fowl/')) {
    gameFrameStatus('error');
  }
}, true);
