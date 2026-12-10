/*
  location.js — IP geolocation + manual location picker
  API:
    OZ_LOC.openPicker()    — show the picker modal
    OZ_LOC.set(str)        — save a custom location string
    OZ_LOC.get()           — return current location string
  updates .ozn-loc-city elements everywhere
*/

;(function () {
  var KEY      = 'ozn_location'
  var FALLBACK = 'SLC UT 84111'

  // ── display ──────────────────────────────────────────────
  function display(str) {
    document.querySelectorAll('.ozn-loc-city')
      .forEach(function (el) { el.textContent = str })
    window._OZ_LOC_VAL = str
  }

  function stored() {
    try { return JSON.parse(localStorage.getItem(KEY)) } catch (e) { return null }
  }

  function save(val) {
    localStorage.setItem(KEY, JSON.stringify({ val: val, ts: Date.now() }))
    display(val)
  }

  // ── init: use cache or fetch ──────────────────────────────
  var s = stored()
  if (s && s.val) {
    display(s.val)
    // still refresh silently if stale (> 1hr)
    if (Date.now() - s.ts > 3600000) silentFetch()
  } else {
    display(FALLBACK)
    silentFetch()
  }

  function silentFetch() {
    fetch('https://ipapi.co/json/')
      .then(function (r) { return r.json() })
      .then(function (d) {
        var val = [d.city, d.region_code, d.postal].filter(Boolean).join(' ')
        save(val || FALLBACK)
      })
      .catch(function () {/* stay with current */})
  }

  // ── picker modal ──────────────────────────────────────────
  var MODAL_ID = 'oz-loc-modal'

  function openPicker() {
    if (document.getElementById(MODAL_ID)) return

    var cur = (stored() || {}).val || FALLBACK

    // inject CSS once
    if (!document.getElementById('oz-loc-modal-css')) {
      var style = document.createElement('style')
      style.id  = 'oz-loc-modal-css'
      style.textContent = [
        '#oz-loc-modal{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding-top:70px;}',
        '#oz-loc-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(2px);}',
        '#oz-loc-box{position:relative;background:#111;border:1px solid #222;border-radius:.6rem;padding:1.5rem;width:360px;max-width:94vw;font-family:-apple-system,"Segoe UI",Arial,sans-serif;}',
        '#oz-loc-box h3{font-size:.85rem;font-weight:700;color:#f0ead8;margin-bottom:.25rem;letter-spacing:.04em;}',
        '#oz-loc-box p{font-size:.72rem;color:#555;margin-bottom:1rem;line-height:1.5;}',
        '#oz-loc-input{width:100%;background:#0a0a0a;border:1px solid #333;color:#f0ead8;padding:.6rem .75rem;border-radius:.3rem;font-size:.9rem;outline:none;margin-bottom:.75rem;}',
        '#oz-loc-input:focus{border-color:#c8a84b;}',
        '.oz-loc-btn{padding:.55rem 1rem;border-radius:.3rem;font-size:.78rem;font-weight:700;cursor:pointer;border:none;letter-spacing:.04em;transition:background .1s;}',
        '#oz-loc-detect{background:#1a1a1a;color:#c8a84b;border:1px solid #333;width:100%;margin-bottom:.5rem;}',
        '#oz-loc-detect:hover{background:#222;}',
        '#oz-loc-save{background:#c8a84b;color:#0a0a0a;}',
        '#oz-loc-save:hover{background:#dfc05f;}',
        '#oz-loc-cancel{background:transparent;color:#444;border:1px solid #1a1a1a;}',
        '#oz-loc-cancel:hover{color:#f0ead8;}',
        '.oz-loc-row{display:flex;gap:.5rem;margin-top:.25rem;}',
        '#oz-loc-status{font-size:.7rem;color:#555;margin-top:.5rem;min-height:1rem;font-style:italic;}',
      ].join('\n')
      document.head.appendChild(style)
    }

    var modal = document.createElement('div')
    modal.id  = MODAL_ID
    modal.innerHTML = [
      '<div id="oz-loc-backdrop"></div>',
      '<div id="oz-loc-box">',
      '  <h3>📍 Deliver to where?</h3>',
      '  <p>Enter a city, zip code, or neighborhood.<br>We\'ll remember it.</p>',
      '  <input id="oz-loc-input" type="text" placeholder="City, State ZIP" value="' + cur + '">',
      '  <button class="oz-loc-btn" id="oz-loc-detect">⊙ Use my current location</button>',
      '  <div class="oz-loc-row">',
      '    <button class="oz-loc-btn" id="oz-loc-save">Save</button>',
      '    <button class="oz-loc-btn" id="oz-loc-cancel">Cancel</button>',
      '  </div>',
      '  <div id="oz-loc-status"></div>',
      '</div>',
    ].join('\n')
    document.body.appendChild(modal)

    var input  = document.getElementById('oz-loc-input')
    var status = document.getElementById('oz-loc-status')
    input.focus()
    input.select()

    document.getElementById('oz-loc-backdrop').addEventListener('click', close)
    document.getElementById('oz-loc-cancel').addEventListener('click', close)

    document.getElementById('oz-loc-save').addEventListener('click', function () {
      var v = input.value.trim()
      if (!v) return
      save(v)
      close()
    })

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { document.getElementById('oz-loc-save').click() }
      if (e.key === 'Escape') close()
    })

    document.getElementById('oz-loc-detect').addEventListener('click', function () {
      status.textContent = 'Detecting…'
      if (!navigator.geolocation) {
        status.textContent = 'Geolocation not available. Enter manually.'
        return
      }
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var lat = pos.coords.latitude, lon = pos.coords.longitude
          fetch('https://ipapi.co/json/')
            .then(function(r){ return r.json() })
            .then(function(d){
              var val = [d.city, d.region_code, d.postal].filter(Boolean).join(' ')
              if (val) input.value = val
              status.textContent = 'Got it — press Save to confirm.'
            })
            .catch(function(){ status.textContent = 'Could not resolve. Enter manually.' })
        },
        function () {
          status.textContent = 'Location blocked. Enter manually.'
        }
      )
    })

    function close() {
      var m = document.getElementById(MODAL_ID)
      if (m) m.remove()
    }
  }

  // re-paint any .ozn-loc-city rendered AFTER init (B1 builds its buy-box
  // dynamically) — cheap + idempotent, covers every render timing
  function reDisplay () { display((stored() || {}).val || FALLBACK) }
  document.addEventListener('DOMContentLoaded', reDisplay)
  window.addEventListener('load', reDisplay)
  setTimeout(reDisplay, 400)

  window.OZ_LOC = {
    openPicker: openPicker,
    set: save,
    get: function () { return (stored() || {}).val || FALLBACK },
    refresh: reDisplay
  }
})()
