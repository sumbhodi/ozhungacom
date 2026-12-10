/* ws-rows.js — row + pill order and visibility for wx-settings
 * ─────────────────────────────────────────────────────────────
 * FOR HUMANS
 *   Handles ALL drag lists in wx-settings:
 *     #order-rows         — bar order (weather / sky / air)
 *     #order-weather-pills — pill order within weather bar
 *     #order-sky-pills    — pill order within sky bar
 *     #order-air-pills    — pill order within air bar
 *   Items stay in list always — drag to reorder, click checkbox to dim.
 *   Order  → clock-widget-order[list.id]
 *   Visible → weather-widgets
 *
 * FOR AI
 *   1. All lists share same drag/restore pattern.
 *   2. .ws-row-check checkboxes handle visibility (dimmed when off).
 *   3. refreshPreview() no-op — preview is static.
 *   4. Depends on: window.refreshPreview (cs-preview.js, no-op)
 * ─────────────────────────────────────────────────────────────
 */

;(function() {

  const ORDER_KEY = 'clock-widget-order'
  const VIS_KEY   = 'weather-widgets'

  // ── helpers ───────────────────────────────────────────────

  function loadOrder() {
    try { return JSON.parse(localStorage.getItem(ORDER_KEY) || '{}') } catch { return {} }
  }

  function loadVis() {
    try { return JSON.parse(localStorage.getItem(VIS_KEY) || '{}') } catch { return {} }
  }

  function saveOrderForList(list) {
    const order = loadOrder()
    order[list.id] = Array.from(list.querySelectorAll('.drag-item'))
      .map(i => i.dataset.widget)
    localStorage.setItem(ORDER_KEY, JSON.stringify(order))
  }

  function saveVis() {
    const vis = loadVis()
    document.querySelectorAll('.ws-row-check').forEach(cb => {
      vis[cb.dataset.widget] = cb.checked
    })
    localStorage.setItem(VIS_KEY, JSON.stringify(vis))
  }

  // ── restore on load ───────────────────────────────────────

  function restore() {
    const order = loadOrder()
    const vis   = loadVis()

    document.querySelectorAll('.drag-list').forEach(list => {
      // order
      const saved = order[list.id]
      if (saved && saved.length) {
        saved.forEach(id => {
          const el = list.querySelector(`[data-widget="${id}"]`)
          if (el) list.appendChild(el)
        })
      }
      // visibility
      list.querySelectorAll('.ws-row-check').forEach(cb => {
        const id = cb.dataset.widget
        if (vis[id] === false) {
          cb.checked = false
          cb.closest('.drag-item').classList.add('ws-dimmed')
        }
      })
    })
  }

  // ── toggle listeners ──────────────────────────────────────

  document.querySelectorAll('.ws-row-check').forEach(cb => {
    cb.addEventListener('change', () => {
      cb.closest('.drag-item').classList.toggle('ws-dimmed', !cb.checked)
      saveVis()
    })
  })

  // ── drag listeners — one set per list ─────────────────────

  let dragged = null

  document.querySelectorAll('.drag-list').forEach(list => {

    list.addEventListener('dragstart', e => {
      dragged = e.target.closest('.drag-item')
      if (dragged) dragged.classList.add('dragging')
      e.dataTransfer.effectAllowed = 'move'
    })

    list.addEventListener('dragend', () => {
      if (dragged) {
        dragged.classList.remove('dragging')
        saveOrderForList(dragged.closest('.drag-list') || list)
      }
      document.querySelectorAll('.drag-item').forEach(i => i.classList.remove('drag-over'))
      dragged = null
    })

    list.addEventListener('dragover', e => {
      e.preventDefault()
      if (!dragged || dragged.closest('.drag-list') !== list) return
      const target = e.target.closest('.drag-item')
      if (target && target !== dragged) {
        document.querySelectorAll('.drag-item').forEach(i => i.classList.remove('drag-over'))
        target.classList.add('drag-over')
        const rect  = target.getBoundingClientRect()
        const after = e.clientY > rect.top + rect.height / 2
        list.insertBefore(dragged, after ? target.nextSibling : target)
      }
    })
  })

  // ── boot ──────────────────────────────────────────────────

  restore()

})()
