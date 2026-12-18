// geo.js — one IP-based location chain (the default "where am I")
// FOR HUMANS:
//   roughly where is this device, by its IP? this is the starting
//   location when the user hasn't pinned one. free, keyless, and it
//   never makes the clock wait. ipapi.co → ipwho.is → Salt Lake City.
//   (the precise "detect my location" button is a different thing —
//    lb-location.js, which asks the browser for GPS permission.)
// FOR AI:
//   1. window.geo.coords() → [lat, lon], returned SYNC, always.
//      fresh cache → real coords. no cache → SLC now, refresh in the
//      background for next call. the weather never blocks on a geo API.
//   2. cache: localStorage 'geo-cache' { lat, lon, ts }, 24h.
//   3. all providers are HTTPS — ip-api.com's free tier 403s on https,
//      and http would be mixed-content once this deploys.
//   4. replaced 3 copies of this (clock.html, clock-retro, here). june 2026.

window.geo = (function () {

  const SLC = [40.76, -111.89]          // the honest default
  const KEY = 'geo-cache'
  const TTL = 24 * 60 * 60 * 1000
  const PROVIDERS = ['https://ipapi.co/json/', 'https://ipwho.is/']

  let _pending = null

  // ── background refresh — never awaited by a caller ──
  function _refresh() {
    if (_pending) return
    _pending = (async () => {
      for (const url of PROVIDERS) {
        try {
          const ctrl = new AbortController()
          const tid  = setTimeout(() => ctrl.abort(), 3000)
          const g    = await fetch(url, { signal: ctrl.signal }).then(r => r.json())
          clearTimeout(tid)
          if (g.latitude) {
            localStorage.setItem(KEY, JSON.stringify(
              { lat: g.latitude, lon: g.longitude, ts: Date.now() }))
            return
          }
        } catch {}
      }
    })().finally(() => { _pending = null })
  }

  // ── coords() → [lat, lon] now. cached if fresh, else SLC + refresh ──
  function coords() {
    try {
      const c = JSON.parse(localStorage.getItem(KEY) || 'null')
      if (c && Date.now() - c.ts < TTL) return [c.lat, c.lon]
    } catch {}

    _refresh()
    return SLC
  }

  return { coords }

})()
