document.addEventListener('DOMContentLoaded', initWeatherSettings);

function initWeatherSettings() {
  const panel = document.querySelector('.accessibility-panel');
  if (!panel) return;

  let saved = { enabled: true, city: 'tashkent' };
  try {
    saved = { ...saved, ...JSON.parse(localStorage.getItem('jahongir-weather-settings') || '{}') };
  } catch { /* localStorage ixtiyoriy */ }

  const section = document.createElement('section');
  section.className = 'weather-settings';
  section.innerHTML = `
    <button class="accessibility-switch weather-toggle" type="button" data-weather-toggle aria-pressed="${String(saved.enabled !== false)}">
      <div class="weather-toggle-copy"><strong>Ob-havo mosligi</strong><small>O‘zbekiston ob-havosiga mos effektlar</small></div><span class="weather-switch-mark" aria-hidden="true"></span>
    </button>
    <label class="accessibility-font-label" for="weather-city">Shahar</label>
    <select id="weather-city" data-weather-city aria-label="Ob-havo uchun shahar"><option value="tashkent">Toshkent</option></select>
    <p class="weather-reading" data-weather-reading role="status" aria-live="polite">Ob-havo ma’lumoti yuklanmoqda…</p>
    <p class="weather-source">Manba: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a></p>`;
  const appearance = panel.querySelector('.accessibility-group');
  appearance?.after(section);

  const toggle = section.querySelector('[data-weather-toggle]');
  const citySelect = section.querySelector('[data-weather-city]');
  const reading = section.querySelector('[data-weather-reading]');
  let city = typeof saved.city === 'string' && saved.city ? saved.city : 'tashkent';
  let enabled = saved.enabled !== false;

  const persist = () => {
    try { localStorage.setItem('jahongir-weather-settings', JSON.stringify({ enabled, city })); } catch { /* localStorage ixtiyoriy */ }
  };
  const updateToggle = () => {
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.setAttribute('aria-label', `Ob-havo effektlari ${enabled ? 'yoqilgan' : 'o‘chirilgan'}`);
    if (!enabled) {
      reading.textContent = 'Ob-havo effektlari o‘chirilgan.';
      reading.dataset.state = 'disabled';
    } else if (reading.dataset.state === 'disabled') {
      reading.textContent = 'Ob-havo ma’lumoti yuklanmoqda…';
      delete reading.dataset.state;
    }
  };
  const showWeather = (event) => {
    const { temperature, cityName, error } = event.detail || {};
    if (Number.isFinite(temperature)) {
      reading.textContent = `${cityName || citySelect.selectedOptions[0]?.textContent || city}: ${temperature.toLocaleString('uz-UZ', { maximumFractionDigits: 1 })}°C`;
      reading.dataset.state = 'ready';
    } else if (error) {
      reading.textContent = 'Ob-havo ma’lumoti vaqtincha mavjud emas.';
      reading.dataset.state = 'error';
    }
  };
  window.addEventListener('weather:update', showWeather);

  toggle.addEventListener('click', () => {
    enabled = !enabled;
    updateToggle();
    persist();
    window.WeatherEffects?.configure({ enabled, city });
  });
  citySelect.addEventListener('change', () => {
    city = citySelect.value;
    persist();
    window.WeatherEffects?.configure({ enabled, city });
  });
  updateToggle();

  Site.get('/cities').then((payload) => {
    const cities = Array.isArray(payload) ? payload : payload?.cities || payload?.data || [];
    const options = cities.map((item) => typeof item === 'string'
      ? { id: item, name: item }
      : { id: item?.id, name: item?.name })
      .filter((item) => typeof item.id === 'string' && item.id && typeof item.name === 'string' && item.name);
    if (!options.some((item) => item.id === city)) options.unshift({ id: city, name: city === 'tashkent' ? 'Toshkent' : city });
    citySelect.replaceChildren(...options.map((item) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.name;
      return option;
    }));
    citySelect.value = city;
  }).catch(() => {
    if (enabled) {
      reading.textContent = 'Shaharlar ro‘yxatini yuklab bo‘lmadi.';
      reading.dataset.state = 'error';
    }
  });

  window.WeatherEffects?.configure({ enabled, city });
}