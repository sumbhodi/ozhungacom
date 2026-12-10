// lb-weather-sky.js — sky / sun / moon hero card
// FOR HUMANS: the middle hero bar — UV, cloud cover, visibility, moon phase,
//   sunrise/sunset toggle, moonrise/moonset toggle.
//   toggle pills let user pick which value shows collapsed.
//   hides entirely if all sky widgets are toggled off in clock-settings.
// FOR AI:
//   1. reads window.WX.D, window.WX.enabled, window.WX.rt, window.WX.cardData
//   2. mount point: #wx-sky-wrap
//   3. wireToggle — local to this file. handles choice pills with checkmarks.
//   4. calls window.wirePillExpand (defined in lb-weather-hero.js)
//   5. window.renderSkyHero — called by lb-weather-data after fetch

// ── notes for refactor ────────────────────────────────────────
// wireToggle calls renderSkyHero() on choice — re-renders whole card.
// fine for now. at scale: just update the pill text without full re-render.
// solar / lunar widget keys: 'solar', 'lunar' in clock-settings.
// ─────────────────────────────────────────────────────────────

function wireToggle(wrap, widget, pill) {
  const el        = wrap.querySelector(`[data-widget="${widget}"]`)
  const rowExpand = wrap.querySelector('.wx-hero-row-expand')
  if (!el || !pill || !rowExpand) return
  el.addEventListener('click', () => {
    const was = el.classList.contains('active')
    wrap.querySelectorAll('.wx-hero-pill').forEach(p => p.classList.remove('active'))
    rowExpand.innerHTML = ''
    rowExpand.classList.remove('open')
    if (!was) {
      el.classList.add('active')
      const inner = document.createElement('div')
      inner.className = 'wx-card-detail-inner'
      inner.innerHTML = pill.choices.map(c => `
        <div class="wx-toggle-row" data-key="${c.key}">
          <span class="wx-toggle-check">${(localStorage.getItem(pill.storageKey)||'rise') === c.key ? '✓' : ''}</span>
          <span class="wx-toggle-label">${c.label}</span>
          <span class="wx-toggle-val">${c.val}</span>
        </div>`).join('')
      inner.querySelectorAll('.wx-toggle-row').forEach(row => {
        row.addEventListener('click', () => {
          localStorage.setItem(pill.storageKey, row.dataset.key)
          window.renderSkyHero()
        })
      })
      rowExpand.appendChild(inner)
      rowExpand.classList.add('open')
    }
  })
}

window.renderSkyHero = function renderSkyHero() {
  const { D, enabled, rt, cardData } = window.WX || {}
  const wrap = document.getElementById('wx-sky-wrap')
  if (!wrap) return
  if (!enabled('bar-sky')) { wrap.innerHTML = ''; return }
  const d = D || {}
  if (d.uv == null && d.cloudcover == null) { wrap.innerHTML = ''; return }

  const MOON_ICONS = ['🌑','🌒','🌓','🌔','🌕','🌖','🌗','🌘']
  let moonIcon = '🌙'
  try {
    const age = (() => {
      const ref = new Date('2000-01-06'); const now = new Date()
      return ((now - ref) / 86400000) % 29.53
    })()
    moonIcon = MOON_ICONS[Math.floor((age / 29.53) * 8) % 8]
  } catch {}

  const skyLabel = d.cloudcover != null
    ? (d.cloudcover < 10 ? 'Clear sky' : d.cloudcover < 30 ? 'Mostly clear' : d.cloudcover < 70 ? 'Partly cloudy' : 'Overcast')
    : ''

  const pills = sortPills('order-sky-pills', [
    d.uv         != null ? { widget: 'uv',         label: 'UV',  val: String(rt(d.uv)) }                              : null,
    d.uvPeakVal  != null ? { widget: 'uv-peak',    label: 'UV↑', val: String(rt(d.uvPeakVal)) }                       : null,
    d.uvPeakHour != null ? { widget: 'uv-time',    label: 'UV⏱', val: d.uvPeakHour }                                  : null,
    d.cloudcover != null ? { widget: 'cloudcover', label: '🌤️', val: rt(d.cloudcover) + '%' }                        : null,
    d.visibility != null ? { widget: 'visibility', label: '👁',  val: Math.round(d.visibility / 1609) + ' mi' }       : null,
    (() => { const cd = cardData('moon-phase'); return cd ? { widget: 'moon-phase', label: '🌕', val: cd.value } : null })(),
  ].filter(p => p && enabled(p.widget)))

  const sunChoice  = localStorage.getItem('wx-sun-choice')  || 'rise'
  const moonChoice = localStorage.getItem('wx-moon-choice') || 'rise'

  const sunPill  = d.sunrise || d.sunset ? {
    widget: 'sun-toggle', label: '☀️',
    val: sunChoice === 'rise' ? (d.sunrise || '—') : (d.sunset || '—'),
    choices: [
      { key: 'rise', label: 'sunrise', val: d.sunrise || '—' },
      { key: 'set',  label: 'sunset',  val: d.sunset  || '—' },
    ], storageKey: 'wx-sun-choice',
  } : null

  const moonPill = d.moonRise || d.moonSet ? {
    widget: 'moon-toggle', label: '🌙',
    val: moonChoice === 'rise' ? (d.moonRise || '—') : (d.moonSet || '—'),
    choices: [
      { key: 'rise', label: 'moonrise', val: d.moonRise || '—' },
      { key: 'set',  label: 'moonset',  val: d.moonSet  || '—' },
    ], storageKey: 'wx-moon-choice',
  } : null

  const activeSunPill  = enabled('solar') ? sunPill  : null
  const activeMoonPill = enabled('lunar') ? moonPill : null

  if (!pills.length && !activeSunPill && !activeMoonPill) { wrap.innerHTML = ''; return }

  // sun/moon toggle panels — choice selector, not pairs
  const buildTogglePanel = (pill) => {
    if (!pill) return ''
    const stored = localStorage.getItem(pill.storageKey) || 'rise'
    return `
      <div class="wx-bar-expand" id="wx-panel-${pill.widget}">
        ${pill.choices.map(c => `
          <div class="wx-toggle-choice${stored === c.key ? ' active' : ''}"
            data-key="${c.key}" data-storage="${pill.storageKey}">
            <span class="wx-toggle-check">${stored === c.key ? '✓' : ''}</span>
            <span class="wx-pair-key">${c.label}</span>
            <span class="wx-pair-val">${c.val}</span>
          </div>`).join('')}
      </div>`
  }

  const hero = document.createElement('div')
  hero.className = 'wx-hero'
  hero.innerHTML = `
    <div class="wx-bar-top">
      <div class="wx-hero-left">
        <div class="wx-hero-icon">🌞${moonIcon}</div>
        <div class="wx-hero-temp" style="font-size:var(--wx-text);">${skyLabel}</div>
      </div>
      <div class="wx-bar-pills">
        ${pills.map(p => `
          <button class="wx-pill-btn${cardData(p.widget)?.pairs ? '' : ' no-expand'}"
            data-widget="${p.widget}"
            ${cardData(p.widget)?.pairs ? `data-target="wx-panel-${p.widget}"` : ''}>
            <div class="wx-pill-label">${p.label}</div>
            <div class="wx-pill-val">${p.val}</div>
          </button>`).join('')}
        ${activeSunPill ? `
          <button class="wx-pill-btn" data-widget="sun-toggle" data-target="wx-panel-sun-toggle">
            <div class="wx-pill-label">${activeSunPill.label}</div>
            <div class="wx-pill-val">${activeSunPill.val}</div>
          </button>` : ''}
        ${activeMoonPill ? `
          <button class="wx-pill-btn" data-widget="moon-toggle" data-target="wx-panel-moon-toggle">
            <div class="wx-pill-label">${activeMoonPill.label}</div>
            <div class="wx-pill-val">${activeMoonPill.val}</div>
          </button>` : ''}
      </div>
    </div>
    ${pills.map(p => buildPanel(p.widget, cardData(p.widget))).join('')}
    ${buildTogglePanel(activeSunPill)}
    ${buildTogglePanel(activeMoonPill)}`

  wrap.innerHTML = ''
  wrap.appendChild(hero)
  window.wireBar(hero)

  // sun/moon choice rows re-render on selection
  hero.querySelectorAll('.wx-toggle-choice').forEach(row => {
    row.addEventListener('click', () => {
      localStorage.setItem(row.dataset.storage, row.dataset.key)
      window.renderSkyHero()
    })
  })
}
