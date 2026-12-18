/* cs-arrange.js
 * ─────────────────────────────────────────────────────────────
 * Drag-and-drop layout ordering — bars, left column, right column
 * Depends on: window.refreshPreview (cs-preview.js)
 * Exposes: window.saveOrder (called by cs-widgets.js on checkbox change)
 * ─────────────────────────────────────────────────────────────
 * TOC
 *   1. saveOrder — persist ordered widget IDs per list
 *   2. restoreOrder — apply saved order on load
 *   3. drag listeners — dragstart / dragend / dragover
 * ─────────────────────────────────────────────────────────────
 * refactor note: at folder pass move to app/ or settings/
 * ─────────────────────────────────────────────────────────────
 */

;(function() {

  // ── 1. save order ─────────────────────────────────────────

  function saveOrder() {
    const order = {}
    document.querySelectorAll('.drag-list').forEach(list => {
      order[list.id] = Array.from(list.querySelectorAll('.drag-item'))
        .map(item => item.dataset.widget)
    })
    localStorage.setItem('clock-widget-order', JSON.stringify(order))
    window.refreshPreview()
  }

  window.saveOrder = saveOrder

  // ── 2. restore order on load ──────────────────────────────
  // called by cs-widgets.js restoreState — order must run first
  // so widgets end up in the right list before visibility is applied

  function restoreOrder(allItems) {
    let order = {}
    try { order = JSON.parse(localStorage.getItem('clock-widget-order') || '{}') } catch {}

    document.querySelectorAll('.drag-list').forEach(list => {
      const saved = order[list.id]
      if (!saved || !saved.length) return
      saved.forEach(id => {
        const item = allItems[id]
        if (item) list.appendChild(item)
      })
    })
  }

  window.csRestoreOrder = restoreOrder

  // ── 3. drag listeners ─────────────────────────────────────

  let dragged = null
  const CROSS_LISTS = ['order-left', 'order-right']

  document.querySelectorAll('.drag-list').forEach(list => {

    list.addEventListener('dragstart', e => {
      dragged = e.target.closest('.drag-item')
      dragged.classList.add('dragging')
      e.dataTransfer.effectAllowed = 'move'
    })

    list.addEventListener('dragend', () => {
      if (dragged) dragged.classList.remove('dragging')
      document.querySelectorAll('.drag-item').forEach(i => i.classList.remove('drag-over'))
      document.querySelectorAll('.drag-list').forEach(l => l.classList.remove('list-over'))
      dragged = null
      saveOrder()
    })

    list.addEventListener('dragover', e => {
      e.preventDefault()

      const srcList  = dragged?.closest('.drag-list')
      const srcId    = srcList?.id
      const thisId   = list.id
      const crossOk  = CROSS_LISTS.includes(srcId) && CROSS_LISTS.includes(thisId)

      if (!crossOk && srcList !== list) return

      const target = e.target.closest('.drag-item')

      if (target && target !== dragged) {
        document.querySelectorAll('.drag-item').forEach(i => i.classList.remove('drag-over'))
        target.classList.add('drag-over')
        const rect  = target.getBoundingClientRect()
        const after = e.clientY > rect.top + rect.height / 2
        list.insertBefore(dragged, after ? target.nextSibling : target)
      } else if (!target) {
        list.appendChild(dragged)
      }
    })
  })

})()
