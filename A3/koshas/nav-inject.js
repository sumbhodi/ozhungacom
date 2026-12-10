// nav-inject.js — drop one <script src="nav-inject.js"></script> in any Koshas page
// adds ⊞ + ← grid nav without touching page layout

// load html2canvas in background so it's ready when ⊞ is clicked
var s = document.createElement('script')
s.src = '../../nav/html2canvas.min.js'
document.head.appendChild(s)

// the access layer, shared with every grid cell — 29 Nov 2026 (Jaims's a11y pass).
// names the ← ⊞ − + buttons, gives the ring diagram and the side labels a keyboard.
var a11 = document.createElement('script')
a11.src = '../../nav/a11y.js'
document.head.appendChild(a11)

;(function () {

  // ── inject only the button styles — no body/overflow rules ──
  var style = document.createElement('style')
  style.textContent = `
    .nav-injected {
      position: fixed; z-index: 1000;
      display: flex; align-items: center; justify-content: center;
      background: rgba(10,10,20,0.65);
      color: #fff; border: 1px solid rgba(255,255,255,0.3);
      cursor: pointer; font-size: 15px;
      transition: opacity 0.15s;
    }
    .nav-injected.off { opacity: 0; pointer-events: none; }
    #ni-nav-l {
      left: 0; top: 50%; transform: translateY(-50%);
      width: 22px; height: 72px;
      border-left: none; border-radius: 0 8px 8px 0;
    }
    #ni-btn-zoom {
      bottom: 24px; right: 24px;
      width: 38px; height: 38px; border-radius: 50%;
      background: transparent;
    }
    #ni-zoom-m {
      bottom: 72px; right: 24px;
      width: 38px; height: 38px; border-radius: 50%;
    }
    #ni-zoom-p {
      bottom: 118px; right: 24px;
      width: 38px; height: 38px; border-radius: 50%;
    }
  `
  document.head.appendChild(style)

  // ── inject ← and ⊞ only — no up/down/right (Koshas has its own) ──
  var btnLeft = document.createElement('button')
  btnLeft.className = 'nav-injected'
  btnLeft.id = 'ni-nav-l'
  btnLeft.textContent = '←'
  document.body.appendChild(btnLeft)

  var btnZoom = document.createElement('button')
  btnZoom.className = 'nav-injected'
  btnZoom.id = 'ni-btn-zoom'
  btnZoom.textContent = '⊞'
  document.body.appendChild(btnZoom)

  var btnZoomM = document.createElement('button')
  btnZoomM.className = 'nav-injected'
  btnZoomM.id = 'ni-zoom-m'
  btnZoomM.textContent = '−'
  document.body.appendChild(btnZoomM)

  var btnZoomP = document.createElement('button')
  btnZoomP.className = 'nav-injected'
  btnZoomP.id = 'ni-zoom-p'
  btnZoomP.textContent = '+'
  document.body.appendChild(btnZoomP)

  // ── zoom ─────────────────────────────────────────────
  var zoomVal = 1.0
  function applyZoom(v) {
    zoomVal = Math.min(2.0, Math.max(0.5, +v.toFixed(1)))
    document.body.style.zoom = zoomVal
  }
  btnZoomM.addEventListener('click', function () { applyZoom(zoomVal - 0.1) })
  btnZoomP.addEventListener('click', function () { applyZoom(zoomVal + 0.1) })

  // ── wire navigation ──────────────────────────────────
  var grid = sessionStorage.getItem('grid') || '../../3x3.html'

  btnLeft.addEventListener('click', function () { location = '../../B2/index.html' })
  btnZoom.addEventListener('click', function () {
    var dest = grid
    if (window.html2canvas) {
      btnLeft.style.visibility = 'hidden'
      btnZoom.style.visibility = 'hidden'
      html2canvas(document.body, { useCORS: true, scale: 0.25, logging: false })
        .then(function (c) { localStorage.setItem('thumb_C2', c.toDataURL('image/jpeg', 0.7)) })
        .catch(function () {})
        .finally(function () { location = dest })
    } else {
      location = dest
    }
  })

})()
