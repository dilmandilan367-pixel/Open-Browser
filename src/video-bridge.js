(() => {
  if (window.top !== window.self) return;
  const token = '__VIDEO_TOKEN__';
  const invoke = window.__TAURI_INTERNALS__?.invoke;
  let last = false;
  function report(active) {
    if (active === last) return;
    last = active;
    if (invoke) Promise.resolve(invoke('video_fullscreen', { active, token })).catch(() => {});
  }
  function changed() {
    report(!!(document.fullscreenElement || document.webkitFullscreenElement));
  }
  document.addEventListener('fullscreenchange', changed, true);
  document.addEventListener('webkitfullscreenchange', changed, true);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && last) report(false);
  }, true);
  window.addEventListener('pagehide', () => { if (last) report(false); }, true);
})();
