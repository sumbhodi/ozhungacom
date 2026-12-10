// climate.js — window.OZ_CLIMATE · the per-prompt weather log. THE TAIL THAT LIVES AFTER THE CONVO:
// every prompt (from ai or human) gets stamped ONCE with the clock's time · location · weather — all
// pulled from OZ_CLOCK, never a fetch (the clock's law: never block a turn). it's a changelog of
// WHERE + WHEN, by prompt. scrubbed to {loc, t, wx} it carries no user and no words — just a reading at
// a place + time, so it FEDERATES: strip the person, keep the weather → every user's local pull, one
// global live twin (toto's world-weather map · toto-trois' micro-local channel · a goldmine for the
// people who study climate). data, not surveillance — the only shape that leaves the device is anonymous.
(function () {
  if (window.OZ_CLIMATE) return
  const KEY = 'toto_climate_log', CAP = 1000   // a rolling local log; the device keeps the last CAP prompts
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch (_) { return [] } }
  const save = l => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(-CAP))) } catch (_) {} }

  // stamp ONE prompt. src = where it came from: 'human' (typed) or 'ai' (a bot — e.g. toto conferring).
  // THE NOW, ONLY. log what a meteorologist CAN'T recompute from lat/lon + date: the measured reading here,
  // this minute. SKIP the calculable (sunrise/sunset, moon phase, the uv-peak curve) and the forecast (7-day) —
  // those are a widget-pull away, never a log row, never a web search. that's what makes the federated set
  // gold: un-calculable ground truth. current conditions + uv-now + particulates + visibility. no feels-like.
  function log(src) {
    const c = window.OZ_CLOCK
    const wx  = (c && c.weather()) || null
    const air = (c && c.air && c.air()) || null
    let loc = null
    try {
      const g = JSON.parse(localStorage.getItem('oz_geo_manual') || localStorage.getItem('oz_geo') || 'null')
      if (g && g.lat != null) loc = { lat: g.lat, lon: g.lon }   // coarse lat/lon — no city name, no user
    } catch (_) {}
    const e = {
      t: Date.now(),                                        // machine time — sortable, dedup-able
      when: (c && c.now()) || new Date().toLocaleString(),  // the human label ("almost 3, Mon")
      src: src || 'human',                                  // ai or human — the prompt's origin
      loc,
      now: wx  ? { temp: wx.temp, code: wx.code, desc: wx.desc, humidity: wx.humidity, wind: wx.wind, pressure: wx.pressure, vis: wx.vis } : null,
      air: air ? { uv: air.uv, aqi: air.aqi, pm25: air.pm25, pm10: air.pm10, ozone: air.ozone } : null,
    }
    const l = load(); l.push(e); save(l); return e
  }

  // the FEDERATED view — the only shape that ever leaves the device: location + time + reading, nothing else.
  // no src, no order, no words. a weather data-point at a place + time, anonymized. this is what a region's
  // users pool into the live twin. (the local feed() keeps src for the changelog; it never travels.)
  const federated = () => load().map(e => ({ loc: e.loc, t: e.t, now: e.now, air: e.air })).filter(e => e.loc && (e.now || e.air))
  const feed  = () => load()           // the local changelog, with src — stays on the device
  const clear = () => save([])
  window.OZ_CLIMATE = { log, feed, federated, clear }
})()
