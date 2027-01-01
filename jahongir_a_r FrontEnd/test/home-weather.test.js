const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const sourcePath = path.join(__dirname, '..', 'js', 'home-weather.js');
const source = fs.readFileSync(sourcePath, 'utf8');
const browserContext = vm.createContext({
  document: { addEventListener() {} },
});
vm.runInContext(source, browserContext, { filename: sourcePath });

test('formats finite temperatures and safely handles missing readings', () => {
  assert.equal(browserContext.formatTemperature(-2.2), '-2°');
  assert.equal(browserContext.formatTemperature(0), '0°');
  assert.equal(browserContext.formatTemperature(Number.NaN), '—');
  assert.equal(browserContext.formatTemperature(null), '—');
});

test('maps current weather effect and intensity to Uzbek labels', () => {
  assert.equal(browserContext.describeWeather('clear', 'moderate'), 'Ochiq havo');
  assert.equal(browserContext.describeWeather('cloudy', 'moderate'), 'Bulutli');
  assert.equal(browserContext.describeWeather('fog', 'moderate'), 'Tuman');
  assert.equal(browserContext.describeWeather('rain', 'heavy'), 'Yomg‘ir · kuchli');
  assert.equal(browserContext.describeWeather('snow', 'light'), 'Qor · yengil');
  assert.equal(browserContext.describeWeather('storm', 'moderate'), 'Momaqaldiroq · o‘rtacha');
  assert.equal(browserContext.describeWeather('unknown', 'heavy'), 'Ob-havo');
});

test('maps supported Open-Meteo forecast codes to readable conditions', () => {
  assert.equal(browserContext.describeWeatherCode(0), 'Ochiq');
  assert.equal(browserContext.describeWeatherCode(3), 'Bulutli');
  assert.equal(browserContext.describeWeatherCode(48), 'Tuman');
  assert.equal(browserContext.describeWeatherCode(61), 'Yomg‘ir');
  assert.equal(browserContext.describeWeatherCode(73), 'Qor');
  assert.equal(browserContext.describeWeatherCode(95), 'Momaqaldiroq');
  assert.equal(browserContext.describeWeatherCode(999), 'O‘zgaruvchan');
});

test('formats forecast dates and preserves invalid values without throwing', () => {
  assert.equal(browserContext.formatDate('not-a-date'), 'not-a-date');
  assert.notEqual(browserContext.formatDate('2027-01-01'), '2027-01-01');
});

test('formats update timestamps and labels invalid timestamps', () => {
  assert.equal(browserContext.formatUpdated('not-a-timestamp'), 'vaqt ko‘rsatilmagan');
  assert.notEqual(browserContext.formatUpdated('2027-01-01T07:00:00Z'), 'vaqt ko‘rsatilmagan');
});
