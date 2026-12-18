// lb-weather-air.js — air quality hero card
// FOR HUMANS: bottom hero bar — AQI, PM2.5, PM10, ozone, dust.
//   colored jewel dot next to lungs indicates air quality level.
//   hides if all air widgets toggled off in clock-settings.
// FOR AI:
//   1. reads window.WX.D, window.WX.enabled, window.WX.rt, window.WX.r1, window.WX.cardData
//   2. mount point: #wx-air-wrap
//   3. calls window.wirePillExpand (defined in lb-weather-hero.js)
//   4. window.renderAirHero — called by lb-weather-data after fetch

// ── notes for refactor ────────────────────────────────────────
// aqiLabel duplicated from lb-weather-data.js (cardData).
// at refactor: expose via window.WX.aqiLabel.
// ─────────────────────────────────────────────────────────────

window.renderAirHero = function renderAirHero() {
  const { D, enabled, rt, r1, cardData } = window.WX || {}
  const wrap = document.getElementById('wx-air-wrap')
  if (!wrap) return
  if (!enabled('bar-air')) { wrap.innerHTML = ''; return }
  const d = D || {}
  if (!d.aqi && !d.pm25) { wrap.innerHTML = ''; return }

  const aqiLabel = v => v==null?'—':v<=50?'Good':v<=100?'Moderate':v<=150?'Unhealthy for sensitive':v<=200?'Unhealthy':'Very unhealthy'
  const aqi   = d.aqi
  const color = aqi==null?'#22c55e':aqi<=50?'#22c55e':aqi<=100?'#eab308':aqi<=150?'#f97316':aqi<=200?'#ef4444':'#7c3aed'
  const lbl   = aqiLabel(aqi)

  const _dust = `<svg width="20" height="12" viewBox="0 0 52 30"><path d="M4,28 Q3,22 7,20 Q5,12 13,13 Q13,7 20,8 Q24,3 30,7 Q36,4 38,10 Q44,10 46,18 Q50,20 49,28 Z" fill="currentColor" opacity="0.45"/><path d="M0,28 Q1,24 4,24 Q2,18 7,18 Q6,11 13,12 Q14,5 21,7 Q25,1 32,6 Q38,2 41,9 Q47,9 49,17 Q53,20 52,28 Z" fill="currentColor" opacity="0.18"/></svg>`

  const pills = sortPills('order-air-pills', [
    aqi    != null ? { widget: 'aqi',   label: '🫁',      val: String(rt(aqi)) }    : null,
    d.pm25 != null ? { widget: 'pm25',  label: '🫯₂.₅',  val: r1(d.pm25) + ' µg' } : null,
    d.pm10 != null ? { widget: 'pm10',  label: '🫯₁₀',   val: r1(d.pm10) + ' µg' } : null,
    d.ozone!= null ? { widget: 'ozone', label: 'O₃',      val: rt(d.ozone) + ' µg' } : null,
    d.dust != null ? { widget: 'dust',  label: _dust,      val: rt(d.dust)  + ' µg' } : null,
  ].filter(p => p && enabled(p.widget)))

  if (!pills.length) { wrap.innerHTML = ''; return }

  const icon = `🫁<span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:${color};box-shadow:0 0 8px ${color};vertical-align:middle;margin-left:6px;"></span>`

  // cardData already destructured at top of fn — do NOT redeclare (SyntaxError)
  const hero = document.createElement('div')
  hero.className = 'wx-hero'
  hero.innerHTML = `
    <div class="wx-bar-top">
      <div class="wx-hero-left">
        <div class="wx-hero-icon">${icon}</div>
        <div class="wx-hero-temp" style="font-size:var(--wx-text);">${lbl}</div>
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
  window.wireBar(hero)
}
