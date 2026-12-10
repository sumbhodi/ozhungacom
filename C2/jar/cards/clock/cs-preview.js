/* cs-preview.js
 * ─────────────────────────────────────────────────────────────
 * Preview pane — zoom controls + skin switcher
 * Depends on: window.csFresh (defined in clock-settings.html boot)
 * Exposes: window.refreshPreview (used by cs-arrange.js, cs-widgets.js)
 * ─────────────────────────────────────────────────────────────
 * TOC
 *   1. zoom — scale, persist, apply
 *   2. skin switcher — flip / mod / retro buttons
 *   3. refresh — reload preview iframe (shared)
 * ─────────────────────────────────────────────────────────────
 * refactor note: at folder pass move to app/ or settings/
 * ─────────────────────────────────────────────────────────────
 */

;(function() {

  // ── 1. zoom ───────────────────────────────────────────────

  const BASE_SCALE = 0.28
  const SCALE_STEP = 0.05, SCALE_MIN = 0.2, SCALE_MAX = 1.0
  let previewScale = parseFloat(localStorage.getItem('preview-scale') || BASE_SCALE)

  function applyZoom(s) {
    previewScale = Math.round(Math.max(SCALE_MIN, Math.min(SCALE_MAX, s)) * 100) / 100
    document.getElementById('zoom-val').textContent = previewScale.toFixed(2) + '×'
    localStorage.setItem('preview-scale', previewScale)

    const wrap  = document.querySelector('.preview-frame-wrap')
    const frame = document.getElementById('preview-frame')
    const w = Math.round(1440 * previewScale)
    const h = Math.round(800  * previewScale)
    wrap.style.width  = w + 'px'
    wrap.style.height = h + 'px'
    frame.style.transform = `scale(${previewScale})`
  }

  document.getElementById('zoom-up').addEventListener('click', () => applyZoom(previewScale + SCALE_STEP))
  document.getElementById('zoom-dn').addEventListener('click', () => applyZoom(previewScale - SCALE_STEP))
  applyZoom(previewScale)

  // ── 2. skin switcher ──────────────────────────────────────

  function switchPreview(btn) {
    document.querySelectorAll('.preview-skin-btn').forEach(b => b.removeAttribute('data-active'))
    btn.setAttribute('data-active', '')
    document.getElementById('preview-frame').src = window.csFresh(btn.dataset.src)
  }

  // expose for inline onclick in HTML
  window.switchPreview = switchPreview

  // ── 3. refresh — no-op. preview loads once, stays static.
  // pages are always open; user sees live changes there, not here.
  window.refreshPreview = () => {}

})()
