(() => {
  const validEffects = new Set(['snow', 'rain', 'storm', 'fog', 'cloudy', 'clear']);
  const params = new URLSearchParams(window.location.search);
  const requestedEffect = params.get('effect');
  const forcedEffect = validEffects.has(requestedEffect) ? requestedEffect : null;
  const refreshMs = window.SITE_CONFIG?.weatherRefreshMs || 900000;
  const mediaReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let enabled = true;
  let city = 'tashkent';
  let weather = null;
  let effect = null;
  let canvas;
  let context;
  let frame = 0;
  let refreshTimer;
  let lastFrame = 0;
  let lightningAt = 0;
  let lastUpdate = 0;
  let particles = [];

  const reducedMotion = () => Boolean(mediaReducedMotion?.matches || document.documentElement.dataset.reducedMotion === 'true');
  const particleCount = (intensity) => {
    const base = ({ light: 34, moderate: 72, heavy: 118 })[intensity] || 48;
    return Math.max(12, Math.round(base * (window.innerWidth < 600 ? .48 : 1)));
  };
  const random = (min, max) => min + Math.random() * (max - min);
  const makeParticle = (kind, initial = false) => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    return {
      x: random(0, width), y: initial ? random(0, height) : random(-height * .2, -8),
      size: random(kind === 'snow' ? 1.2 : 1, kind === 'snow' ? 4 : 2.5),
      speed: random(kind === 'snow' ? .35 : 5, kind === 'snow' ? 1.45 : 11),
      drift: random(-.45, .45), sway: random(0, Math.PI * 2),
      glyph: Math.random() > .83 ? '❄' : '', opacity: random(.28, .9),
    };
  };
  const ensureCanvas = () => {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'weather-effects-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    context = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize, { passive: true });
  };
  const resize = () => {
    if (!canvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (effect) resetParticles(true);
  };
  const resetParticles = (initial = false) => {
    if (!effect || !canvas) return;
    const count = effect === 'snow' || effect === 'rain' || effect === 'storm' || effect === 'fog' || effect === 'cloudy'
      ? particleCount(weather?.intensity)
      : particleCount('light');
    particles = Array.from({ length: count }, () => makeParticle(effect, initial));
  };
  const sendUpdate = (error = false) => {
    const temperature = weather?.current?.temperature;
    window.dispatchEvent(new CustomEvent('weather:update', {
      detail: {
        temperature: typeof temperature === 'number' && Number.isFinite(temperature) ? temperature : null,
        cityName: weather?.city?.name || null,
        effect,
        error,
      },
    }));
  };
  const clearWeather = () => {
    effect = null;
    weather = null;
    document.documentElement.removeAttribute('data-weather-effect');
    document.body.classList.remove('weather-snow');
    document.querySelectorAll('.weather-snow-covered').forEach((element) => element.classList.remove('weather-snow-covered'));
    particles = [];
    if (context && canvas) context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const applyWeather = () => {
    if (!enabled) {
      clearWeather();
      return;
    }
    effect = forcedEffect || weather?.effect || null;
    if (!validEffects.has(effect)) {
      clearWeather();
      sendUpdate(false);
      return;
    }
    ensureCanvas();
    document.documentElement.dataset.weatherEffect = effect;
    document.body.classList.toggle('weather-snow', effect === 'snow');
    document.querySelectorAll('.card, .hero, .tag, .button-link, button, .accessibility-panel, .accessibility-panel select, input, select')
      .forEach((element) => element.classList.toggle('weather-snow-covered', effect === 'snow'));
    resetParticles(true);
    sendUpdate(false);
    runAnimation();
  };
  const clearCanvas = () => context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const drawSnow = (time, wind) => {
    particles.forEach((particle) => {
      particle.y += particle.speed;
      particle.x += Math.sin(time / 900 + particle.sway) * .45 + wind;
      if (particle.y > window.innerHeight + 8) Object.assign(particle, makeParticle('snow'));
      if (particle.x < -8) particle.x = window.innerWidth + 8;
      if (particle.x > window.innerWidth + 8) particle.x = -8;
      context.globalAlpha = particle.opacity;
      if (particle.glyph) {
        context.font = `${Math.max(9, particle.size * 5)}px sans-serif`;
        context.fillText(particle.glyph, particle.x, particle.y);
      } else {
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }
    });
    context.globalAlpha = 1;
  };
  const drawRain = (wind, storm) => {
    const angle = Math.min(1.05, wind * .12);
    particles.forEach((particle) => {
      particle.y += particle.speed;
      particle.x += Math.tan(angle) * particle.speed * .55;
      if (particle.y > window.innerHeight - 4) {
        context.globalAlpha = .3;
        context.beginPath();
        context.ellipse(particle.x, window.innerHeight - 2, particle.size * 1.7, 1, 0, 0, Math.PI * 2);
        context.stroke();
        Object.assign(particle, makeParticle('rain'));
      }
      context.globalAlpha = particle.opacity * (storm ? .72 : .5);
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(particle.x - angle * 9, particle.y + (storm ? 18 : 12));
      context.stroke();
    });
    context.globalAlpha = 1;
  };
  const drawFog = (time, clouds = false) => {
    const height = window.innerHeight;
    const layers = clouds ? Math.max(5, Math.round(particles.length / 7)) : 5;
    for (let index = 0; index < layers; index += 1) {
      const x = ((time * (clouds ? .008 : .003) + index * 257) % (window.innerWidth + 500)) - 250;
      const y = height * (.15 + (index % 5) * .15);
      const radius = clouds ? 110 : 220;
      const gradient = context.createRadialGradient(x, y, 10, x, y, radius);
      gradient.addColorStop(0, clouds ? 'rgba(204, 224, 233, .09)' : 'rgba(192, 211, 222, .11)');
      gradient.addColorStop(1, 'rgba(192, 211, 222, 0)');
      context.fillStyle = gradient;
      context.fillRect(x - radius, y - radius / 2, radius * 2, radius);
    }
  };
  const drawClear = (time) => {
    if (weather?.isDay) {
      const glow = context.createRadialGradient(window.innerWidth * .82, 0, 10, window.innerWidth * .82, 0, window.innerWidth * .6);
      glow.addColorStop(0, 'rgba(255, 214, 125, .12)');
      glow.addColorStop(1, 'rgba(255, 214, 125, 0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, window.innerWidth, window.innerHeight);
      return;
    }
    particles.forEach((star, index) => {
      context.globalAlpha = reducedMotion() ? .6 : .3 + (Math.sin(time / 700 + index) + 1) * .3;
      context.beginPath();
      context.arc(star.x, star.y, star.size * .6, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  };
  const draw = (time) => {
    clearCanvas();
    const wind = Math.min(30, Number(weather?.current?.windSpeed) || 0) / 10;
    context.fillStyle = effect === 'clear' && !weather?.isDay ? 'rgba(248, 250, 252, .9)' : 'rgba(226, 242, 249, .85)';
    context.strokeStyle = 'rgba(184, 218, 234, .72)';
    if (effect === 'snow') drawSnow(time, wind);
    if (effect === 'rain') drawRain(wind, false);
    if (effect === 'storm') {
      drawRain(wind * 1.6, true);
      if (!reducedMotion() && time > lightningAt) {
        if (Math.random() > .45) {
          context.fillStyle = 'rgba(210, 230, 255, .13)';
          context.fillRect(0, 0, window.innerWidth, window.innerHeight);
        }
        lightningAt = time + random(5500, 12500);
      }
    }
    if (effect === 'fog') drawFog(time);
    if (effect === 'cloudy') drawFog(time, true);
    if (effect === 'clear') drawClear(time);
  };
  const runAnimation = () => {
    if (!effect || document.hidden || !canvas) return;
    if (reducedMotion()) {
      draw(0);
      cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    if (frame) return;
    const animate = (time) => {
      if (!effect || document.hidden) {
        frame = 0;
        return;
      }
      if (time - lastFrame > 30) {
        draw(time);
        lastFrame = time;
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
  };
  const loadWeather = async () => {
    if (!enabled) return;
    try {
      weather = await Site.get(`/weather?city=${encodeURIComponent(city)}`);
      lastUpdate = Date.now();
      applyWeather();
    } catch {
      if (forcedEffect) {
        applyWeather();
        sendUpdate(true);
      }
      else {
        clearWeather();
        sendUpdate(true);
      }
    }
  };
  const configure = (options = {}) => {
    if (typeof options.enabled === 'boolean') enabled = options.enabled;
    if (typeof options.city === 'string' && options.city) city = options.city;
    clearInterval(refreshTimer);
    if (!enabled) {
      clearWeather();
      sendUpdate(false);
      return;
    }
    refreshTimer = window.setInterval(() => {
      if (Date.now() - lastUpdate >= refreshMs) loadWeather();
    }, refreshMs);
    if (forcedEffect) applyWeather();
    loadWeather();
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      if (Date.now() - lastUpdate >= refreshMs) loadWeather();
      runAnimation();
    }
  });
  window.addEventListener('resize', () => {
    if (effect) runAnimation();
  }, { passive: true });
  window.addEventListener('accessibility:change', runAnimation);
  mediaReducedMotion?.addEventListener?.('change', runAnimation);
  window.WeatherEffects = { configure };
})();