/* bars-bars.js
 * ─────────────────────────────────────────────────────────────
 * Pill visibility — weather page. checkbox toggles → which bars show.
 * Key: weather-widgets (localStorage). touches nothing on the clock side.
 * Depends on: window.refreshPreview (cs-preview.js, optional)
 * ─────────────────────────────────────────────────────────────
 */
;(function() {

  const KEY = 'weather-widgets'

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} }
  }

  function save() {
    const state = {}
    document.querySelectorAll('.wg-toggle').forEach(cb => { state[cb.dataset.widget] = cb.checked })
    localStorage.setItem(KEY, JSON.stringify(state))
    if (typeof window.refreshPreview === 'function') window.refreshPreview()
  }

  // restore on load
  const state = load()
  document.querySelectorAll('.wg-toggle').forEach(cb => {
    if (state[cb.dataset.widget] === false) cb.checked = false
    cb.addEventListener('change', save)
  })

})()
