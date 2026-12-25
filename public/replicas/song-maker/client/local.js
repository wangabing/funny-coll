// The editor supplies the current audio engine when the user opens the dialog.
window.openSongExport = function (engine) {
  const dialog = document.getElementById('song-export');
  const status = dialog.querySelector('[role="status"]');
  const buttons = dialog.querySelectorAll('button');
  status.textContent = '';
  dialog.oncancel = event => {
    if (dialog.hasAttribute('aria-busy')) event.preventDefault();
  };
  dialog.onclick = async event => {
    const format = event.target.dataset.format;
    if (!format || dialog.hasAttribute('aria-busy')) return;
    dialog.setAttribute('aria-busy', 'true');
    buttons.forEach(button => { button.disabled = true; });
    try {
      if (format === 'wav') {
        status.textContent = '正在生成音频…';
        await engine.generateWave('song-maker');
      } else {
        engine.downloadMidi();
      }
      dialog.close();
    } catch {
      status.textContent = '导出失败，请重试。';
    } finally {
      dialog.removeAttribute('aria-busy');
      buttons.forEach(button => { button.disabled = false; });
    }
  };
  dialog.showModal();
};
