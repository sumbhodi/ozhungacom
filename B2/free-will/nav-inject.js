// nav-inject.js — drop <script src="nav-inject.js"></script> in any page in this folder
// injects full nav (tabs + ⊞ + zoom + thumbnail) reading config from sessionStorage

(function () {

  // ── load nav.css ──────────────────────────────────────
  var link = document.createElement('link')
  link.rel = 'stylesheet'; link.href = '../../nav/nav.css'
  document.head.appendChild(link)

  // ── inject nav buttons ────────────────────────────────
  ;['nav-u','nav-d','nav-l','nav-r'].forEach(function (id) {
    var btn = document.createElement('button')
    btn.className = 'nav'; btn.id = id
    btn.textContent = { 'nav-u':'↑','nav-d':'↓','nav-l':'←','nav-r':'→' }[id]
    document.body.appendChild(btn)
  })
  var btnZoom = document.createElement('button')
  btnZoom.id = 'btn-zoom'; btnZoom.textContent = '⊞'
  document.body.appendChild(btnZoom)

  var zoomBar = document.createElement('div')
  zoomBar.id = 'zoom-bar'
  document.body.appendChild(zoomBar)

  // ── load nav.js then init ─────────────────────────────
  var s = document.createElement('script')
  s.src = '../../nav/nav.js'
  s.onload = function () {
    var _cfg = JSON.parse(sessionStorage.getItem('nav_config') || '{}')
    initNav({
      cols: 1, rows: 1,
      canvas: document.body,
      home:      _cfg.home      || '../../3x3.html',
      neighbors: _cfg.neighbors || {},
      thumb: { key: _cfg.thumbKey || 'thumb_B2', el: 'body', hide: ['#nav-u','#nav-d','#nav-l','#nav-r','#btn-zoom','#zoom-bar'] }
    })
    NAV.goTo(0, 0)
  }
  document.head.appendChild(s)

  // ── load html2canvas in background ───────────────────
  var h = document.createElement('script')
  h.src = '../../nav/html2canvas.min.js'
  document.head.appendChild(h)

})()
