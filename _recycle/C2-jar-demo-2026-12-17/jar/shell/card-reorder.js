// card-reorder.js — drag-to-reorder the cards in #card-stack, STICKY across reloads. the WHOLE
// card head is the target: click = collapse (the head's own toggle), DRAG = reorder. a move
// threshold tells them apart; the trailing click is swallowed so a drag never also collapses.
// the ⠿ grip + ▾ triangle stay as visual HINTS only. modular + self-contained: a MutationObserver
// grips/orders every card as it mounts (makeCard OR custom). no library, no change to the builder.

;(function () {
  const stack = document.getElementById('card-stack')
  if (!stack) return
  const ORDER_KEY = 'toto_card_order'
  // head bits that must keep their own click/drag — never start a reorder from these
  const NODRAG = 'button, select, input, textarea, a, label, [contenteditable], .card-jewels, .card-stop, .mc-lights, .mc-wrecker, .mc-tab, .wv-tab'

  let dragging = null, down = null, justDragged = false
  const cards  = () => [...stack.querySelectorAll(':scope > .card')]
  const others = () => cards().filter(c => c !== dragging)

  // ── the grip — a ⠿ HINT on every card head (idempotent). purely decorative; the whole bar drags. ──
  function ensureGrip(card) {
    const head = card.querySelector(':scope > .card-head')
    if (!head || head.querySelector('.card-grip')) return
    const grip = document.createElement('span')
    grip.className = 'card-grip'; grip.title = 'drag to reorder · click to collapse'; grip.textContent = '⠿'
    head.insertBefore(grip, head.firstChild)
  }

  // ── persistence — the order is a list of card ids; saved on drop, re-applied as cards mount. ──
  function saveOrder() {
    try { localStorage.setItem(ORDER_KEY, JSON.stringify(cards().map(c => c.dataset.card).filter(Boolean))) } catch (_) {}
  }
  function applyOrder() {
    if (dragging) return
    let saved; try { saved = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]') } catch (_) { saved = [] }
    if (!saved.length) return
    const byId = {}; cards().forEach(c => { if (c.dataset.card) byId[c.dataset.card] = c })
    const ordered = [], seen = new Set()
    saved.forEach(id => { const c = byId[id]; if (c) { ordered.push(c); seen.add(c) } })
    cards().forEach(c => { if (!seen.has(c)) ordered.push(c) })
    obs.disconnect()
    ordered.forEach(c => stack.appendChild(c))
    obs.observe(stack, { childList: true })
  }

  // ── observe the stack — grip new cards + slot them into the remembered order. ──
  const obs = new MutationObserver(muts => {
    let added = false
    muts.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 1 && n.classList && n.classList.contains('card')) { ensureGrip(n); added = true }
    }))
    if (added) applyOrder()
  })
  obs.observe(stack, { childList: true })
  cards().forEach(ensureGrip); applyOrder()

  // ── the sortable — grab anywhere on the head (not a control), pass the threshold → reorder. ──
  function onMove(e) {
    if (!dragging) return
    let before = null
    for (const c of others()) {
      const r = c.getBoundingClientRect()
      if (e.clientY < r.top + r.height / 2) { before = c; break }
    }
    before ? stack.insertBefore(dragging, before) : stack.appendChild(dragging)
  }
  function onPending(e) {
    if (!down) return
    if (!dragging) {
      if (Math.abs(e.clientX - down.x) < 6 && Math.abs(e.clientY - down.y) < 6) return   // still a click
      dragging = down.card
      dragging.classList.add('card-dragging')
      document.body.style.cursor = 'grabbing'; document.body.style.userSelect = 'none'
    }
    onMove(e)
  }
  function onPendingUp() {
    document.removeEventListener('mousemove', onPending)
    document.removeEventListener('mouseup', onPendingUp)
    if (dragging) {
      dragging.classList.remove('card-dragging'); dragging = null
      document.body.style.cursor = ''; document.body.style.userSelect = ''
      saveOrder()
      justDragged = true; setTimeout(() => { justDragged = false }, 60)   // swallow the trailing click → no collapse
    }
    down = null
  }
  stack.addEventListener('mousedown', e => {
    const head = e.target.closest('.card-head'); if (!head) return
    const card = head.closest('.card'); if (!card || card.parentElement !== stack) return
    if (e.target.closest(NODRAG)) return                 // a control in the head — let it work
    down = { card, x: e.clientX, y: e.clientY }
    document.addEventListener('mousemove', onPending)
    document.addEventListener('mouseup', onPendingUp)
  })
  // a drag just ended → eat the click in the CAPTURE phase, before the head's collapse toggle sees it
  document.addEventListener('click', e => {
    if (justDragged) { e.stopPropagation(); e.preventDefault(); justDragged = false }
  }, true)
})()
