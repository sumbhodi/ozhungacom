// lb-weather-forecast.js — 8-day forecast bar
// FOR HUMANS: renders the scrollable forecast tiles at the top of the page.
//   reads D and helpers from window.WX (set by lb-weather-data.js).
//   hidden entirely if 'forecast' widget is toggled off in clock-settings.
// FOR AI:
//   1. reads window.WX.D, window.WX.enabled, window.WX.WX_ICON, window.WX.WX_DESC, window.WX.DAYS
//   2. mount point: #wx-fc-bar
//   3. hides bar (display:none) when forecast widget disabled or no data
//   4. window.renderForecastBar — called by lb-weather-data after fetch

window.renderForecastBar = function renderForecastBar() {
  const { D, enabled, WX_ICON, WX_DESC, DAYS } = window.WX || {}
  const bar = document.getElementById('wx-fc-bar')
  if (!bar) return
  if (!D?.fc || !enabled('forecast')) { bar.innerHTML = ''; bar.style.display = 'none'; return }
  bar.style.display = ''
  bar.innerHTML = D.fc.time.map((iso, i) => {
    const date  = new Date(iso + 'T12:00:00')
    const dname = i === 0 ? 'Today' : DAYS[date.getDay()]
    const rain  = D.fc.rain?.[i] ?? 0
    const desc  = WX_DESC[D.fc.codes[i]] || ''
    return `<div class="wx-fc-tile${i===0?' today':''}">
      <div class="wx-fc-tday">${dname}</div>
      <div class="wx-fc-trow">
        <div class="wx-fc-ticon">${WX_ICON[D.fc.codes[i]]||'?'}</div>
        <div class="wx-fc-ttemps">
          <div class="wx-fc-thi">${Math.round(D.fc.hi[i])}°</div>
          <div class="wx-fc-tlo">${Math.round(D.fc.lo[i])}°</div>
        </div>
      </div>
      <div class="wx-fc-tdesc">${desc}</div>
      <div class="wx-fc-train${rain>20?' has-rain':''}">${rain>0?rain+'% rain':''}</div>
    </div>`
  }).join('')
}
