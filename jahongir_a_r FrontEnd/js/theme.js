(() => {
  const root = document.documentElement;
  const themes = {
    day: { theme: 'light', ui: 'default', color: '#f5f8fb' },
    night: { theme: 'dark', ui: 'default', color: '#020817' },
    classic: { theme: 'light', ui: 'classic', color: '#f8fafc' },
    'classic-night': { theme: 'dark', ui: 'classic', color: '#222' },
    'classic-blue': { theme: 'dark', ui: 'classic-blue', color: '#122332' },
  };
  const normalize = (choice) => ({ light: 'day', dark: 'night' }[choice] || choice);
  const applyTheme = (choice) => {
    const selected = normalize(choice);
    const theme = themes[selected] || themes.night;
    root.dataset.theme = theme.theme;
    root.dataset.themeChoice = themes[selected] ? selected : 'night';
    if (theme.ui === 'default') delete root.dataset.ui;
    else root.dataset.ui = theme.ui;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.color);
    return { ...theme, choice: root.dataset.themeChoice };
  };

  let savedTheme = 'classic-blue';
  let accessibility = {};
  try {
    savedTheme = localStorage.getItem('jahongir-theme') || savedTheme;
    accessibility = JSON.parse(localStorage.getItem('jahongir-accessibility') || '{}') || {};
  } catch { /* localStorage ixtiyoriy */ }

  applyTheme(savedTheme);
  if (['1125', '125', '1375', '150'].includes(accessibility.textScale)) root.dataset.textScale = accessibility.textScale;
  if (['nunito', 'inter'].includes(accessibility.font)) root.dataset.font = accessibility.font;
  if (['0', '4', '12', '16'].includes(String(accessibility.radius))) root.dataset.radius = String(accessibility.radius);
  if (accessibility.contrast === true) root.dataset.contrast = 'high';
  if (accessibility.grayscale === true) root.setAttribute('data-grayscale', '');
  if (accessibility.customCursor === true) root.dataset.cursor = 'custom';
  if (accessibility.reducedMotion === true) root.dataset.reducedMotion = 'true';

  window.JahongirTheme = { applyTheme };
})();