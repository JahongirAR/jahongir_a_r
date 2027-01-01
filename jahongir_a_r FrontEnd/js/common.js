const Site = (() => {
  const icon = (name) => {
    const icons = {
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
      moon: '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      close: '<path d="m18 6-12 12M6 6l12 12"/>',
      accessibility: '<circle cx="12" cy="5" r="2"/><path d="M4 9h16M12 9v12m-5-8 5 3 5-3"/>',
      link: '<path d="M10 13a5 5 0 0 0 7.07 0l3-3A5 5 0 0 0 13 2.93l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.71-1.71"/>',
      repo: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 4.5v17M8 6h8"/>',
      home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/>',
      education: '<path d="m2 10 10-5 10 5-10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5M22 10v6"/>',
      hobbies: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
      code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-12-4 14"/>',
      topics: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4m.1 3h.01"/>',
      books: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
  }

  function safeUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value, window.location.href);
      return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : null;
    } catch {
      return null;
    }
  }

  function setStatus(element, state, message, retry) {
    if (!element) return;
    element.hidden = false;
    element.dataset.state = state;
    element.replaceChildren();
    const dot = document.createElement('span');
    dot.className = 'status-dot';
    dot.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = message;
    element.append(dot, text);
    if (retry) {
      const button = document.createElement('button');
      button.className = 'retry-button';
      button.type = 'button';
      button.textContent = 'Qayta urinish';
      button.addEventListener('click', retry, { once: true });
      element.append(button);
    }
  }

  async function get(endpoint) {
    const response = await fetch(`${window.SITE_CONFIG?.apiBaseUrl || '/api'}${endpoint}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  function showLoading(element, message = 'Ma’lumotlar yuklanmoqda…') {
    setStatus(element, 'loading', message);
  }

  function showError(element, retry, message = 'Ma’lumotlarni yuklab bo‘lmadi. API manzilini tekshirib, qayta urinib ko‘ring.') {
    setStatus(element, 'error', message, retry);
  }

  function hideStatus(element) {
    if (element) element.hidden = true;
  }

  function renderTags(element, values) {
    element.replaceChildren();
    (Array.isArray(values) && values.length ? values : ['Ma’lumot mavjud emas']).forEach((value) => {
      const item = document.createElement('li');
      item.className = 'tag';
      item.textContent = value || 'Ma’lumot mavjud emas';
      element.append(item);
    });
  }

  function initTheme() {
    const root = document.documentElement;
    const button = document.querySelector('.theme-toggle');
    let theme = root.dataset.themeChoice || 'classic-blue';
    try { theme = localStorage.getItem('jahongir-theme') || theme; } catch { /* localStorage ixtiyoriy */ }
    setTheme(theme, false);
    button?.addEventListener('click', () => {
      const current = root.dataset.themeChoice || 'classic-blue';
      const next = {
        day: 'night',
        night: 'day',
        classic: 'classic-night',
        'classic-night': 'classic',
        'classic-blue': 'classic',
      }[current] || 'day';
      setTheme(next);
    });
  }

  function setTheme(choice, persist = true) {
    const root = document.documentElement;
    const theme = window.JahongirTheme?.applyTheme(choice) || { theme: choice === 'day' ? 'light' : 'dark', choice };
    root.dataset.theme = theme.theme;
    root.dataset.themeChoice = theme.choice;
    const light = root.dataset.theme === 'light';
    const button = document.querySelector('.theme-toggle');
    if (button) {
      button.innerHTML = icon(light ? 'moon' : 'sun');
      button.setAttribute('aria-label', light ? 'Qorong‘i rejimni yoqish' : 'Yorug‘ rejimni yoqish');
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.color || (light ? '#f5f8fb' : '#020817'));
    document.querySelectorAll('[data-theme-choice]').forEach((choice) => {
      choice.setAttribute('aria-pressed', String(choice.dataset.themeChoice === theme.choice));
    });
    if (persist) {
      try { localStorage.setItem('jahongir-theme', theme.choice); } catch { /* localStorage ixtiyoriy */ }
    }
  }

  function initAccessibility() {
    const settings = {
      textScale: '100',
      font: 'plex',
      radius: '8',
      contrast: false,
      grayscale: false,
      customCursor: false,
      reducedMotion: false,
    };
    try {
      const saved = JSON.parse(localStorage.getItem('jahongir-accessibility') || '{}');
      if (['100', '1125', '125', '1375', '150'].includes(saved.textScale)) settings.textScale = saved.textScale;
      else if (['100', '112', '125'].includes(saved.textSize)) settings.textScale = saved.textSize === '112' ? '1125' : saved.textSize;
      if (['plex', 'nunito', 'inter'].includes(saved.font)) settings.font = saved.font;
      if (['0', '4', '8', '12', '16'].includes(String(saved.radius))) settings.radius = String(saved.radius);
      settings.contrast = saved.contrast === true;
      settings.grayscale = saved.grayscale === true;
      settings.customCursor = saved.customCursor === true;
      settings.reducedMotion = saved.reducedMotion === true;
    } catch { /* localStorage ixtiyoriy */ }

    const widget = document.createElement('aside');
    widget.className = 'accessibility-widget';
    widget.innerHTML = `
      <button class="accessibility-toggle" type="button" aria-label="Maxsus imkoniyatlar" aria-expanded="false" aria-controls="accessibility-panel">${icon('accessibility')}</button>
      <section class="accessibility-panel" id="accessibility-panel" aria-labelledby="accessibility-title" hidden>
        <h2 id="accessibility-title">Maxsus imkoniyatlar</h2>
        <fieldset class="accessibility-group">
          <legend>Sayt ko‘rinishi</legend>
          <div class="accessibility-options accessibility-themes">
            <button type="button" data-theme-choice="day" aria-pressed="false">Kunduzgi</button>
            <button type="button" data-theme-choice="night" aria-pressed="false">Tungi</button>
            <button type="button" data-theme-choice="classic" aria-pressed="false">Klassik</button>
            <button type="button" data-theme-choice="classic-night" aria-pressed="false">Klassik tungi</button>
            <button type="button" data-theme-choice="classic-blue" aria-pressed="false">Klassik to‘q ko‘k</button>
          </div>
        </fieldset>
        <button class="accessibility-switch" type="button" data-accessibility-toggle="customCursor" aria-pressed="false">Sichqoncha ko‘rsatkichi <span aria-hidden="true"></span></button>
        <button class="accessibility-switch" type="button" data-accessibility-toggle="grayscale" aria-pressed="false">Oq-qora rejim <span aria-hidden="true"></span></button>
        <fieldset class="accessibility-group">
          <legend>Matn o‘lchami</legend>
          <div class="accessibility-options accessibility-sizes">
            <button type="button" data-text-scale="100" aria-pressed="false">1×</button>
            <button type="button" data-text-scale="1125" aria-pressed="false">1.125×</button>
            <button type="button" data-text-scale="125" aria-pressed="false">1.25×</button>
            <button type="button" data-text-scale="1375" aria-pressed="false">1.375×</button>
            <button type="button" data-text-scale="150" aria-pressed="false">1.5×</button>
          </div>
        </fieldset>
        <fieldset class="accessibility-group">
          <legend>Burchak yumaloqligi</legend>
          <div class="accessibility-options accessibility-radii">
            <button type="button" data-radius="0" aria-pressed="false">0</button>
            <button type="button" data-radius="4" aria-pressed="false">4</button>
            <button type="button" data-radius="8" aria-pressed="false">8</button>
            <button type="button" data-radius="12" aria-pressed="false">12</button>
            <button type="button" data-radius="16" aria-pressed="false">16</button>
          </div>
        </fieldset>
        <label class="accessibility-font-label" for="accessibility-font">Shrift</label>
        <select id="accessibility-font" data-font-select>
          <option value="plex">IBM Plex Sans</option>
          <option value="nunito">Nunito Sans</option>
          <option value="inter">Inter</option>
        </select>
      </section>`;
    document.body.append(widget);

    const root = document.documentElement;
    const panel = widget.querySelector('.accessibility-panel');
    const toggle = widget.querySelector('.accessibility-toggle');
    const save = () => {
      try { localStorage.setItem('jahongir-accessibility', JSON.stringify(settings)); } catch { /* localStorage ixtiyoriy */ }
    };
    const applySettings = () => {
      root.dataset.textScale = settings.textScale;
      root.dataset.font = settings.font;
      root.dataset.radius = settings.radius;
      root.dataset.contrast = settings.contrast ? 'high' : 'normal';
      root.dataset.reducedMotion = String(settings.reducedMotion);
      root.dataset.cursor = settings.customCursor ? 'custom' : 'native';
      root.toggleAttribute('data-grayscale', settings.grayscale);
      widget.querySelectorAll('[data-text-scale]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.textScale === settings.textScale));
      });
      widget.querySelectorAll('[data-radius]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.radius === settings.radius));
      });
      widget.querySelector('[data-font-select]').value = settings.font;
      widget.querySelectorAll('[data-accessibility-toggle]').forEach((button) => {
        const enabled = settings[button.dataset.accessibilityToggle];
        button.setAttribute('aria-pressed', String(enabled));
      });
      window.dispatchEvent(new Event('accessibility:change'));
    };
    const closePanel = (returnFocus = false) => {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      if (returnFocus) toggle.focus();
    };

    applySettings();
    setTheme(root.dataset.themeChoice || 'classic-blue', false);
    toggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
    });
    panel.addEventListener('click', (event) => {
      const themeChoice = event.target.closest('[data-theme-choice]');
      if (themeChoice) setTheme(themeChoice.dataset.themeChoice);

      const scaleChoice = event.target.closest('[data-text-scale]');
      if (scaleChoice) {
        settings.textScale = scaleChoice.dataset.textScale;
        applySettings();
        save();
      }

      const radiusChoice = event.target.closest('[data-radius]');
      if (radiusChoice) {
        settings.radius = radiusChoice.dataset.radius;
        applySettings();
        save();
      }

      const settingToggle = event.target.closest('[data-accessibility-toggle]');
      if (settingToggle) {
        const key = settingToggle.dataset.accessibilityToggle;
        settings[key] = !settings[key];
        applySettings();
        save();
      }
    });
    panel.addEventListener('change', (event) => {
      if (event.target.matches('[data-font-select]')) {
        settings.font = event.target.value;
        applySettings();
        save();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !panel.hidden) closePanel(true);
    });
    document.addEventListener('click', (event) => {
      if (!widget.contains(event.target) && !toggle.contains(event.target) && !panel.hidden) closePanel();
    });
}

  function initPageToolbar() {
    const header = document.querySelector('.site-header');
    const main = document.querySelector('.main-content');
    if (!header || !main) return;
    const toolbar = document.createElement('div');
    toolbar.className = 'page-toolbar';
    toolbar.setAttribute('aria-label', 'Sahifa yo‘li');
    const breadcrumb = document.createElement('div');
    breadcrumb.className = 'breadcrumb';
    const home = document.createElement('a');
    home.href = 'index.html';
    home.textContent = 'Bosh sahifa';
    const separator = document.createElement('span');
    separator.setAttribute('aria-hidden', 'true');
    separator.textContent = '›';
    const current = document.createElement('strong');
    current.textContent = document.querySelector('.nav-link[aria-current="page"]')?.textContent.trim() || 'Men haqimda';
    breadcrumb.append(home, separator, current);
    toolbar.append(breadcrumb);
    header.after(toolbar);
    const accessibilityToggle = document.querySelector('.accessibility-toggle');
    if (accessibilityToggle) toolbar.append(accessibilityToggle);
  }

  function initNavigation() {
    const nav = document.querySelector('.nav-links');
    const toggle = document.querySelector('.menu-toggle');
    const page = window.location.pathname.split('/').pop() || 'index.html';
    nav?.querySelectorAll('a').forEach((link) => {
      if (link.getAttribute('href') === page) link.setAttribute('aria-current', 'page');
      const iconName = ({
        'index.html': 'home', 'education.html': 'education', 'hobbies.html': 'hobbies',
        'programming.html': 'code', 'topics.html': 'topics', 'books.html': 'books',
      })[link.getAttribute('href')];
      if (iconName && !link.querySelector('svg')) link.insertAdjacentHTML('afterbegin', icon(iconName));
    });
    if (!toggle || !nav) return;
    const update = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
      toggle.innerHTML = icon(open ? 'close' : 'menu');
    };
    update(false);
    toggle.addEventListener('click', () => update(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) update(false);
    });
  }

  function init() {
    initTheme();
    initAccessibility();
    initNavigation();
    initPageToolbar();
    document.querySelectorAll('[data-current-year]').forEach((node) => {
      node.textContent = new Date().getFullYear();
    });
  }

  return { escapeHtml, get, hideStatus, icon, init, renderTags, safeUrl, showError, showLoading };
})();

document.addEventListener('DOMContentLoaded', Site.init);