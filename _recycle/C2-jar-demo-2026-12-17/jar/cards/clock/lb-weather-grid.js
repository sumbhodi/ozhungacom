// lb-weather-grid.js — snow-depth grid card (seasonal)
// FOR HUMANS: the expandable card below the heroes.
//   shows snow depth only when there's snow on the ground.
//   each card hides if its data is zero or absent.
//   click card → expands detail rows. click again or outside → collapses.
// FOR AI:
//   1. reads window.WX.D, window.WX.cardData
//   2. WX_SET hardcoded here: ['snow-depth'] — rain/precip moved into the hero
//   3. mount point: #wx-grid
//   4. click-outside listener: document click, skips .wx-card and .wx-topbar
//   5. window.renderGrid — called by lb-weather-data after fetch

// ── notes for refactor ────────────────────────────────────────
// WX_SET could move to lb-weather-data.js and be published on window.WX.
// grid cards are a legacy pattern — heroes replaced most of them.
// at refactor: evaluate if grid is still needed at all.
// ─────────────────────────────────────────────────────────────

const WX_SET = ['snow-depth']   // precip-total + hourly-rain now live in the weather hero's rain pill

window.renderGrid = function renderGrid() {
  const { D, cardData } = window.WX || {}
  const grid = document.getElementById('wx-grid')
  if (!grid) return
  grid.innerHTML = ''

  const cards = WX_SET.map(w => {
    const cd = cardData(w)
    if (!cd) return null
    const el = document.createElement('div')
    el.className = 'wx-card'
    el.dataset.widget = w
    el.innerHTML = `
      <div class="wx-card-summary">
        <div class="wx-card-icon">${cd.icon}</div>
        <div class="wx-card-body">
          <div class="wx-card-value">${cd.value}</div>
          <div class="wx-card-label">${cd.label}</div>
          ${cd.sub   ? `<div class="wx-card-sub">${cd.sub}</div>`     : ''}
          ${cd.prose ? `<div class="wx-card-prose">${cd.prose}</div>` : ''}
        </div>
        <div class="wx-card-arrow">▾</div>
      </div>
      <div class="wx-card-detail">
        <div class="wx-card-detail-inner">${cd.detail}</div>
      </div>`
    el.querySelector('.wx-card-summary').addEventListener('click', () => {
      const was = el.classList.contains('open')
      document.querySelectorAll('.wx-card.open').forEach(c => c.classList.remove('open'))
      if (!was) el.classList.add('open')
    })
    return el
  }).filter(Boolean)

  cards.forEach(c => grid.appendChild(c))
}

// click outside collapses open card
document.addEventListener('click', e => {
  if (!e.target.closest('.wx-card') && !e.target.closest('.wx-topbar'))
    document.querySelectorAll('.wx-card.open').forEach(c => c.classList.remove('open'))
})
