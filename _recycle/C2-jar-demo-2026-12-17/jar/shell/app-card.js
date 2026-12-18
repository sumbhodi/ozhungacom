// app-card.js — THE VANILLA ABSTRACTION (the "better bean"): run ANY self-contained app through the
// card builder. a working app (its own index.html) + an iframe + makeCard = a toto card. nothing gets
// re-implemented per card — you point a card at the app. (this is forge.js's woodshop trick, generalized.)
//
// also exports ozPopup — the ONE modular overlay every tip / pop-up uses: ✕ · click-outside · Esc.

// run an app in a card:  appCard({ id, icon, title, src, skin?, bottom?, settingsSrc?, homeSrc? })
// settingsSrc → the app's internal settings PAGE. when present the card wears the standard ⚙ gear, and it
// swaps the iframe between the home page and that settings page (settings-or-content, at the iframe level —
// no bespoke in-app nav). homeSrc() lets the home page be computed live (e.g. the clock's themed page).
window.appCard = function (o) {
  const frame = htmlNode(`<iframe class="app-frame" src="${o.src}" title="${o.title || o.id}"></iframe>`)
  const card = window.makeCard({
    id: o.id, icon: o.icon, title: o.title || o.id,
    skin: o.skin || 'card-app', body: frame,
    jewels: false, stop: false, bottom: o.bottom !== false,
  })
  if (o.settingsSrc) {
    const head = card.querySelector('.card-head')
    if (head) {
      const gear = htmlNode('<button class="ab-gear card-gear" type="button" title="settings">⚙️</button>')
      const homeSrc = () => (typeof o.homeSrc === 'function' ? o.homeSrc() : o.src)
      let onSettings = false
      gear.addEventListener('mousedown', e => e.stopPropagation())
      gear.addEventListener('click', e => {
        e.stopPropagation()
        onSettings = !onSettings
        frame.setAttribute('src', onSettings ? o.settingsSrc : homeSrc())   // clock OR settings — the iframe shows one page
        gear.classList.toggle('on', onSettings)
      })
      head.appendChild(gear)
    }
  }
  return card
}

// the ONE pop-up. content: { icon?, title?, meta?, body } — body is a string or a DOM node.
// opens over everything; closes on the ✕, a click outside the box, or Esc. returns close().
window.ozPopup = function (content) {
  content = content || {}
  const ov = htmlNode(`<div class="oz-pop">
    <div class="oz-pop-box">
      <button class="oz-pop-x" title="close">✕</button>
      <div class="oz-pop-head">
        ${content.icon ? `<span class="oz-pop-icon">${content.icon}</span>` : ''}
        ${content.title ? `<span class="oz-pop-title">${content.title}</span>` : ''}
        ${content.meta ? `<span class="oz-pop-meta">${content.meta}</span>` : ''}
      </div>
      <div class="oz-pop-body"></div>
    </div>
  </div>`)
  const body = ov.querySelector('.oz-pop-body')
  if (content.body instanceof Node) body.appendChild(content.body)
  else body.textContent = content.body || ''

  function close() { ov.remove(); document.removeEventListener('keydown', onEsc) }
  function onEsc(e) { if (e.key === 'Escape') close() }
  ov.addEventListener('click', e => { if (e.target === ov) close() })   // click outside the box
  ov.querySelector('.oz-pop-x').addEventListener('click', close)
  document.addEventListener('keydown', onEsc)
  document.body.appendChild(ov)
  return close
}

// register the clock card — the REAL clock app, run THROUGH the card builder (zero re-implementation).
window.CARD_BUILDERS = window.CARD_BUILDERS || {}
window.CARD_BUILDERS.clock = () => window.appCard({
  id: 'clock', icon: '🕐', title: 'clock',
  src: 'cards/clock/clock.html',
  settingsSrc: 'cards/clock/clock-settings.html',
  // home returns to the THEMED clock page (retro is its own file), so closing settings lands on the right face
  homeSrc: () => 'cards/clock/' + (localStorage.getItem('clock-theme') === 'retro' ? 'clock-retro.html' : 'clock.html'),
})

// app-card iframes can't reach window.parent at file:// — they postMessage instead. open the 💉
// injection card when one asks (e.g. the woodshop's read-only intake block → "edit in injections").
window.addEventListener('message', e => {
  if (e && e.data === 'oz-open-injection' && window.toggleCard) window.toggleCard('folder', true)
})
