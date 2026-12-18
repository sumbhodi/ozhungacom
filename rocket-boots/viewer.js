// viewer.js — ROCKET BOOTS PART · THE READER: press a closed card (.op), read the whole thing in one overlay (#vp)
// OWNS    the #vp overlay's behaviour: open · close · Escape · a press on the margin · focus in and back · Tab kept inside
// NEEDS   viewer.css, and on the page: cards with class "op" (each holding .eyebrow, h3, header a, .page) and the #vp markup
// LINK    <script src="rocket-boots/viewer.js" defer></script>
// SHOWN   rocket-boots/viewer.html
// FROM    COPIED from his paper's viewer (~/Local/0z-extra2/cards/scroll/paper.html). Kept: the card opens first, always; focus goes INTO
//         the sheet and comes back to the card you left ("lands exactly where he was"); Tab stays in the sheet. Changed: the paper reads
//         its #psv-cards JSON, this reads the card's own .page, so any page of cards works with no data file.

(function () {
  var vp = document.getElementById('vp')
  // a page with no overlay skips the reader instead of crashing
  if (!vp) return
  var sheet = vp.querySelector('.vp-sheet'), last = null

  // fill the sheet from the card, show it, put focus on close
  function open(card) {
    last = document.activeElement
    var kick = card.querySelector('.eyebrow'), title = card.querySelector('h3'), src = card.querySelector('header a')
    document.getElementById('vp-kick').textContent = kick ? kick.textContent : ''
    document.getElementById('vp-title').textContent = title ? title.textContent : ''
    var l = document.getElementById('vp-link')
    l.hidden = !src
    if (src) { l.href = src.href; l.textContent = src.textContent }
    document.getElementById('vp-body').innerHTML = card.querySelector('.page').innerHTML
    vp.hidden = false; vp.scrollTop = 0; document.body.style.overflow = 'hidden'
    document.getElementById('vp-x').focus()
  }

  // hide it, give the page its scroll back, land where he was
  function close() {
    vp.hidden = true; document.body.style.overflow = ''
    if (last && last.focus) last.focus()
    last = null
  }

  // close · the margin · a link goes where it goes · a card opens
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#vp-x')) return close()
    if (e.target === vp) return close()
    var a = e.target.closest && e.target.closest('a'); if (a) return
    var card = e.target.closest && e.target.closest('.op')
    if (card) open(card)
  })

  // Escape closes · Enter or Space opens a focused card · Tab stays inside the open sheet
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !vp.hidden) return close()
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList
        && document.activeElement.classList.contains('op')) { e.preventDefault(); open(document.activeElement) }
    if (e.key === 'Tab' && !vp.hidden) {
      var f = sheet.querySelectorAll('button,a[href]:not([hidden])')
      if (!f.length) return
      var first = f[0], lastf = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastf.focus() }
      else if (!e.shiftKey && document.activeElement === lastf) { e.preventDefault(); first.focus() }
    }
  })
})()
