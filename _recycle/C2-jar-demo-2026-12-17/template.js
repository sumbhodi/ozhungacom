/* template.js — zoom wiring for 3-column template
   ═══════════════════════════════════════════════
   - injects #zoom-ctrl below #bottom-bar
   - scales #wrap as one piece via --page-zoom
   - no theme switcher
   - auto-hides with nav tabs via hidden class
   ─────────────────────────────────────────────── */

;(function () {

  // ── init nav grid ──────────────────────────────

  initNav({
    cols: 1, rows: 1,
    canvas: document.getElementById('canvas')
  })

  NAV.goTo(0, 0)

  // ── zoom ───────────────────────────────────────

  var zoom = 1.0
  var wrap = document.getElementById('wrap')
  var STEP = 0.1
  var MIN  = 0.5
  var MAX  = 2.0

  function setZoom(v) {
    zoom = Math.min(MAX, Math.max(MIN, +v.toFixed(1)))
    wrap.style.setProperty('--page-zoom', zoom)
    document.getElementById('zoom-val').textContent = zoom.toFixed(1)
  }

  // ── build zoom control ─────────────────────────

  var ctrl = document.createElement('div')
  ctrl.id = 'zoom-ctrl'
  ctrl.innerHTML =
    '<button id="zoom-m">−</button>' +
    '<span id="zoom-val">1.0</span>' +
    '<button id="zoom-p">+</button>'

  document.getElementById('bottom-bar').insertAdjacentElement('afterend', ctrl)

  document.getElementById('zoom-m').addEventListener('click', function () {
    setZoom(zoom - STEP)
  })
  document.getElementById('zoom-p').addEventListener('click', function () {
    setZoom(zoom + STEP)
  })

  // ── auto-hide zoom-ctrl with nav tabs ──────────
  //    watches nav-d (the tab nearest zoom-ctrl)
  //    mirrors its hidden class

  var navD = document.getElementById('nav-d')
  if (navD) {
    var mo = new MutationObserver(function () {
      ctrl.classList.toggle('hidden', navD.classList.contains('hidden'))
    })
    mo.observe(navD, { attributes: true, attributeFilter: ['class'] })
    ctrl.classList.add('hidden')
  }

})()
