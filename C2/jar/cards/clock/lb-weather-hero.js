// lb-weather-hero.js — main weather hero card
// FOR HUMANS: the first hero bar — current temp, icon, condition pills.
//   click a pill → expand row opens below with pairs + ⓘ tutorial.
//   reads widget visibility from clock-settings.
// FOR AI:
//   1. reads window.WX.D, window.WX.enabled, window.WX.rt, window.WX.cardData
//   2. mount point: #wx-hero-wrap
//   3. wireBar(hero) — shared, also used by sky and air
//   4. window.renderHero — called by lb-weather-data after fetch

// ── notes for refactor ────────────────────────────────────────
// wireBar is used by all three hero files.
// at refactor: move to lb-weather-shared.js or lb-utils.js.
// expand-bar-test.html is the prototype — read it first.
// ─────────────────────────────────────────────────────────────

// ── sortPills — shared by all three hero render files ─────────
window.sortPills = function sortPills(listId, pills) {
  let order = {}
  try { order = JSON.parse(localStorage.getItem('clock-widget-order') || '{}') } catch {}
  const saved = order[listId] || []
  if (!saved.length) return pills
  return pills.slice().sort((a, b) => {
    const ai = saved.indexOf(a.widget)
    const bi = saved.indexOf(b.widget)
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi)
  })
}

// ── buildPanel — pre-render one expand panel ──────────────────
// returns '' if no pairs. called at render time, not click time.
window.buildPanel = function buildPanel(widget, cd) {
  if (!cd?.pairs) return ''
  const tutId  = 'wx-tut-' + widget
  const tutOpen = localStorage.getItem(tutId) === '1'

  const pairsHTML = cd.pairs.map(p =>
    `<div class="wx-pair"><span class="wx-pair-key">${p.key}</span><span class="wx-pair-val">${p.val}</span></div>`
  ).join('')

  const tutHTML = cd.tutorial?.length ? `
    <div class="wx-tutorial${tutOpen ? ' open' : ''}" id="${tutId}">
      ${cd.tutorial.map(t => `<div class="wx-tut-row">${t}</div>`).join('')}
      <button class="wx-info-btn" data-tut="${tutId}">ⓘ</button>
    </div>` : ''

  const infoBtn = cd.tutorial?.length
    ? `<button class="wx-info-btn" data-tut="${tutId}">ⓘ</button>` : ''

  return `
    <div class="wx-bar-expand" id="wx-panel-${widget}">
      <div class="wx-pairs-row">${pairsHTML}${infoBtn}</div>
      ${tutHTML}
    </div>`
}

// ── wireBar — test-file pattern, applied to a hero card ───────
// pre-rendered panels already in DOM. just show/hide + ⓘ toggle.
window.wireBar = function wireBar(hero) {
  // pill button clicks
  hero.querySelectorAll('.wx-pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target
      const was      = btn.classList.contains('active')

      hero.querySelectorAll('.wx-pill-btn').forEach(b => b.classList.remove('active'))
      hero.querySelectorAll('.wx-bar-expand').forEach(p => p.classList.remove('open'))

      if (!was) {
        btn.classList.add('active')
        hero.querySelector('#' + targetId)?.classList.add('open')
      }
    })
  })

  // ⓘ tutorial toggle — event delegation, one listener per hero
  hero.addEventListener('click', e => {
    const btn = e.target.closest('.wx-info-btn')
    if (!btn) return
    e.stopPropagation()
    const tutId = btn.dataset.tut
    const tut   = document.getElementById(tutId)
    if (!tut) return
    tut.classList.toggle('open')
    localStorage.setItem(tutId, tut.classList.contains('open') ? '1' : '0')
  })
}

window.renderHero = function renderHero() {
  const { D, enabled, rt, WX_ICON, WX_DESC, cardData } = window.WX || {}
  const wrap = document.getElementById('wx-hero-wrap')
  if (!wrap) return
  if (!enabled('bar-weather')) { wrap.innerHTML = ''; return }
  if (!D?.temp) { wrap.innerHTML = ''; return }

  const d    = D
  const icon = WX_ICON[d.code] || '⛅'
  const temp = d.temp != null ? rt(d.temp) + '°F' : '—'
  const desc = WX_DESC[d.code] || ''

  const _gauge = `<svg width="18" height="18" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.25"/><path d="M 7.4,28.6 A 15,15 0 1,1 28.6,28.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.55"/><line x1="18" y1="18" x2="25.8" y2="10.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.85"/><circle cx="18" cy="18" r="2" fill="currentColor" opacity="0.8"/></svg>`

  const pills = sortPills('order-weather-pills', [
    { widget: 'feels',      label: '🌡️',  val: d.feels!=null?rt(d.feels)+'°F':'—' },
    d.humidity  != null ? { widget: 'humidity',   label: '💦',   val: rt(d.humidity)+'%' }        : null,
    d.dewpoint  != null ? { widget: 'dewpoint',   label: '💧',   val: rt(d.dewpoint)+'°F' }       : null,
    d.rain      != null ? { widget: 'rain',       label: '🌧️',  val: d.rain+'%' }                 : null,
    d.wind      != null ? { widget: 'wind',       label: '🌬️',  val: rt(d.wind)+' mph' }          : null,
    d.windGusts != null ? { widget: 'gusts',      label: '🌬️↑', val: rt(d.windGusts)+' mph' }     : null,
    d.pressure  != null ? { widget: 'pressure',   label: _gauge, val: rt(d.pressure)+' hPa' }     : null,
    d.snowNow   != null && d.snowNow > 0 ? { widget: 'snow-depth', label: '❄️', val: rt(d.snowNow)+'"' } : null,
  ].filter(p => p && enabled(p.widget)))

  if (!pills.length && !enabled('weather')) { wrap.innerHTML = ''; return }

  const hero = document.createElement('div')
  hero.className = 'wx-hero'

  // ── top row: left section + pill buttons ──────────────────
  hero.innerHTML = `
    <div class="wx-bar-top">
      <div class="wx-hero-left">
        <div class="wx-hero-top-left">
          <div class="wx-hero-icon">${icon}</div>
          <div class="wx-hero-temp">${temp}</div>
        </div>
        <div class="wx-hero-desc">${desc}</div>
      </div>
      <div class="wx-bar-pills">
        ${pills.map(p => `
          <button class="wx-pill-btn${cardData(p.widget)?.pairs ? '' : ' no-expand'}"
            data-widget="${p.widget}"
            ${cardData(p.widget)?.pairs ? `data-target="wx-panel-${p.widget}"` : ''}>
            <div class="wx-pill-label">${p.label}</div>
            <div class="wx-pill-val">${p.val}</div>
          </button>`).join('')}
      </div>
    </div>
    ${pills.map(p => buildPanel(p.widget, cardData(p.widget))).join('')}`

  wrap.innerHTML = ''
  wrap.appendChild(hero)
  wireBar(hero)
}
