// zoom.js — EAT ME / DRINK ME (Alice in Wonderland, public domain). grow + shrink the
// whole UI: font · sliders · buttons · the dog — all of it. CSS `zoom` on the body,
// clamped + persisted. window.zoomBy(step) from the topbar's 🍰 / 🧪 buttons.

function applyZoom() {
  const z = parseFloat(localStorage.getItem('toto_zoom') || '1')
  document.body.style.zoom = z
  // fill the viewport at ANY zoom: a zoomed body ends up window.innerHeight tall, so its
  // pre-zoom height must be innerHeight / z. real px (ceil'd), NOT % — the % form rounds
  // (100/1.5 = 66.66…%) and that drift shows as padding at the bottom when you zoom IN.
  // ceil overfills by <1px (clipped by overflow:hidden) so it never gaps. width left
  // alone — a block body fills it; forcing width pushed the topbar buttons off-screen.
  document.body.style.height = Math.ceil(window.innerHeight / z) + 'px'
  // …and the SAME for width, so the zoomed body fills horizontally too (no right-edge
  // gap when zoomed out, no controls pushed off-screen when zoomed in). the topbar has a
  // flex spacer + modest content, so the reduced pre-zoom width still holds all buttons.
  document.body.style.width = Math.ceil(window.innerWidth / z) + 'px'
}

// the window can change under any zoom — keep the body sized to it
window.addEventListener('resize', applyZoom)

window.zoomBy = function (step) {
  let z = parseFloat(localStorage.getItem('toto_zoom') || '1') + step
  z = Math.max(0.7, Math.min(1.7, Math.round(z * 100) / 100))   // drink down to 0.7, eat up to 1.7
  localStorage.setItem('toto_zoom', String(z))
  applyZoom()
}

applyZoom()
