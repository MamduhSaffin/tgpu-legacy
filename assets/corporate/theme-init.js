(() => {
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const valid = mode => ['light', 'dark', 'system'].includes(mode) ? mode : 'system';
  let mode = 'system';
  try { mode = valid(window.localStorage.getItem('tgpu_theme')); } catch {}
  function paint() {
    root.dataset.themePref = mode;
    root.dataset.theme = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;
  }
  paint();
  const systemChange = () => { if (mode === 'system') paint(); };
  if (media.addEventListener) media.addEventListener('change', systemChange);
  else if (media.addListener) media.addListener(systemChange);
  window.TGPULegacyTheme = Object.freeze({
    get mode() { return mode; },
    select(next) {
      mode = valid(next);
      try { window.localStorage.setItem('tgpu_theme', mode); } catch {}
      paint();
    },
  });
})();
