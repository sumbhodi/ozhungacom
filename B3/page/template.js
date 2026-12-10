/* template.js — page wiring
   reads nav_config from sessionStorage (set by cell index.html)
   ═══════════════════════════════════════════════════════════ */

;(function () {

  var _cfg = JSON.parse(sessionStorage.getItem('nav_config') || '{}' )
  initNav({
    cols: 1, rows: 1,
    canvas: document.getElementById('canvas'),
    home:      _cfg.home      || '../../3x3.html',
    neighbors: _cfg.neighbors || {}
  })
  NAV.goTo(0, 0)

  // ── zoom ───────────────────────────────────────

  var zoom = 1.0
  var wrap = document.getElementById('wrap')
  var STEP = 0.1, MIN = 0.5, MAX = 2.0

  function setZoom(v) {
    zoom = Math.min(MAX, Math.max(MIN, +v.toFixed(1)))
    wrap.style.setProperty('--zoom', zoom)
  }

})()

