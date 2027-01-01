document.addEventListener('DOMContentLoaded', initHomeWeather);

function initHomeWeather() {
  const status = document.getElementById('home-weather-status');
  const citySelect = document.getElementById('home-weather-city');
  if (!status || !citySelect) return;

  let city = citySelect.value || 'tashkent';
  citySelect.addEventListener('change', () => {
    city = citySelect.value;
    loadHomeWeather();
  });
  loadCities();

  async function loadCities() {
    try {
      const cities = await Site.get('/cities');
      if (!Array.isArray(cities) || !cities.length) {
        throw new Error('Shaharlar ro‘yxati bo‘sh.');
      }
      citySelect.replaceChildren(...cities.map((item) => {
        const option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.name;
        return option;
      }));
      if (!cities.some((item) => item.id === city)) city = cities[0].id;
      citySelect.value = city;
      await loadHomeWeather();
    } catch {
      Site.showError(status, loadCities, 'Shaharlar ro‘yxatini yuklab bo‘lmadi.');
    }
  }

  async function loadHomeWeather() {
    Site.showLoading(status, `${citySelect.selectedOptions[0]?.textContent || city} ob-havosi yuklanmoqda…`);
    try {
      const weather = await Site.get(`/weather?city=${encodeURIComponent(city)}`);
      renderHomeWeather(weather);
      Site.hideStatus(status);
    } catch {
      Site.showError(status, loadHomeWeather, 'Ob-havo ma’lumoti hozircha mavjud emas. Birozdan keyin qayta urinib ko‘ring.');
    }
  }

  function renderHomeWeather(weather) {
    const current = weather.current;
    const currentPanel = document.getElementById('home-weather-current');
    currentPanel.hidden = false;
    document.getElementById('home-weather-temperature').textContent = formatTemperature(current.temperature);
    document.getElementById('home-weather-condition').textContent = describeWeather(weather.effect, weather.intensity);
    document.getElementById('home-weather-updated').textContent = `Yangilangan: ${formatUpdated(weather.updatedAt)}`;
    document.getElementById('home-weather-feels-like').textContent = formatTemperature(current.feelsLike);
    document.getElementById('home-weather-humidity').textContent = `${current.humidity}%`;
    document.getElementById('home-weather-wind').textContent = `${formatNumber(current.windSpeed)} km/soat`;
    document.getElementById('home-weather-day').textContent = weather.isDay ? 'Kunduz' : 'Tun';

    const forecast = document.getElementById('home-weather-forecast');
    forecast.replaceChildren();
    (Array.isArray(weather.daily) ? weather.daily : []).forEach((day) => {
      const item = document.createElement('article');
      item.className = 'weather-day';
      const date = document.createElement('h3');
      date.textContent = formatDate(day.date);
      const effect = document.createElement('p');
      effect.textContent = describeWeatherCode(day.weatherCode);
      const temperatures = document.createElement('p');
      temperatures.className = 'weather-day-temperatures';
      temperatures.textContent = `${formatTemperature(day.max)} / ${formatTemperature(day.min)}`;
      const precipitation = document.createElement('small');
      precipitation.textContent = `Yog‘ingarchilik: ${day.precipitationProbability}%`;
      item.append(date, effect, temperatures, precipitation);
      forecast.append(item);
    });
  }
}

function formatTemperature(value) {
  return Number.isFinite(value) ? `${Math.round(value)}°` : '—';
}

function formatNumber(value) {
  return Number.isFinite(value) ? new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 1 }).format(value) : '—';
}

function formatDate(value) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('uz-UZ', { weekday: 'short', day: 'numeric', month: 'short' }).format(date);
}

function formatUpdated(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'vaqt ko‘rsatilmagan'
    : new Intl.DateTimeFormat('uz-UZ', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }).format(date);
}

function describeWeather(effect, intensity) {
  const descriptions = {
    clear: 'Ochiq havo',
    cloudy: 'Bulutli',
    fog: 'Tuman',
    rain: 'Yomg‘ir',
    snow: 'Qor',
    storm: 'Momaqaldiroq',
  };
  const strengths = { light: 'yengil', moderate: 'o‘rtacha', heavy: 'kuchli' };
  const label = descriptions[effect] || 'Ob-havo';
  return ['rain', 'snow', 'storm'].includes(effect) && strengths[intensity]
    ? `${label} · ${strengths[intensity]}`
    : label;
}

function describeWeatherCode(code) {
  if ([0, 1].includes(code)) return 'Ochiq';
  if ([2, 3].includes(code)) return 'Bulutli';
  if ([45, 48].includes(code)) return 'Tuman';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Yomg‘ir';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Qor';
  if ([95, 96, 99].includes(code)) return 'Momaqaldiroq';
  return 'O‘zgaruvchan';
}
