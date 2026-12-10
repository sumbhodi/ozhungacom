// nav-inject.js — ONE file for ALL cells
// drop this anywhere in your page:
//   <script src="../../nav/nav-inject.js"></script>
//
// it figures out its own location, loads everything it needs,
// reads nav_config from sessionStorage, and injects full nav.

(function () {

  // ── where this file lives ─────────────────────────────
  var base = document.currentScript.src.replace(/\/[^\/]+$/, '/')
  // base = "http://localhost:3041/nav/"

  // ── load nav.css then restore scroll ─────────────────
  var link = document.createElement('link')
  link.rel = 'stylesheet'; link.href = base + 'nav.css'
  document.head.appendChild(link)

  var scrollFix = document.createElement('style')
  scrollFix.textContent = 'body { height: auto; overflow-y: auto; }'
  document.head.appendChild(scrollFix)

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

  // ── load html2canvas in background ───────────────────
  var h = document.createElement('script')
  h.src = base + 'html2canvas.min.js'
  document.head.appendChild(h)

  // ── load "the weigh" — sign-in badge + bouncer, every page ──
  var g = document.createElement('script')
  g.src = base + 'join-gate.js'
  document.head.appendChild(g)

  // ── load the access layer — names, keyboard, focus ring, still-motion ──
  //   29 Nov 2026 (Jaims: "start a11y pass of ozhunga"). one home: nav/a11y.js.
  //   it adds around the art and changes nothing a mouse user sees.
  var a11 = document.createElement('script')
  a11.src = base + 'a11y.js'
  document.head.appendChild(a11)

  // ── load nav.js then init ─────────────────────────────
  var s = document.createElement('script')
  s.src = base + 'nav.js'
  s.onload = function () {
    var _cfg = JSON.parse(sessionStorage.getItem('nav_config') || '{}')
    initNav({
      cols: 1, rows: 1,
      canvas: document.body,
      home:      _cfg.home      || '../../3x3.html',
      neighbors: _cfg.neighbors || {},
      thumb: { key: _cfg.thumbKey || 'thumb_unknown', el: 'body',
               hide: ['#nav-u','#nav-d','#nav-l','#nav-r','#btn-zoom','#zoom-bar'] }
    })
    NAV.goTo(0, 0)

    // ── touch swipe → neighbor cell ─── OFF (Sum, 9 Aug 2026) ──────────────
    //   Sum: "swipe makes it all un navagable."  He is right, and here is why:
    //   on any cell SHORTER than the viewport, scrollTop is 0 and clientHeight
    //   already covers scrollHeight — so atTop AND atBottom are both true, and
    //   every vertical flick navigated away instead of scrolling. Most cells are
    //   short on a phone. On top of that a slightly diagonal scroll satisfies
    //   Math.abs(dx) > Math.abs(dy) and fires a left/right jump.
    //   The arrows, the tabs and the map are the navigation now.
    //   Nothing is deleted: set window.NAV_SWIPE = true before this file loads
    //   to turn it back on (and fix the both-true case first if you do).
    ;(window.NAV_SWIPE ? function () {
      var x0 = 0, y0 = 0, atTop = true, atBottom = false, skip = false, T = 55
      function scroller () { return document.querySelector('.cell') || document.scrollingElement || document.body }
      function tap (id) { var b = document.getElementById(id); if (b) b.click() }
      addEventListener('touchstart', function (e) {
        var t = e.changedTouches[0]; x0 = t.clientX; y0 = t.clientY
        skip = !!(e.target.closest && e.target.closest('canvas,[data-no-swipe],input,textarea,select'))
        var el = scroller()
        atTop    = el.scrollTop <= 2
        atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2
      }, { passive: true })
      addEventListener('touchend', function (e) {
        if (skip) return
        var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0
        if (Math.abs(dx) > Math.abs(dy)) {          // horizontal → left / right neighbor
          if (dx < -T) tap('nav-r')                  // swipe left  → go right
          else if (dx > T) tap('nav-l')              // swipe right → go left
        } else {                                      // vertical → only at the scroll edge
          if (dy > T && atTop) tap('nav-u')           // swipe down at top    → go up
          else if (dy < -T && atBottom) tap('nav-d')  // swipe up at bottom   → go down
        }
      }, { passive: true })
    } : function () {})()
  }
  document.head.appendChild(s)

})()
