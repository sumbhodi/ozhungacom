// cards.js — the card system. makeCard(spec) is the ONE chrome, written once:
//   top bar (icon · title · your controls · jewels · STOP · ▾)  +  body  +  bottom resize bar.
// each card is then just tokens + content (a micro-file). the desk scrolls; cards HOLD their
// height + push down, scroll to find. toto is an edge bar (workspace.js), NOT a card.

const cardStack = document.getElementById('card-stack')
const deskEmpty = document.getElementById('desk-empty')
const mountedCards = {}

function syncEmpty() {
  const has = Object.keys(mountedCards).length > 0
  cardStack.style.display = has ? 'flex' : 'none'
  deskEmpty.style.display = has ? 'none' : 'flex'
}

// ── makeCard — spec in, .card element out ─────────────────────────────────────
//   icon:   '🏁' (emoji) · 'path/to.png' (a crop) · {css:'<html>'} (pure CSS) — the three rungs
//   topbar/body: a Node OR an HTML string. jewels: the g/a/r status cluster.
//   stop:   () => haltRun()  → the fat red ■ (halt the run, keep what's done).
//   bottom: true (a ⇕ handle) · a png path (its texture) · false (none).
window.makeCard = function (spec) {
  const { id, icon = '▢', title = id, skin = '', wear = '', topbar, subbar, body, jewels = false, stop = null, bottom = true } = spec
  const card = document.createElement('section')
  card.className = 'card' + (skin ? ' ' + skin : '')
  if (wear) card.dataset.skin = wear   // THE BEAN — a card can wear an agent skin (historian · phone …): [data-skin] on the card, same marker the agent bar uses, so the skin's rules dress the card too
  card.dataset.card = id

  const head = document.createElement('div')
  head.className = 'card-head'
  head.appendChild(mkIcon(icon))
  const t = document.createElement('span'); t.className = 'card-title'; t.textContent = title
  head.appendChild(t)
  const slot = document.createElement('div'); slot.className = 'card-ctrls'; if (topbar) into(slot, topbar); head.appendChild(slot)
  if (jewels) head.appendChild(htmlNode('<span class="card-jewels"><i class="cj cj-g"></i><i class="cj cj-a"></i><i class="cj cj-r"></i></span>'))
  if (stop)   head.appendChild(mkStop(card, stop))
  card.appendChild(head)

  // IC BREAK · "one chrome row." most cards need exactly one — but a real tool (a formatting
  // toolbar, a file row) won't fit a single 46px line. so the top bar may grow INTERIOR rows: a
  // .card-subbar of extra rows that COLLAPSE WITH THE CARD, leaving the main bar (icon · title ·
  // jewels · STOP · ▾) — so the status + the halt survive a collapse. broken on purpose. (tiptap.)
  if (subbar) { const sb = document.createElement('div'); sb.className = 'card-subbar'; into(sb, subbar); card.appendChild(sb) }

  const pb = document.createElement('div'); pb.className = 'card-body'
  into(pb, body)
  card.appendChild(pb)

  if (bottom) card.appendChild(mkBottom(pb, bottom))
  return card
}

// icon — emoji · png · {css}
function mkIcon(icon) {
  if (icon && typeof icon === 'object' && icon.css) return htmlNode(`<span class="card-icon">${icon.css}</span>`)
  if (typeof icon === 'string' && /\.(png|svg|jpe?g|webp)$/i.test(icon)) return htmlNode(`<img class="card-icon-img" src="${icon}" alt="">`)
  return htmlNode(`<span class="card-icon">${icon}</span>`)
}

// jewels — green/amber/red. setJewel(card, state) drives them + the stop's enabled state.
window.setJewel = function (card, state) {   // 'running' | 'waiting' | 'done' | 'off'
  if (!card) return
  card.querySelectorAll('.cj').forEach(j => j.classList.remove('lit', 'blink'))
  const g = card.querySelector('.cj-g'), a = card.querySelector('.cj-a'), stop = card.querySelector('.card-stop')
  if (state === 'running') { g && g.classList.add('lit', 'blink'); stop && (stop.disabled = false) }
  else if (state === 'waiting') { a && a.classList.add('lit'); stop && (stop.disabled = false) }
  else if (state === 'done') { g && g.classList.add('lit'); stop && (stop.disabled = true) }
  else { stop && (stop.disabled = true) }
}

// the big fat red STOP — halt the run, salvage what's there. disabled until something runs.
function mkStop(card, handler) {
  const b = htmlNode('<button class="card-stop" title="stop — keep what\'s done">■</button>')
  b.addEventListener('click', e => { e.stopPropagation(); handler(card) })
  return b
}

// the bottom bar — drag to resize THIS card's body (independent). the desk scrolls to find it.
function mkBottom(body, look) {
  const bar = document.createElement('div')
  bar.className = 'card-bottom'; bar.title = 'drag to resize'
  if (typeof look === 'string' && /\.(png|svg|jpe?g|webp)$/i.test(look)) bar.style.backgroundImage = `url('${look}')`
  bar.addEventListener('mousedown', e => {
    e.preventDefault(); e.stopPropagation()
    // GLOBAL DESK RULE (Sum): drag to the bottom and KEEP GOING — the desk auto-scrolls for more room and the
    // card grows as tall as you pull it (a book, a long note, a feed of your own work). the room is the desk's
    // scroll; we reveal it live. height = pointer delta + however far the desk auto-scrolled while you dragged.
    const scroller = body.closest('#card-stack') || document.scrollingElement || document.documentElement
    const sy = e.clientY, sh = body.offsetHeight, startScroll = scroller.scrollTop
    let lastY = e.clientY, curH = sh, raf = 0
    document.body.style.userSelect = 'none'
    document.body.classList.add('resizing')   // CSS kills iframe pointer-events so an iframe body (woodshop · preview) can't swallow the drag → mouseup always lands → no stuck resize
    // the height the gesture is ASKING for: pointer delta + however far the desk auto-scrolled while you dragged.
    const target = () => Math.max(120, sh + (lastY - sy) + (scroller.scrollTop - startScroll))
    const tick = () => {                       // while the pointer rides an edge, scroll the desk + grow with it
      // 1) ride-an-edge auto-scroll — gentle PROPORTIONAL ramp (not a hard on/off): ~0 at the threshold, eases up
      //    the deeper you push, capped low so it never bolts. (was a flat 16px/frame the instant you crossed.)
      const r = scroller.getBoundingClientRect(), margin = 44, MAX = 7, RAMP = 0.14
      const below = lastY - (r.bottom - margin), above = (r.top + margin) - lastY
      if (below > 0) scroller.scrollTop += Math.min(MAX, below * RAMP)
      else if (above > 0 && scroller.scrollTop > 0) scroller.scrollTop -= Math.min(MAX, above * RAMP)
      // 2) EASE the real height toward the target at ≤ STEP px/frame — so a fast flick of the bar can't SNAP the
      //    card, growing OR shrinking. shrink used to be raw 1:1 pointer (twitchy); now it's throttled like grow.
      //    grow's target only climbs at the auto-scroll rate (≤MAX) so this cap never bottlenecks it — it just
      //    tames the fast free-pointer shrink. one knob to taste: STEP (px/frame, ~60fps → STEP*60 px/sec).
      const STEP = 10
      curH += Math.max(-STEP, Math.min(STEP, target() - curH))
      body.style.height = curH + 'px'
      raf = requestAnimationFrame(tick)
    }
    const move = ev => { lastY = ev.clientY }   // tick reads lastY + eases — no direct 1:1 resize on every mousemove
    const up = () => { cancelAnimationFrame(raf); document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); document.body.style.userSelect = ''; document.body.classList.remove('resizing') }
    document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
    raf = requestAnimationFrame(tick)
  })
  return bar
}

// the PRINT bean — render an HTML doc and hand it to the OS print dialog (→ Save as PDF, or a printer).
// reliable on file:// (no popup blocker). a REAL off-screen size, not 0×0 — paragraphs need a width or they
// print one word per line. one engine; every card's print button calls this. (no markdown — HTML in, PDF out.)
window.printDoc = function (html) {
  let f = document.getElementById('toto-print-frame'); if (f) f.remove()
  f = document.createElement('iframe'); f.id = 'toto-print-frame'
  f.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:1120px;border:0;'
  document.body.appendChild(f)
  const d = f.contentWindow.document; d.open(); d.write(html); d.close()
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print() } catch (_) {} }, 350)
}

// helpers — HTML string → first node; append a Node / array / HTML string into a parent
function htmlNode(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild }
function into(parent, content) {
  if (!content) return
  if (typeof content === 'string') parent.innerHTML = content
  else if (Array.isArray(content)) content.forEach(c => parent.appendChild(c))
  else parent.appendChild(content)
}

// ── a card with no builder yet — the placeholder ──
function buildPlaceholder(id, meta) {
  meta = meta || {}
  return window.makeCard({ id, icon: meta.img || meta.icon || '▢', title: meta.label || id, body: '<div class="card-soon">coming soon</div>', bottom: false })
}

window.CARD_BUILDERS = window.CARD_BUILDERS || {}   // card modules register here

// ── toggle a card on/off in the main column ──
window.toggleCard = function (id, on, meta) {
  if (on && !mountedCards[id]) {
    const el = window.CARD_BUILDERS[id] ? window.CARD_BUILDERS[id]() : buildPlaceholder(id, meta)
    mountedCards[id] = el
    cardStack.insertBefore(el, cardStack.firstChild)   // a new card opens at the TOP — you work from the top; drag it down to park it
    cardStack.scrollTop = 0                             // make it instantly visible
    const head = el.querySelector('.card-head')
    if (head) head.addEventListener('click', () => el.classList.toggle('collapsed'))   // click empty head → collapse
  } else if (!on && mountedCards[id]) {
    mountedCards[id].remove()
    delete mountedCards[id]
  }
  if (window.markActive) window.markActive(id, on)   // light up the topbar drawer icon (esp. when JS opened it)
  syncEmpty()
}

// ── bundle a sandbox HTML page into ONE self-contained doc (inline its css/js/images by basename) so it
//    renders accurately in the PREVIEW iframe. single-page / SPA works; multi-page navigation + runtime
//    fetch still need the server (native). shared by monaco's launch button + the webview render. ──
window.bundleSandbox = function (html) {
  const sb = window.SANDBOX || {}
  const get = ref => { const n = String(ref).split(/[?#]/)[0].split('/').pop(); const e = sb[n] || sb[ref] || sb[String(ref).replace(/^\.?\//, '')]; return e && typeof e.data === 'string' ? e : null }
  // an asset's usable URL inside the preview's srcdoc: a data: URI stays; a disk PATH → an ABSOLUTE file:// URL
  // (resolved against the page) so it loads without base64 and without depending on the srcdoc's base.
  const assetUrl = e => /^(https?:|data:|blob:)/i.test(e.data) ? e.data : new URL(e.data, document.baseURI).href
  return String(html)
    .replace(/<link\b[^>]*?href=["']([^"']+\.css)["'][^>]*>/gi, (m, href) => { const e = get(href); return e ? '<style>\n' + e.data + '\n</style>' : m })
    .replace(/<script\b[^>]*?src=["']([^"']+\.js)["'][^>]*>\s*<\/script>/gi, (m, src) => { const e = get(src); return e ? '<script>\n' + e.data + '\n<\/script>' : m })
    .replace(/(<img\b[^>]*?src=)["']([^"']+)["']/gi, (m, pre, src) => { if (/^(https?:|data:)/i.test(src)) return m; const e = get(src); return e ? pre + '"' + assetUrl(e) + '"' : m })
    // CSS url(...) → the asset (background images, fonts). runs LAST, so it also catches url()s in inlined <style>/css.
    .replace(/url\(\s*(['"]?)([^'")]+\.(?:png|jpe?g|gif|webp|svg|woff2?|ttf|otf))\1\s*\)/gi, (m, q, ref) => { if (/^(https?:|data:)/i.test(ref)) return m; const e = get(ref); return e ? 'url("' + assetUrl(e) + '")' : m })
    // a NESTED <iframe src="x.html"> → bundle that page RECURSIVELY and inline it as srcdoc. this is how a
    // multi-file template runs at file:// — the inner page keeps its OWN viewport (a phone frame iframing a game).
    .replace(/<iframe\b([^>]*?)\ssrc=["']([^"']+\.html?)["']([^>]*)>/gi, (m, pre, src, post) => {
      if (/^(https?:|data:)/i.test(src)) return m
      const e = get(src); if (!e) return m
      const inner = window.bundleSandbox(e.data).replace(/&/g, '&amp;').replace(/"/g, '&quot;')   // escape for the srcdoc attribute
      return '<iframe' + pre + post + ' srcdoc="' + inner + '">'
    })
}

syncEmpty()   // start empty → the brand shows
