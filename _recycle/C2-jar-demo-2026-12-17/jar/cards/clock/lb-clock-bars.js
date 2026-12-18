// lb-clock-bars.js — hero bars for clock.html
// FOR HUMANS: bridges clock.html fetch data → weather hero render files.
//   same render code as weather.html — literally the same files.
//   builds window.WX from window.clockBars after each clock fetch.
//   then calls renderHero / renderSkyHero / renderAirHero.
// FOR AI:
//   1. reads window.clockBars (populated by clock.html fetch functions)
//   2. builds window.WX to match what lb-weather-*.js expects
//   3. calls renderHero, renderSkyHero, renderAirHero (from weather render files)
//   4. WX_ICON + WX_DESC come from wx-icons.js (one shared, complete table)
//   5. window.renderClockBars — called by clock.html after each fetch
//
// ── notes for refactor ────────────────────────────────────────
// cardData: stub — no expand detail on clock hero bars for now.
//   at refactor: wire up full cardData if expand is wanted on clock.
// ─────────────────────────────────────────────────────────────

;(function() {

  // weather-code tables → wx-icons.js (one source, complete WMO set).
  // wx-icons.js loads first on clock.html. (this was a 4th drifted copy.)
  const WX_ICON = window.WX_ICON
  const WX_DESC = window.WX_DESC

  // ── cwEnabled — reads clock-widgets from localStorage ─────

  function cwEnabled(widget) {
    let cw = {}
    try { cw = JSON.parse(localStorage.getItem('clock-widgets') || '{}') } catch {}
    return cw[widget] !== false
  }

  // ── build window.WX from clockBars data ───────────────────

  function buildWX() {
    const b = window.clockBars || {}
    const w = b.weather || {}
    const s = b.sky     || {}
    const a = b.air     || {}

    // D matches the shape lb-weather-*.js expects
    const D = {
      temp:       w.temp,
      code:       w.code,
      feels:      w.feels,
      humidity:   w.humidity,
      dewpoint:   w.dewpoint,
      wind:       w.wind,
      windGusts:  w.windGusts,
      pressure:   w.pressure,
      rain:       w.rain,
      cloudcover: w.cloudcover,
      visibility: w.visibility,
      uv:         a.uv   ?? w.uv,
      uvPeakVal:  w.uvPeakVal,
      uvPeakHour: w.uvPeakHour,
      snowNow:    w.snowNow,
      aqi:        a.aqi,
      pm25:       a.pm25,
      pm10:       a.pm10,
      ozone:      a.ozone,
      dust:       a.dust,
      sunrise:    s.sunrise,
      sunset:     s.sunset,
      moonRise:   s.moonRise,
      moonSet:    s.moonSet,
    }

    window.WX = {
      D,
      enabled:  cwEnabled,
      rt:       v => Math.round(v),
      r1:       v => Math.round(v * 10) / 10,
      WX_ICON,
      WX_DESC,
      // cardData stub — expand panels not wired on clock for now
      cardData: () => null,
    }
  }

  // ── renderClockBars — called after each clock fetch ───────

  window.renderClockBars = function renderClockBars() {
    buildWX()
    if (typeof window.renderHero     === 'function') window.renderHero()
    if (typeof window.renderSkyHero  === 'function') window.renderSkyHero()
    if (typeof window.renderAirHero  === 'function') window.renderAirHero()
  }

})()
