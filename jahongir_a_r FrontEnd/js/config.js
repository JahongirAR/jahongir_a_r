window.SITE_CONFIG = Object.freeze({
  apiBaseUrl: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8080/api'
    : '/api',
  weatherRefreshMs: 15 * 60 * 1000,
});