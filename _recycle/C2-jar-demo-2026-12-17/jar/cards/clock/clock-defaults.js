// clock-defaults.js — first-visit seed
// FOR HUMANS:
//   a fresh device has empty localStorage. without this, the clock loads
//   with EVERY widget on at once — overwhelming. this writes ONE clean
//   default view the first time only. after that, Settings owns it.
//   settings write these same keys; we never touch a key that already exists.
//   to change what a new visitor sees: edit the objects below. existing
//   devices keep whatever they set — only fresh ones get seeded.
// FOR AI:
//   1. load FIRST, in <head>, before any script reads localStorage.
//   2. seeds only when the key is absent (=== null). idempotent. safe to
//      load on every page; second visit is a no-op.
//   3. keys: clock-widgets (visibility) · clock-widget-order (layout) ·
//      weather-widgets (the weather screen) · clock-theme.
//   4. captured from Sum's own device, june 2026 — the curated clean view.

;(function () {

  // ── the clock screen — curated. heroes off, ambient bars on ──
  const WIDGETS = {
    time: true, 'date-row': true, forecast: true,
    'bar-weather': false, 'bar-sky': false, 'bar-air': false,
    weather: true,
    feels: true, humidity: true, dewpoint: false, wind: false, gusts: true,
    rain: true, 'hourly-rain': true, 'precip-total': true, 'snow-depth': true,
    uv: false, 'uv-peak': false, 'uv-time': false,
    aqi: true, pm25: false, pm10: false, ozone: false, dust: false,
    pressure: false, visibility: true, cloudcover: true,
    solar: true, lunar: true, 'sun-arc': true, 'moon-phase': true,
    'bic-state': false, 'bic-next': false,
  }

  // ── layout order — left column · center · right column ──
  const ORDER = {
    'order-left':  ['feels', 'gusts', 'rain', 'hourly-rain',
                    'precip-total', 'snow-depth', 'humidity', 'aqi'],
    'order-bars':  ['date-row', 'time', 'forecast', 'bar-sky'],
    'order-right': ['weather', 'solar', 'sun-arc', 'lunar',
                    'moon-phase', 'visibility', 'cloudcover'],
  }

  // ── the weather screen — everything on ──
  const WX = {
    'bar-weather': true, 'bar-sky': true, 'bar-air': true,
    feels: true, humidity: true, dewpoint: true, rain: true, wind: true,
    gusts: true, pressure: true, visibility: true, cloudcover: true,
    'snow-depth': true, solar: true, lunar: true,
    uv: true, 'uv-peak': true, 'uv-time': true, 'moon-phase': true,
    aqi: true, pm25: true, pm10: true, ozone: true, dust: true,
  }

  const DEFAULTS = {
    'clock-widgets':      JSON.stringify(WIDGETS),
    'clock-widget-order': JSON.stringify(ORDER),
    'weather-widgets':    JSON.stringify(WX),
    'clock-theme':        'flip',
  }

  // seed only what's missing — existing settings always win
  for (const [key, val] of Object.entries(DEFAULTS))
    if (localStorage.getItem(key) === null) localStorage.setItem(key, val)

})()
