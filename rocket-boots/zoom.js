// zoom.js — ROCKET BOOTS PART · EAT ME / DRINK ME: grow and shrink the whole stage by a transform, and remember the size
//   OWNS     window.zoomBy(step) · [data-eat] buttons ("in" grows, "out" shrinks) · the CSS variable --z · localStorage "toto_zoom"
//   DIALS    the range 0.7 to 2.0 (2.0 is the 200% low-vision bar) · the step on each button (0.1)
//   NEEDS    zoom.css and a #zoom-root around the app
//   LINK     <script src="rocket-boots/zoom.js" defer></script>
//   SHOWN    rocket-boots/zoom.html
//   FROM     the 0z apps, copied: 0zweb/oz/shell/zoom.js (applyZoom, zoomBy, the window floor). Left out: the phone keyboard and the phone's
//            desk height (they belong to the phone hull, which is not in the kit yet). The buttons are wired here instead of in topbar.js.
//   WHY TRANSFORM, NOT CSS ZOOM (his note, kept): CSS zoom on an ancestor mis-sizes the frames inside it, so they letterbox in white;
//            a transform scales the whole stage as one layer and they fill. "This cost a whole session to pin down."

function applyZoom() {
  var z = parseFloat(localStorage.getItem('toto_zoom') || '1')
  var root = document.getElementById('zoom-root')
  if (!root) return
  // lay the stage out at 100/z so scaling it by z lands it exactly on the window; dvh tracks a phone's toolbars as they come and go
  var vh = (window.CSS && CSS.supports && CSS.supports('height', '100dvh')) ? 'dvh' : 'vh'
  // root.style.width = 100 / z + 'vw'   <- the apps' line, kept. Changed for the kit: 100vw counts the page's scrollbar, and a codex page
  //   scrolls, so the stage ran under it. The visible width (clientWidth) is the same number in an app, which never shows a scrollbar
  root.style.width = document.documentElement.clientWidth / z + 'px'
  root.style.height = 100 / z + vh
  root.style.transform = z === 1 ? 'none' : 'scale(' + z + ')'
  // anything fixed inside the stage sizes itself in stage px with this: calc(100dvh / var(--z))
  document.documentElement.style.setProperty('--z', String(z))
  // the window floor: the stage never lays out under 360 × 480; only while that floor is hit does the page scroll
  document.body.style.overflowX = window.innerWidth / z < 360 ? 'auto' : ''
  document.body.style.overflowY = window.innerHeight / z < 480 ? 'auto' : ''
  // say the size on the buttons, for the screen reader and the tooltip
  document.querySelectorAll('[data-eat]').forEach(function (b) {
    var word = b.dataset.eat === 'in' ? 'Eat me: bigger' : 'Drink me: smaller'
    b.setAttribute('aria-label', word + ' (now ' + Math.round(z * 100) + '%)')
    b.title = b.getAttribute('aria-label')
  })
}
window.addEventListener('resize', applyZoom)

window.zoomBy = function (step) {
  var z = parseFloat(localStorage.getItem('toto_zoom') || '1') + step
  // drink down to 0.7, eat up to 2.0; the stage reflows at 100/z, so nothing clips
  z = Math.max(0.7, Math.min(2.0, Math.round(z * 100) / 100))
  localStorage.setItem('toto_zoom', String(z))
  applyZoom()
}

document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-eat]')
  if (b) window.zoomBy(b.dataset.eat === 'in' ? 0.1 : -0.1)
})

applyZoom()
