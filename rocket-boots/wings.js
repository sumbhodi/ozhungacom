// wings.js — ROCKET BOOTS PART · THE WINGS' hands: fold a card, drag it to an edge to dock it, drag its slider to size it, or do all of it by keyboard
//   OWNS     window.OZ_DOCK (toWing · toDesk · nearestEdge) · the head's press · the drag · the wing slider · the G latch · one polite live region
//   DIALS    DOCK_STRIP (how close to an edge a drop docks, 46px) · FLOOR (the smallest a wing card can be dragged) · the 6px that tells a press from a drag
//   NEEDS    wings.css and cards.css; the markup on rocket-boots/wings.html (#desk · four .zone[data-edge] · #main-col > #card-stack · .card > .card-head)
//   LINK     <script src="rocket-boots/wings.js" defer></script>
//   SHOWN    rocket-boots/wings.html
//   FROM     the 0z apps, copied and trimmed to what a web page needs:
//              nearestEdge and OZ_DOCK.toWing / toDesk ............ 0zweb/oz/shell/workspace.js
//              the head's press folds, the desk accordion ......... shell/cards.js (toggleCard's head listener, expandOnly)
//              wireCardResize, the wing slider .................... shell/cards.js
//              drag the head to reorder or dock (6px threshold) ... shell/card-reorder.js
//              G latches, arrows dock, the desk is the middle ...... shell/a11y.js (the desk grab, latch mode)
//            Left out: the saved layout, the bots, the hoop, the kick when a wing is full. Changed: pointer events instead of mouse events
//            (so a finger can drag too), and the slider takes arrow keys (new; the apps' slider is mouse only).

;(function () {
  var desk = document.getElementById('desk')
  var stack = document.getElementById('card-stack')
  if (!desk || !stack) return

  var EDGES = ['left', 'right', 'top', 'bottom']
  var OPP = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' }
  // dock only at the outer edge: the whole middle is the desk, so reordering has the whole floor
  var DOCK_STRIP = 46
  // a wing card never gets narrower than it can be read
  var FLOOR = { x: 280, y: 140 }

  // one polite voice for the keyboard: what moved, and where
  var live = document.createElement('p')
  live.setAttribute('aria-live', 'polite')
  live.className = 'card-title'
  document.body.appendChild(live)
  function say(text) { live.textContent = ''; setTimeout(function () { live.textContent = text }, 30) }

  function zoneEl(edge) { return desk.querySelector('.zone[data-edge="' + edge + '"]') }
  function nameOf(card) { var t = card.querySelector('.card-title'); return (t && t.textContent.trim()) || 'card' }

  // which edge a point is near; deep in the floor is 'center'. In a corner, the closer edge wins
  function nearestEdge(x, y) {
    var r = desk.getBoundingClientRect(), M = DOCK_STRIP
    var near = { left: x <= r.left + M, right: x >= r.right - M, top: y <= r.top + M, bottom: y >= r.bottom - M }
    var d = { left: x - r.left, right: r.right - x, top: y - r.top, bottom: r.bottom - y }
    var hit = EDGES.filter(function (k) { return near[k] })
    if (!hit.length) return 'center'
    return hit.reduce(function (a, b) { return d[a] <= d[b] ? a : b })
  }

  // dock a card to a wing: one card per wing, so whoever was there goes back to the desk
  function toWing(card, edge) {
    var zone = zoneEl(edge)
    if (!zone) return
    Array.prototype.slice.call(zone.children).forEach(function (o) { if (o !== card && o.classList.contains('card')) toDesk(o) })
    card.dataset.edge = edge
    // a side wing's size is a width, top and bottom a height
    card.style.setProperty('--ab-size', (edge === 'top' || edge === 'bottom') ? '240px' : '340px')
    zone.appendChild(card)
  }

  // back to the desk: an arriving card lands folded if another one is already open there (one open at a time)
  function toDesk(card) {
    card.dataset.edge = 'center'
    card.style.removeProperty('--ab-size')
    var openHere = Array.prototype.slice.call(stack.children).some(function (k) { return k !== card && k.classList.contains('card') && !k.classList.contains('collapsed') })
    if (openHere) card.classList.add('collapsed')
    stack.appendChild(card)
  }

  window.OZ_DOCK = { toWing: toWing, toDesk: toDesk, nearestEdge: nearestEdge }

  // the desk accordion: opening a card on the desk folds the other desk cards; a wing card opens on its own
  function expandOnly(card) {
    if (card.parentElement !== stack) { card.classList.remove('collapsed'); return }
    Array.prototype.slice.call(stack.children).forEach(function (c) {
      if (c.classList.contains('card')) c.classList.toggle('collapsed', c !== card)
    })
  }
  function fold(card) {
    if (card.classList.contains('collapsed')) expandOnly(card)
    else card.classList.add('collapsed')
    syncHeads()
  }
  // every head says whether its card is open
  function syncHeads() {
    desk.querySelectorAll('.card').forEach(function (c) {
      var h = c.querySelector('.card-head')
      if (h) h.setAttribute('aria-expanded', String(!c.classList.contains('collapsed')))
    })
  }

  // ── the head: a press folds it, a drag past 6px docks or reorders it ──
  var down = null, dragging = null
  // a press on a control inside the head is that control's, not the head's
  function onControl(t) { return t.closest('button, a, input, select, textarea, .card-resize') }

  desk.addEventListener('pointerdown', function (e) {
    var head = e.target.closest('.card-head')
    if (!head || onControl(e.target) || e.button !== 0) return
    down = { x: e.clientX, y: e.clientY, card: head.closest('.card') }
    document.addEventListener('pointermove', onPending)
    document.addEventListener('pointerup', onUp)
  })

  function onPending(e) {
    if (!down) return
    if (!dragging) {
      // still a press until it moves 6px
      if (Math.abs(e.clientX - down.x) < 6 && Math.abs(e.clientY - down.y) < 6) return
      dragging = down.card
      document.body.style.userSelect = 'none'
    }
    var edge = nearestEdge(e.clientX, e.clientY)
    if (edge !== 'center') { desk.classList.add('docking'); desk.dataset.dockHint = edge; return }
    // the middle means two things: a desk card reorders; a wing card is coming home, so the desk lights up
    if (dragging.parentElement !== stack) { desk.classList.add('docking'); desk.dataset.dockHint = 'center'; return }
    desk.classList.remove('docking'); delete desk.dataset.dockHint
    // reorder: slot it before the first card whose middle is below the pointer
    var before = null
    Array.prototype.slice.call(stack.children).some(function (c) {
      if (c === dragging || !c.classList.contains('card')) return false
      var r = c.getBoundingClientRect()
      if (e.clientY < r.top + r.height / 2) { before = c; return true }
      return false
    })
    if (before) stack.insertBefore(dragging, before); else stack.appendChild(dragging)
  }

  function onUp(e) {
    document.removeEventListener('pointermove', onPending)
    document.removeEventListener('pointerup', onUp)
    desk.classList.remove('docking'); delete desk.dataset.dockHint
    document.body.style.userSelect = ''
    if (!dragging && down) { fold(down.card); down = null; return }
    if (dragging) {
      var edge = nearestEdge(e.clientX, e.clientY)
      if (edge !== 'center') toWing(dragging, edge)
      else if (dragging.parentElement !== stack) toDesk(dragging)
      syncHeads()
      dragging = null
    }
    down = null
  }

  // ── the keyboard: Enter or Space folds; G latches the card, arrows dock it, the desk is the middle, G again or Escape lets go ──
  var grabbed = null
  function release(quiet) {
    if (!grabbed) return
    grabbed.classList.remove('kbd-grab')
    if (!quiet) say(nameOf(grabbed) + ' let go')
    grabbed = null
  }
  var KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'top', ArrowDown: 'bottom' }
  desk.addEventListener('keydown', function (e) {
    var head = e.target.closest && e.target.closest('.card-head')
    if (head && e.target === head && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fold(head.closest('.card')); return }
    if (head && (e.key === 'g' || e.key === 'G') && !e.repeat) {
      e.preventDefault()
      if (grabbed) { release(); return }
      grabbed = head.closest('.card')
      grabbed.classList.add('kbd-grab')
      say('grabbed ' + nameOf(grabbed) + '. Arrows dock it, the desk is the middle, G again to let go')
      return
    }
    if (grabbed && e.key === 'Escape') { e.preventDefault(); release(); return }
    if (grabbed && KEYS[e.key]) {
      e.preventDefault()
      var cur = grabbed.dataset.edge, dir = KEYS[e.key]
      // pressing away from the wing it sits in brings it home
      if (cur && cur !== 'center' && dir === OPP[cur]) { toDesk(grabbed); say(nameOf(grabbed) + ' back on the desk') }
      else { toWing(grabbed, dir); say(nameOf(grabbed) + ' docked ' + dir) }
      syncHeads()
      // focus rides along with the moved card
      grabbed.querySelector('.card-head').focus({ preventScroll: true })
    }
  })
  window.addEventListener('blur', function () { release(true) })

  // ── the wing slider: drag toward the wall to grow the card; arrows nudge it 20px ──
  function sizeBy(card, px) {
    var edge = card.dataset.edge
    var horizontal = edge === 'left' || edge === 'right'
    var max = (horizontal ? desk.clientWidth : desk.clientHeight) * 0.7
    var min = FLOOR[horizontal ? 'x' : 'y']
    var now = horizontal ? card.offsetWidth : card.offsetHeight
    card.style.setProperty('--ab-size', Math.max(min, Math.min(max, now + px)) + 'px')
  }
  desk.addEventListener('pointerdown', function (e) {
    var handle = e.target.closest('.card-resize')
    if (!handle) return
    e.preventDefault()
    var card = handle.closest('.card'), edge = card.dataset.edge
    if (!edge || edge === 'center') return
    var horizontal = edge === 'left' || edge === 'right'
    // the handle sits on the inner edge, so dragging toward the wall grows it
    var sign = (edge === 'left' || edge === 'top') ? 1 : -1
    var last = horizontal ? e.clientX : e.clientY
    document.body.classList.add('resizing')
    function move(ev) {
      var at = horizontal ? ev.clientX : ev.clientY
      sizeBy(card, sign * (at - last))
      last = at
    }
    function up() {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', up)
      document.body.classList.remove('resizing')
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', up)
  })
  desk.addEventListener('keydown', function (e) {
    var handle = e.target.closest && e.target.closest('.card-resize')
    if (!handle) return
    var card = handle.closest('.card'), edge = card.dataset.edge
    // the arrow that points away from the wall grows the card
    var grow = { left: 'ArrowRight', right: 'ArrowLeft', top: 'ArrowDown', bottom: 'ArrowUp' }[edge]
    var shrink = { left: 'ArrowLeft', right: 'ArrowRight', top: 'ArrowUp', bottom: 'ArrowDown' }[edge]
    if (e.key === grow) { e.preventDefault(); sizeBy(card, 20) }
    if (e.key === shrink) { e.preventDefault(); sizeBy(card, -20) }
  })

  // ── first load: every head is a named, focusable button; every card gets its slider; cards marked data-edge go to their wing ──
  desk.querySelectorAll('.card').forEach(function (card) {
    var head = card.querySelector('.card-head')
    if (head) {
      head.tabIndex = 0
      head.setAttribute('role', 'button')
      head.title = nameOf(card) + ': press to open or fold, drag to an edge to dock, G to move it by keyboard'
    }
    if (!card.querySelector(':scope > .card-resize')) {
      var rz = document.createElement('div')
      rz.className = 'card-resize'
      rz.tabIndex = 0
      rz.setAttribute('role', 'separator')
      rz.setAttribute('aria-label', 'Resize ' + nameOf(card) + ': drag, or use the arrow keys')
      card.appendChild(rz)
    }
    var start = card.dataset.edge
    if (start && start !== 'center') toWing(card, start)
  })
  syncHeads()
})()
