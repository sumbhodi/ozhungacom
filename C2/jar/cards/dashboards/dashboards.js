// dashboards.js — the 🥗 food · 💪 exercise · 🛏️ sleep MONITOR cards.
// 🛏️ sleep + 🥗 food = Sum's REAL data (Google Fit / Nest radar · oz0.3 diet log), shared with consent.
// 💪 exercise still mocked. sleep has a ⚙️ import gear; food is container-tracked (no scale, no photos).
// the oz0.3 originals pull LIVE data from the user's own sources (on-device). toto2 is the
// PUBLIC demo, so these are MOCKED — generic placeholder numbers, badged "demo", NO real or
// personal health data, by design (Satya/privacy: real health data stays local, never in the
// public app). display-only monitor cards:
// metric tiles + CSS bars in the oz dark-card look. no server, no CDN, no Google-Fit.

;(function () {

  // ── shared pieces ─────────────────────────────────────────────────────────
  // a metric tile: big number, label, sub, a tone (good · warn · alert · cool)
  function tile(label, value, sub, tone) {
    return `<div class="dash-tile ${tone || ''}">
      <div class="dash-tile-label">${label}</div>
      <div class="dash-tile-value">${value}</div>
      <div class="dash-tile-sub">${sub || ''}</div>
    </div>`
  }
  // a labelled progress bar (pct 0–100, a color)
  function bar(label, pct, color, right) {
    return `<div class="dash-bar-row">
      <span class="dash-bar-label">${label}</span>
      <span class="dash-bar-track"><span class="dash-bar-fill" style="width:${pct}%;background:${color}"></span></span>
      <span class="dash-bar-right">${right || pct + '%'}</span>
    </div>`
  }
  // a column chart from [{h:0-100, c:color, k:label}] — pure CSS, no Chart.js
  function cols(data) {
    return `<div class="dash-cols">${data.map(d =>
      `<div class="dash-col"><span class="dash-col-bar" style="height:${d.h}%;background:${d.c}"></span><span class="dash-col-key">${d.k}</span></div>`
    ).join('')}</div>`
  }
  // every monitor card rides the ONE chrome (window.makeCard) → a top bar (icon · title · ctrls)
  // AND a bottom resize bar (the ⇕ slider), tokens, collapse — same as every other card. the
  // glass-box data badge (+ optional ⚙️ control) goes in the head's ctrls slot. opts:
  //   { badge, live, lav, badgeTitle, gear } — live = the warm "real" badge · lav = wellness lavender.
  function dashCard(id, icon, title, bodyHTML, opts) {
    opts = opts || {}
    const badge = document.createElement('span')
    badge.className = 'dash-demo' + (opts.live ? ' dash-live' : '')
    badge.title = opts.badgeTitle || 'placeholder data — the live version reads your own sources, on your device'
    badge.textContent = opts.badge || 'demo'
    return window.makeCard({
      id, icon, title,
      skin: 'p-dash' + (opts.lav ? ' dash-lav' : ''),
      topbar: opts.gear ? [badge, opts.gear] : badge,
      body: `<div class="dash-body">${bodyHTML}</div>`,
      bottom: 'cards/dashboards/wellness-mp-bottom.png',   // 🧘 the studio FLOOR — the ⇕ resize bar is textured wood, framing the card top (windows) + bottom (floor)
    })
  }
  const C = { good: 'var(--ok)', warn: 'var(--warn)', alert: 'var(--bad)', rem: 'var(--lav)', cool: 'var(--cool)', light: '#38bdf8' }

  // ── 🖨 THE PRINT BEAN — shared clinician-report styling (Sum's LCSW session-prep format) + the print
  //    mechanism. each wellness card builds its own report body and hands the full HTML to wellnessPrint(). ──
  const REPORT_CSS = `@page { margin: 16mm; } * { box-sizing: border-box; }
    body { font: 13px/1.55 -apple-system, "Segoe UI", Roboto, sans-serif; color: #1a1a1a; margin: 0; }
    h1 { font-size: 24px; font-weight: 800; margin: 0 0 2px; color: #111; }
    .subtitle { color: #555; font-size: 13px; }
    hr { border: none; border-top: 1px solid #ddd; margin: 14px 0; }
    table.scope { width: 100%; border-collapse: collapse; margin: 4px 0 20px; font-size: 13px; }
    table.scope th { background: #334155; color: #fff; text-align: left; padding: 9px 12px; font-weight: 700; }
    table.scope th.t { text-align: right; width: 150px; }
    table.scope td { padding: 8px 12px; border: 1px solid #e2e2e2; }
    table.scope td.t { text-align: right; white-space: nowrap; color: #555; font-variant-numeric: tabular-nums; }
    table.scope tr.note td { background: #fdf6e3; }
    h2 { font-size: 16px; font-weight: 800; color: #b91c1c; margin: 22px 0 8px; }
    ul { margin: 0 0 6px; padding-left: 20px; } li { margin-bottom: 5px; } li b { color: #111; }
    .warn { color: #b45309; margin: 6px 0; font-weight: 600; }
    table.days { width: 100%; border-collapse: collapse; font-size: 12px; margin: 4px 0; }
    table.days th, table.days td { text-align: left; padding: 7px 9px; border-bottom: 1px solid #e2e2e2; vertical-align: top; }
    table.days th { color: #555; text-transform: uppercase; font-size: 10px; letter-spacing: .5px; }
    table.days td.d { font-weight: 600; white-space: nowrap; } table.days td.n { text-align: right; font-variant-numeric: tabular-nums; width: 72px; } .z { color: #999; }
    .notes-box { border: 1px solid #ddd; border-radius: 6px; padding: 11px 14px; margin: 4px 0; white-space: pre-wrap; }
    .foot { margin-top: 22px; font-size: 11px; color: #666; border-top: 1px solid #ddd; padding-top: 10px; }`
  const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  function wellnessPrint(html) { window.printDoc(html) }   // the shared print bean (shell/cards.js) → Print / Save as PDF

  // ── 🛏️ sleep — a CLINICAL SLEEP REPORT, ported from oz0.3 (the layout Sum liked) with his REAL Google
  //    Fit + Nest Hub Soli radar + Govee data (shared with consent). built by a clinical insomniac the
  //    medical + sleep-app industries failed — provider-grade, his data, his device. ↻ re-pulls live. ──
  const fmt = m => { m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm' }
  const dayLtr = d => (d.split(' ')[0] || '·')[0]
  // the REAL current date (local), so the "today" buttons know what day it actually is — not the latest data date
  const todayIso = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }

  // Sum’s real 25-night set + food data — moved to dashboards-data.js (window.DASH_DATA)
  // same split as tiptap-templates-novella.js: static data in its own file.
  const REAL         = window.DASH_DATA.sleep.real
  const LAT          = window.DASH_DATA.sleep.lat
  const NOTE_PATTERN = window.DASH_DATA.sleep.notes.pattern
  const NOTE_TOTO    = window.DASH_DATA.sleep.notes.toto

  // ── the sleep "log" — BORROWED from the food log: a windowed COLUMN view (nights = the x-axis, swipe
  //    ←/→ through them) with day · 3-day · week · month + latest. the tiles RECOMPUTE from the window. ──
  const dShiftIso = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
  const latestIsoOf = ns => { const xs = ns.map(n => n.iso).filter(Boolean).sort(); return xs[xs.length - 1] || '2026-03-29' }
  const isoSpan = (range, end) => { const out = []; for (let d = dShiftIso(end, -(range - 1)); d <= end; d = dShiftIso(d, 1)) out.push(d); return out }
  const windowNights = (ns, range, end) => { const lo = dShiftIso(end, -(range - 1)); return ns.filter(n => n.iso && n.iso >= lo && n.iso <= end) }
  const rangeLabel = (range, end) => range === 1 ? labelDate(end) : labelDate(dShiftIso(end, -(range - 1))) + ' → ' + labelDate(end)
  const statsOf = ns => { const v = ns.filter(n => (+n.deep || 0) + (+n.rem || 0) + (+n.awake || 0) > 0); const k = v.length || 1; const a = f => Math.round(v.reduce((s, x) => s + (+f(x) || 0), 0) / k); return { deep: a(n => n.deep), rem: a(n => n.rem), awake: a(n => n.awake), eff: a(n => n.eff), count: v.length } }
  // oz0.3 originals: a color-coded bar per night for the two heroes — ⏱ time-to-sleep + 🌊 deep — then a
  // catch-all matrix for the rest (rem · eff · times). DEEP: 60+ green · <15 red · middle yellow.
  // TIME-TO-SLEEP is golf — low is good: ≤60 green · ≤150 yellow · more red.
  const deepCol = m => m == null ? 'var(--line)' : m >= 60 ? C.good : m < 15 ? C.alert : C.warn
  const ttsCol = a => a == null ? 'var(--line)' : a <= 60 ? C.good : a <= 150 ? C.warn : C.alert
  // a value-labelled bar chart (the oz0.3 look): value on top · colored bar · weekday under
  const sBars = data => `<div class="sb-chart"><div class="dash-cols">${data.map(d => `<div class="dash-col"><span class="sb-val">${d.v}</span><span class="dash-col-bar" style="height:${d.h}%;background:${d.c}"></span><span class="dash-col-key">${d.k}</span></div>`).join('')}</div></div>`
  // the catch-all — the rest of the metrics as isolated rows (deep + time-to-sleep are the bars above)
  // each entry: [label, valueFn, classFn, attrFn|null] — attrFn returns extra HTML attributes for the <td>
  const SW_METRICS = [
    ['☁ light',       n => n && n.light > 0 ? n.light + 'm' : '—',                 () => 'sub',                                                                          null],
    ['🌀 rem',         n => n && n.rem ? n.rem + 'm' : '—',                          n => !n || !n.rem ? 'z' : (n.rem >= 90 ? 'ok' : (n.rem < 60 ? 'bad' : '')),         null],
    ['⚡ eff',         n => n && n.eff ? n.eff + '%' : '—',                          n => !n || !n.eff ? 'z' : (n.eff >= 85 ? 'ok' : (n.eff < 70 ? 'bad' : '')),         null],
    ['🛏 lights off',  n => n && (n.lightsoff || n.out) ? (n.lightsoff || n.out) : '—', () => 'sub',                                                                      null],
    ['⏰ out of bed',  n => n && (n.outbed || n.wake) ? (n.outbed || n.wake) : '—', () => 'sub',                                                                          null],
    ['📝 note',        n => n && n.note ? n.note.slice(0, 14) + (n.note.length > 14 ? '…' : '') : '', () => 'sub', n => n && n.note ? `title="${n.note.replace(/"/g, '&quot;')}"` : ''],
  ]
  const sNav = (end) => `<div class="fc-logctrl"><button class="fc-arrow" data-arrow="-7" title="previous week">←</button><div class="sw-weeklabel">${rangeLabel(7, end)}</div><button class="fc-range fc-today-mid" data-today="1" title="jump to this week">today</button><button class="fc-arrow" data-arrow="7" title="next week">→</button></div>`
  const sTiles = (s, label) => { const fill = Math.min(100, Math.round(100 * s.deep / 90)); return `
      <div class="dash-tiles">
        ${tile('⏱️ awake in bed', s.awake ? fmt(s.awake) : '—', 'avg over ' + s.count + ' night' + (s.count === 1 ? '' : 's') + ' · goal &lt;30m', s.awake <= 60 ? 'good' : 'warn')}
        ${tile('🌊 deep', s.deep + 'm', 'goal 90–120m · 3-mo baseline 25m', s.deep >= 90 ? 'good' : 'warn')}
        ${tile('🌀 rem', s.rem + 'm', 'goal 90–120m', 'cool')}
      </div>
      <div class="dash-block">
        <div class="dash-block-label">🌊 deep-sleep tank · ${s.deep}m of 90m min · ${label}</div>
        <div class="sleep-tank"><span class="sleep-tank-fill" style="width:${fill}%">${s.deep}m</span><span class="sleep-tank-miss" style="width:${100 - fill}%">−${Math.max(0, 90 - s.deep)}m</span></div>
        <div class="sleep-tank-scale"><span>0</span><span class="ok">90m min</span><span>120m ideal</span></div>
      </div>` }
  const swMatrix = (end, nights) => {
    const byIso = {}; nights.forEach(n => { if (n.iso) byIso[n.iso] = n })
    const days = isoSpan(7, end)
    const head = `<tr><th class="sw-m">night</th>${days.map(d => `<th>${labelDate(d)}</th>`).join('')}</tr>`
    const rows = SW_METRICS.map(([label, val, cls, attr]) => `<tr><td class="sw-m">${label}</td>${days.map(d => { const n = byIso[d]; const a = attr ? attr(n) : ''; return `<td class="${cls(n)}"${a ? ' ' + a : ''}>${val(n)}</td>` }).join('')}</tr>`).join('')
    return `<div class="sw-wrap"><table class="sw-tbl"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`
  }
  const sNightsHTML = (range, end, nights) => {
    const byIso = {}; nights.forEach(n => { if (n.iso) byIso[n.iso] = n })
    const days = isoSpan(7, end)
    const wk = d => labelDate(d).split(' ')[0]   // weekday: Mon · Tue …
    const tts = days.map(d => { const n = byIso[d], v = n && n.awake ? n.awake : null; return { v: v ? fmt(v) : '—', h: v == null ? 0 : Math.min(100, Math.round(100 * v / 300)), c: ttsCol(v), k: wk(d) } })
    const dp = days.map(d => { const n = byIso[d], v = n && n.deep != null ? n.deep : null; return { v: v ? v + 'm' : '—', h: v == null ? 0 : Math.min(100, Math.round(100 * v / 120)), c: deepCol(v), k: wk(d) } })
    return sNav(end)
      + `<div class="dash-block"><div class="dash-block-label">⏱ time to sleep · awake in bed by night · goal &lt;30m</div>${sBars(tts)}</div>`
      + `<div class="dash-block"><div class="dash-block-label">🌊 deep sleep by night · goal 90m</div>${sBars(dp)}</div>`
      + `<div class="dash-block"><div class="dash-block-label">📋 the rest · rem · eff · times</div>${swMatrix(end, nights)}</div>`
  }

  // the journal's 48-hour view — the last TWO nights, JUST what the user entered (in bed · lights off · awake ·
  //  up + the dream for that night). the night reads on the day you went to bed; clinical stats live in the scope.
  function sleepLast48(nights, end) {
    const recent = nights.filter(n => n.iso && n.iso <= end).sort((a, b) => (a.iso < b.iso ? 1 : -1)).slice(0, 2)
    if (!recent.length) return '<div class="sleep-ts-soon">no nights logged yet — log one on the right →</div>'
    return recent.map(n => {
      const lightsOff = n.lightsoff || n.out || '—', up = n.outbed || n.wake || '—', inBed = n.inbed || ''
      const awake = n.awake ? fmt(n.awake) : '—', dream = n.note ? esc(n.note) : ''
      return `<div class="s48-night">
        <div class="s48-day">${esc(n.d)}</div>
        <div class="s48-rows">${inBed ? `<div><span>🛌 in bed</span><b>${esc(inBed)}</b></div>` : ''}<div><span>🛏 lights off</span><b>${esc(lightsOff)}</b></div><div><span>⏱ awake</span><b>${awake}</b></div><div><span>⏰ up</span><b>${esc(up)}</b></div></div>
        <div class="s48-dream${dream ? '' : ' s48-empty'}">🌙 ${dream || 'no dream noted'}</div>
      </div>`
    }).join('')
  }
  function sleepBody(R, notes, range, end, showLat) {
    notes = notes || { pattern: NOTE_PATTERN, toto: NOTE_TOTO }
    showLat = showLat !== false
    const N = R.nights; range = range || 7; end = end || latestIsoOf(N)
    const win = windowNights(N, range, end)
    const dream = (() => { try { return esc(localStorage.getItem('toto_sleep_dream') || '') } catch (_) { return '' } })()
    return `
      <div class="dash-sub dash-osc">
      <div class="dash-sub-head" data-sub="osc">🩺 SLEEP SCOPE<span class="dash-sub-caret">▼</span></div>
      <div class="dash-sub-body">
        <div class="sleep-rpt">
          <div class="sleep-rpt-title">Sleep Report · ${R.week}</div>
          <div class="sleep-rpt-sub">Google Fit + Nest Hub Soli radar + Govee lights · patient: Sum Bhodi · for clinical reference</div>
        </div>
        <div class="sleep-tiles">${sTiles(statsOf(win), rangeLabel(range, end))}</div>
        <div class="sleep-nights">${sNightsHTML(range, end, N)}</div>
        ${showLat ? `<div class="dash-block sleep-lat">
          <div class="dash-block-label">⏱️ sleep-onset latency · 15 nights tracked · goal &lt;20m<button class="sleep-lat-x" title="hide this — it's my data, not yours">✕</button></div>
          ${cols(LAT.map(min => ({ h: Math.min(100, Math.round(100 * min / 480)), c: min <= 20 ? C.good : (min <= 90 ? C.warn : C.alert), k: '' })))}
          <div class="sleep-lat-stat">median <b>67m</b> · best <b>8m</b> · worst <b>7h 27m</b> — fell asleep 8:27 AM (goal &lt;20m). <b>I didn’t know it took me this long until I tracked it.</b></div>
        </div>` : ''}
        <div class="dash-foot">the medical system and the sleep-app industry failed a clinical insomniac — so he built his own sleep study. provider-grade, his data, his device. live re-pull is Google Fit via the MCP (↻ · re-auth: <code>npm run setup</code>).</div>
      </div>
      <div class="dash-sub-slider" data-sub="osc" title="drag to resize">⇕</div>
      </div>
      <div class="dash-sub dash-journal-card">
      <div class="dash-sub-head" data-sub="journal">📓 THE JOURNAL<span class="dash-sub-caret">▼</span></div>
      <div class="dash-sub-body">
        <div class="journal-pages">
        <div class="journal-page left">
          <button class="fc-print-food sleep-print">🖨 print this week for your clinician</button>
          <div class="dash-block"><div class="dash-block-label">🌙 the last 48 hours · just what you logged</div>${sleepLast48(N, end)}</div>
          <div class="dash-block"><div class="dash-block-label">⚠ clinical pattern · ✎ editable — you or the AI</div>
            <div class="dash-note" contenteditable="true" spellcheck="false" data-note="pattern" data-ph="＋ clinical pattern — write what the data shows, or let the AI. clear it to delete.">${notes.pattern}</div></div>
          <div class="dash-block"><div class="dash-block-label">🐕 toto's note · ✎ editable</div>
            <div class="dash-note toto" contenteditable="true" spellcheck="false" data-note="toto" data-ph="＋ a note — the AI writes here when it has something to say, or you do. clear to delete.">${notes.toto}</div></div>
        </div>
        <div class="journal-page right">
          <div class="dash-block sleep-entry">
            <div class="dash-block-label">＋ log a night · only the date is required</div>
            <div class="sleep-entry-grid">
              <label>night<input type="date" class="se-in" data-k="date"></label>
              <label>in bed<input type="time" class="se-in" data-k="inbed"></label>
              <label>lights off<input type="time" class="se-in" data-k="lightsoff"></label>
              <label>minutes awake<input type="number" min="0" class="se-in" data-k="awake"></label>
              <label>out of bed<input type="time" class="se-in" data-k="out"></label>
              <label>sleep onset · min<input type="number" min="0" class="se-in" data-k="onset"></label>
              <label>deep · min<input type="number" min="0" class="se-in" data-k="deep"></label>
              <label>rem · min<input type="number" min="0" class="se-in" data-k="rem"></label>
              <label>light · min<input type="number" min="0" class="se-in" data-k="light"></label>
              <label>efficiency · %<input type="number" min="0" max="100" class="se-in" data-k="eff"></label>
            </div>
            <button class="se-add">＋ add night</button>
            <div class="sleep-entry-foot">just the times you know — in bed, lights off, awake, up. the staging numbers (deep · rem · eff) fill in from a watch / Fit import (⚙️ above).</div>
          </div>
          <div class="dash-block"><div class="dash-block-label">🌙 dream journal · tonight</div>
            <textarea class="jrnl-note sleep-dream" spellcheck="false" placeholder="what did you dream? · fragments · the feeling of it · the one image that stayed…">${dream}</textarea></div>
        </div>
        </div>
      </div>
      <div class="dash-sub-slider" data-sub="journal" title="drag to resize">⇕</div>
      </div>`
  }

  // ── data-import / onboarding ── the ⚙️ gear opens a SETUP panel that walks you through the (kafkaesque)
  //    Samsung/Google export dance, then a ＋ drops the .zip/.json/.csv into the cache → re-renders the card.
  //    parsed in your browser, never sent. the live OAuth re-pull belongs to the native build (oz0.3). ──
  const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const labelDate = s => { const d = new Date(String(s).slice(0, 10) + 'T12:00:00'); return isNaN(d) ? String(s) : dayName[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate() }
  // ── SLEEP NIGHTS — ONE persisted store, ONE shape. import · manual · AI all write here. (the refactor:
  //    nights lived only in-memory → manual adds + imports were LOST on reload. 5 R's: normalizeNight is the
  //    one factory — reuse + pick-one-shape; the store persists — recover; the model is plain + importable.) ──
  const SLEEP_NIGHTS_KEY = 'toto_sleep_nights'
  function normalizeNight(raw) {
    raw = raw || {}
    const iso = String(raw.iso || raw.date || '').slice(0, 10)
    return {
      iso, d: raw.d || labelDate(iso) || '—',
      out:   raw.out  || raw.lightsOut || '—',
      wake:  raw.wake || '—',
      inbed: raw.inbed || '', lightsoff: raw.lightsoff || '', alarm: raw.alarm || '', outbed: raw.outbed || '',
      onset: +raw.onset || 0, deep: +raw.deep || 0, rem: +raw.rem || 0, light: +raw.light || 0, awake: +raw.awake || 0, eff: +raw.eff || 0,
      note: raw.note || '', manual: !!raw.manual,
    }
  }
  function loadNights() { try { const a = JSON.parse(localStorage.getItem(SLEEP_NIGHTS_KEY) || 'null'); if (Array.isArray(a)) return a } catch (_) {} return null }
  function saveNights(arr) { try { localStorage.setItem(SLEEP_NIGHTS_KEY, JSON.stringify(arr)) } catch (_) {} }
  // the AI's hands (the sleep_* night atoms call these); the human's manual + import paths persist through saveNights too.
  window.sleepNights = () => loadNights() || (REAL && REAL.nights) || []
  window.sleepAddNight = raw => { const n = normalizeNight(raw); const arr = window.sleepNights().slice(); arr.push(n); saveNights(arr); return `night ${n.iso || '?'} saved (${arr.length} total). reopen the 🛏️ sleep card to see it.` }

  function buildReport(rows, label) {
    const N = rows.filter(n => (+n.deep || 0) + (+n.rem || 0) + (+n.awake || 0) > 0)   // keep ALL nights → week nav pages your full imported history (tiles recompute per visible week)
    if (!N.length) throw new Error('no usable nights in that file')
    const avg = f => Math.round(N.reduce((a, n) => a + (+f(n) || 0), 0) / N.length)
    const avgDeep = avg(n => n.deep), avgAwake = avg(n => n.awake)
    return {
      week: label || 'imported',
      primary: { awake: (avgAwake / 60).toFixed(1) + 'h', deep: avgDeep + 'm', rem: avg(n => n.rem) + 'm',
        deepNights: N.filter(n => +n.deep > 0).length, baseline: 25,
        deepFillPct: Math.min(100, Math.round(100 * avgDeep / 90)), deepMiss: Math.max(0, 90 - avgDeep) },
      nights: N.map(normalizeNight),   // the ONE shape — import goes through the same factory as manual + AI
    }
  }
  function parseCsv(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim())
    let hi = lines.findIndex(l => /efficiency|deep|sleep_duration|start_time|date/i.test(l) && l.split(',').length > 2); if (hi < 0) hi = lines.length > 1 ? 1 : 0
    const cols = lines[hi].split(',').map(c => c.trim().toLowerCase()), ix = re => cols.findIndex(c => re.test(c))
    const cE = ix(/efficiency/), cD = ix(/deep/), cR = ix(/rem/), cA = ix(/awake/), cDate = ix(/date|start_time/)
    const rows = lines.slice(hi + 1).map(l => l.split(',')).filter(r => r.length === cols.length).map(r => {
      const g = i => { if (i < 0) return 0; let v = parseFloat((r[i] || '').replace(/[^0-9.\-]/g, '')); v = isFinite(v) ? v : 0; return v > 1440 ? Math.round(v / 60000) : v }
      return { date: (r[cDate] || '').slice(0, 10), eff: g(cE), deep: g(cD), rem: g(cR), awake: g(cA) }
    })
    return buildReport(rows, 'imported · Samsung')
  }
  async function parseImport(file) {
    const n = file.name.toLowerCase()
    if (n.endsWith('.json')) { const j = JSON.parse(await file.text()); return buildReport(Array.isArray(j) ? j : (j.nights || []), j.week || 'imported · JSON') }
    if (n.endsWith('.zip')) {
      const JSZip = (await import('https://esm.sh/jszip@3')).default
      const zip = await JSZip.loadAsync(file), names = Object.keys(zip.files)
      const pick = names.find(x => /sleep/i.test(x) && /\.csv$/i.test(x) && !/stage|goal|score/i.test(x)) || names.find(x => /sleep/i.test(x) && /\.(csv|json)$/i.test(x))
      if (!pick) throw new Error('no sleep file inside the zip')
      const data = await zip.files[pick].async('string')
      return /\.json$/i.test(pick) ? buildReport((JSON.parse(data).nights) || [], 'imported · zip') : parseCsv(data)
    }
    if (n.endsWith('.csv')) return parseCsv(await file.text())
    throw new Error('drop a .zip (Samsung), .json, or .csv')
  }

  const PROFILE_HTML = `
    <div class="sp-block">
      <div class="sp-head">🛏️ sleep profile — wellness reads this · no repeat questions</div>
      <div class="sp-grid">
        <label>goal sleep (hours / night)<input type="number" class="sp-in" data-k="goal" min="1" max="16" step="0.5" placeholder="8"></label>
        <label>how much I actually get<input type="text" class="sp-in" data-k="actual" placeholder="5–6 hours most nights"></label>
        <label class="sp-full">how I get to sleep (routine · timing · what I do)<textarea class="sp-ta" data-k="onset" rows="2" placeholder="warm bath · dim lights by 9pm · no screens"></textarea></label>
        <label class="sp-full">wake routine<textarea class="sp-ta" data-k="wake_routine" rows="2" placeholder="no alarm when possible · keep dark until ready"></textarea></label>
        <label class="sp-full">what helps (exercise · light · meds · food timing · …)<textarea class="sp-ta" data-k="helps" rows="2" placeholder="hard yoga the day before, blackout curtains, consistent wake time"></textarea></label>
        <label class="sp-full">what makes it worse (late meals · alcohol · noise · stress · …)<textarea class="sp-ta" data-k="hurts" rows="2" placeholder="eating after 8pm, any alcohol, anxious days"></textarea></label>
        <label class="sp-full">background (anything wellness should know without asking)<textarea class="sp-ta" data-k="background" rows="3" placeholder="clinical insomniac, migraines, ADHD — structural: need 9–10h in bed for 6h of sleep"></textarea></label>
      </div>
      <button class="sp-save">save profile</button>
      <div class="sp-msg"></div>
    </div>
    <div class="sp-divider"></div>`

  const SETUP_HTML = `
    <div class="sleep-setup-head">⚙️ sleep settings</div>
    <div class="sp-import-head">▸ GET YOUR OWN DATA IN</div>
    <p class="sleep-setup-lede">this is genuinely kafkaesque — your sleep data should not need a seven-tap secret handshake. here's the dance anyway. <b>parsed in your browser, never sent.</b></p>
    <div class="sleep-setup-block">
      <div class="sleep-setup-h">▸ SAMSUNG HEALTH</div>
      <ol><li>Samsung Health → ☰ → <b>Settings</b> → <b>Download personal data</b></li><li>it hands you a <b>.zip</b> (eventually)</li><li>drop it here →</li></ol>
      <button class="sleep-imp" data-src="samsung">＋ import Samsung .zip</button>
    </div>
    <div class="sleep-setup-block">
      <div class="sleep-setup-h">▸ GOOGLE FIT — the good stuff (Nest Hub radar)</div>
      <p>the data you actually want — deep sleep, onset latency — is the Nest Hub radar reading, and Google guards it. two doors:</p>
      <p><b>door A · the OAuth dance:</b> re-authorize the Fit MCP — in the mcp server run <code>npm run setup</code>, click through Google's consent, the token lands, live re-pull works. <i>(a browser can't hold this token — that's the native path.)</i></p>
      <p><b>door B · developer mode → pull it yourself:</b></p>
      <ol>
        <li>Settings → <b>About phone</b> → tap <b>Build number</b> <b>seven times.</b> not four, not five. nine works — i've tried.</li>
        <li><i>you'll scroll right past the one screen on Android where you can set a <b>preferred pronoun</b> — buried under "Developer name &amp; gender." blink and it's gone. nobody knows why it lives there.</i></li>
        <li>Settings → System → <b>Developer options</b> → enable USB / wifi debugging</li>
        <li><code>adb pull</code> the Fit db, or grab a <b>Google Takeout (Fit)</b> export</li>
        <li>drop the export here →</li>
      </ol>
      <button class="sleep-imp" data-src="google">＋ import Google (.zip / .json)</button>
    </div>
    <p class="sleep-setup-foot">i can't believe this is how you do it either. that's the bug the whole card is answering — glass boxes &amp; seams out front, the live engine in the rear. green is the goal; this is the dance to get there.</p>
    <div class="sleep-setup-msg"></div>
    <input type="file" class="sleep-setup-file" accept=".zip,.json,.csv" hidden>`

  // ── 🛏️ sleep ──────────────────────────────────────────────────────
  window.CARD_BUILDERS = window.CARD_BUILDERS || {}
  window.CARD_BUILDERS.sleep = function buildSleep() {
    let current = { week: REAL.week, primary: REAL.primary, nights: loadNights() || REAL.nights.slice() }   // saved nights win; REAL is the seed fallback
    let notes = { pattern: NOTE_PATTERN, toto: NOTE_TOTO }
    let range = 7, end = latestIsoOf(current.nights), showLat = true
    const gear = document.createElement('button')
    gear.className = 'dash-gear'; gear.type = 'button'; gear.textContent = '⚙️'
    gear.title = 'setup — get your own data in (the export dance + import)'
    const el = dashCard('sleep', '🛏️', 'SLEEP', sleepBody(current, notes, range, end, showLat), { badge: 'real · Mar 2026', live: true, lav: true, badgeTitle: 'Sum’s real Google Fit + Nest Hub radar data · shared with consent', gear })
    const cardBody = el.querySelector('.card-body'); cardBody.style.height = 'auto'; cardBody.style.overflow = 'visible'   // grow → the desk doom-scrolls
    const badge = el.querySelector('.dash-demo')
    const dashBody = el.querySelector('.dash-body')
    dashBody.style.flex = 'none'; dashBody.style.overflowY = 'visible'
    // collapsible osc / journal sub-cards (osc = the report, fixed height + inner scroll · journal = grows to the page)
    const subOpen = { osc: true, journal: true }, subHeight = { osc: 480, journal: 460 }
    const applySubs = () => dashBody.querySelectorAll('.dash-sub').forEach(s => {
      const k = s.classList.contains('dash-osc') ? 'osc' : 'journal'
      s.classList.toggle('collapsed', !subOpen[k])
      const b = s.querySelector('.dash-sub-body'); if (!b) return
      if (k === 'osc') { b.style.minHeight = ''; b.style.height = subHeight.osc + 'px' } else { b.style.height = 'auto'; b.style.minHeight = subHeight.journal + 'px' }
    })
    const renderReport = () => { dashBody.innerHTML = sleepBody(current, notes, range, end, showLat); applySubs() }
    applySubs()
    dashBody.addEventListener('mousedown', e => {   // the ⇕ on each sub-card → set its height (osc) / floor (journal)
      const sl = e.target.closest('.dash-sub-slider'); if (!sl) return
      e.preventDefault(); e.stopPropagation()
      const k = sl.dataset.sub, b = sl.parentElement.querySelector('.dash-sub-body'); if (!b) return
      const sy = e.clientY, sh = b.offsetHeight; document.body.classList.add('resizing')
      const move = ev => { const h = Math.max(80, sh + ev.clientY - sy); if (k === 'osc') b.style.height = h + 'px'; else b.style.minHeight = h + 'px'; subHeight[k] = h }
      const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); document.body.classList.remove('resizing') }
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
    })
    dashBody.addEventListener('input', e => { const d = e.target.closest('.sleep-dream'); if (d) { try { localStorage.setItem('toto_sleep_dream', d.value) } catch (_) {} } })
    // borrowed from the food log: nav re-renders ONLY the tiles + night columns (keeps scroll + the entry form)
    const renderTiles = () => { const c = dashBody.querySelector('.sleep-tiles'); if (c) c.innerHTML = sTiles(statsOf(windowNights(current.nights, range, end)), rangeLabel(range, end)) }
    const renderNights = () => { const c = dashBody.querySelector('.sleep-nights'); if (c) c.innerHTML = sNightsHTML(range, end, current.nights) }
    // ── editable clinical notes (you OR the AI write them · clear to delete) + the ＋ manual night entry,
    //    delegated on the (persistent) body so both survive a re-render. times → 12h for the report. ──
    const t12 = v => { if (!v) return ''; const [H, M] = v.split(':').map(Number); if (isNaN(H)) return ''; const ap = H >= 12 ? 'PM' : 'AM'; const h = ((H + 11) % 12) + 1; return h + ':' + String(M).padStart(2, '0') + ' ' + ap }
    // 🖨 the PRINT bean on sleep — the week's nights as a clinician report (Sum's session-prep format)
    function printSleep() {
      const win = windowNights(current.nights, range, end), s = statsOf(win), label = rangeLabel(range, end)
      const strip = h => esc(String(h || '').replace(/<[^>]*>/g, ' ')).trim()
      const rows = win.slice().sort((a, b) => (a.iso < b.iso ? -1 : 1)).map(n =>
        `<tr><td class="d">${esc(n.d)}</td><td class="n">${n.eff || 0}%</td><td class="n">${n.deep || 0}m</td><td class="n">${n.rem || 0}m</td><td class="n">${n.awake ? fmt(n.awake) : '—'}</td><td>${esc(n.out)} – ${esc(n.wake)}${n.note ? '<br>' + esc(n.note) : ''}</td></tr>`
      ).join('') || '<tr><td colspan="6" class="z">no nights in range</td></tr>'
      const now = new Date().toLocaleDateString()
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Sleep Report · ${label}</title><style>${REPORT_CSS}</style></head><body>
        <h1>Sleep Report &mdash; ${label} 🛏️</h1>
        <div class="subtitle">Sum Bhodi  |  Google Fit + Nest Hub radar  &middot;  generated ${now}</div>
        <hr>
        <table class="scope">
          <tr><th>THIS WEEK &mdash; Sleep Summary</th><th class="t">Value (avg)</th></tr>
          <tr><td>Sleep efficiency</td><td class="t">${s.eff}%</td></tr>
          <tr class="${s.deep < 90 ? 'note' : ''}"><td>Deep sleep / night</td><td class="t">${s.deep} min (goal 90&ndash;120)</td></tr>
          <tr><td>REM / night</td><td class="t">${s.rem} min</td></tr>
          <tr class="${s.awake > 60 ? 'note' : ''}"><td>Awake in bed / night</td><td class="t">${fmt(s.awake)}</td></tr>
          <tr><td>Nights recorded</td><td class="t">${s.count}</td></tr>
        </table>
        <h2>📊 What the numbers mean</h2>
        <ul>
          <li><b>Efficiency &mdash;</b> time asleep ÷ time in bed; below ~85% means restless or fragmented nights.</li>
          <li><b>Deep sleep &mdash;</b> the restorative stage, goal 90&ndash;120 min. ${s.deep < 90 ? 'Currently below target.' : 'On target.'}</li>
          <li><b>Awake in bed &mdash;</b> time lying awake — high values point to onset latency / fragmentation.</li>
        </ul>
        ${s.deep < 90 ? '<div class="warn">⚠ Deep sleep is averaging below the 90-min target this week.</div>' : ''}
        <h2>📅 Night by night</h2>
        <table class="days"><thead><tr><th>Night</th><th style="text-align:right">Eff</th><th style="text-align:right">Deep</th><th style="text-align:right">REM</th><th style="text-align:right">Awake</th><th>Lights out &ndash; wake</th></tr></thead><tbody>${rows}</tbody></table>
        ${(strip(notes.pattern) || strip(notes.toto)) ? `<h2>📝 Notes</h2><div class="notes-box">${strip(notes.pattern)}${strip(notes.toto) ? '<br><br>' + strip(notes.toto) : ''}</div>` : ''}
        <div class="foot">Prepared with toto &middot; Google Fit + Nest Hub Soli radar + Govee, shared with consent.<br>This report covers <b>${label}</b>. Pair with the activity + nutrition reports for the full picture.</div>
      </body></html>`
      wellnessPrint(html)
    }
    dashBody.addEventListener('focusout', e => {
      const nt = e.target.closest('.dash-note[contenteditable]'); if (!nt) return
      if (!nt.textContent.trim()) nt.innerHTML = ''        // clear stray <br> → the placeholder shows
      notes[nt.dataset.note] = nt.innerHTML                // persist the edit (or the AI's write) across re-renders
    })
    dashBody.addEventListener('click', e => {
      const sh = e.target.closest('.dash-sub-head'); if (sh) { e.stopPropagation(); const k = sh.dataset.sub; subOpen[k] = !subOpen[k]; sh.parentElement.classList.toggle('collapsed', !subOpen[k]); return }
      const pp = e.target.closest('.sleep-print'); if (pp) { e.stopPropagation(); printSleep(); return }
      // ✕ close the onset-latency section — great demo, but it's Sum's data + editorial; a real user can dismiss it
      const lx = e.target.closest('.sleep-lat-x'); if (lx) { e.stopPropagation(); showLat = false; const blk = lx.closest('.dash-block'); if (blk) blk.remove(); return }
      // the food-log nav — jump to latest · pick a range · slide one night ←/→ (partial re-render)
      const tdy = e.target.closest('[data-today]'); if (tdy) { e.stopPropagation(); end = todayIso(); renderTiles(); renderNights(); return }   // jump to the REAL current week
      const arr = e.target.closest('.fc-arrow'); if (arr) { e.stopPropagation(); end = dShiftIso(end, +arr.dataset.arrow); renderTiles(); renderNights(); return }   // ← / → page whole weeks (±7)
      const add = e.target.closest('.se-add'); if (!add) return
      e.stopPropagation()
      const g = k => { const i = dashBody.querySelector('.se-in[data-k="' + k + '"]'); return i ? i.value.trim() : '' }
      const date = g('date')
      if (!date) { add.textContent = '↑ choose a night first'; setTimeout(() => { add.textContent = '＋ add night' }, 1800); return }
      const dreamVal = (() => { const d = dashBody.querySelector('.sleep-dream'); return d ? d.value.trim() : '' })()   // tonight's dream rides into the night
      const night = normalizeNight({ date, out: t12(g('lightsoff')) || t12(g('inbed')) || '—', wake: t12(g('out')) || t12(g('alarm')) || '—',
        eff: g('eff'), deep: g('deep'), rem: g('rem'), awake: g('awake'),
        inbed: t12(g('inbed')), lightsoff: t12(g('lightsoff')), alarm: t12(g('alarm')), outbed: t12(g('out')), onset: g('onset'), light: g('light'), note: dreamVal, manual: true })
      current = { week: current.week, primary: current.primary, nights: current.nights.concat(night) }
      saveNights(current.nights)   // PERSIST — manual nights survive reload now (the refactor)
      try { localStorage.removeItem('toto_sleep_dream') } catch (_) {}   // the dream now lives on the night → the textarea clears, the 48h view shows it
      end = latestIsoOf(current.nights); renderReport()   // jump to the new night + recompute the tiles
    })
    const panel = document.createElement('div'); panel.className = 'sleep-setup'; panel.hidden = true
    panel.innerHTML = PROFILE_HTML + SETUP_HTML + `<div class="ls-close-row"><button class="ls-close sleep-setup-x">✕ close settings</button></div>`
    el.querySelector('.card-body').appendChild(panel)   // into the BODY (not the whole card) → the head + ⚙️ gear stay visible, so the gear toggles it
    // GLOBAL settings rule: settings OR content. opening the panel hides the card's data; ✕ at the bottom (or the gear) brings it back.
    const spSetOpen = on => {
      const cb = el.querySelector('.card-body')
      ;[...cb.children].forEach(n => { if (n !== panel) { n.hidden = on; n.style.display = on ? 'none' : '' } })
      panel.hidden = !on
      if (on) el.classList.remove('collapsed')   // if the wellness station was collapsed, open it so the panel shows
      cb.style.height = 'auto'; cb.style.overflow = 'visible'   // panel flows → body grows to it, the desk scrolls
      if (on) spLoad()
    }
    const fileIn = panel.querySelector('.sleep-setup-file'), msg = panel.querySelector('.sleep-setup-msg')

    // ── sleep profile: load from localStorage, save on button click ──
    const SP_KEY = 'toto_sleep_profile'
    const spFields = () => panel.querySelectorAll('[data-k]')
    const spLoad = () => {
      try {
        const p = JSON.parse(localStorage.getItem(SP_KEY) || '{}')
        spFields().forEach(f => { if (p[f.dataset.k] != null) f.value = p[f.dataset.k] })
      } catch (_) {}
    }
    const spSave = () => {
      const p = {}; spFields().forEach(f => { if (f.value.trim()) p[f.dataset.k] = f.value.trim() })
      localStorage.setItem(SP_KEY, JSON.stringify(p))
      const m = panel.querySelector('.sp-msg'); if (m) { m.textContent = '✓ saved'; setTimeout(() => { m.textContent = '' }, 1800) }
    }
    panel.addEventListener('click', e => { if (e.target.closest('.sp-save')) { e.stopPropagation(); spSave() } })

    gear.addEventListener('click', e => { e.stopPropagation(); spSetOpen(panel.hidden) })
    panel.addEventListener('click', e => {
      e.stopPropagation()
      if (e.target.closest('.sleep-setup-x')) { spSetOpen(false); return }
      if (e.target.closest('.sleep-imp')) fileIn.click()
    })
    fileIn.addEventListener('change', async () => {
      const f = fileIn.files[0]; fileIn.value = ''; if (!f) return
      try {
        msg.className = 'sleep-setup-msg'; msg.textContent = 'parsing ' + f.name + '…'
        const R = await parseImport(f)
        current = R; saveNights(R.nights); notes = { pattern: '', toto: '' }; range = 7; end = latestIsoOf(R.nights); renderReport()   // PERSIST the import → survives reload + the AI can read it (window.sleepNights)
        if (badge) { badge.textContent = 'imported'; badge.title = R.nights.length + ' nights imported · parsed in your browser · notes cleared for your data' }
        msg.className = 'sleep-setup-msg ok'; msg.textContent = '✓ imported ' + R.nights.length + ' nights from ' + f.name + ' — the report above is now yours.'
      } catch (err) {
        console.error('[sleep import]', err)
        msg.className = 'sleep-setup-msg warn'; msg.textContent = '⚠ ' + (err.message || 'could not read that file') + ' — tell me its format and I’ll map it.'
      }
    })
    return el
  }

  // ── 💪 exercise — ported from oz0.3 health-activity.html (the layout Sum liked)
  window.CARD_BUILDERS.exercise = function buildExercise() {
    const MET_GOAL = 600   // weekly MET-min — the clinical dose (WHO ~150 min moderate ≈ 500–600). NO STEPS: toto tracks what a clinician tracks.
    const TL_START = 6, TL_END = 22, TL_MINS = (TL_END - TL_START) * 60
    const metMin = sess => (sess || []).reduce((a, s) => a + (+s.met || 0) * (+s.duration_min || 0), 0)   // MET-minutes = intensity × duration
    const DAY_ABR  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const DEFAULT_PRESETS = [
      { type: 'Yoga Teaching',    dur: 60, met: 3.5 },
      { type: 'Yoga Flow',        dur: 45, met: 3.0 },
      { type: 'Yoga Restorative', dur: 60, met: 1.5 },
      { type: 'Walk',             dur: 30, met: 3.5 },
      { type: 'Walk Fast',        dur: 20, met: 5.0 },
      { type: 'Hügelkultur',           dur: 60, met: 5.5 },
      { type: 'Garden',           dur: 60, met: 3.5 },
      { type: 'Strength',         dur: 30, met: 4.5 },
      { type: 'HIIT',             dur: 20, met: 7.0 },
    ]
    // presets are user-editable — ✕ to delete (left page) · "save as preset" from the form (right page) → persisted
    const loadPresets = () => { try { const s = localStorage.getItem('toto_ex_presets'); if (s) { const p = JSON.parse(s); if (Array.isArray(p)) return p } } catch (_) {} return DEFAULT_PRESETS.slice() }
    const savePresets = () => { try { localStorage.setItem('toto_ex_presets', JSON.stringify(PRESETS)) } catch (_) {} }
    let PRESETS = loadPresets()
    // mock week — Sum's real patterns (yoga ×5/wk, hügelkultur beds + garden = heavy by-hand permaculture labor)
    const MOCK = [
      { date: '2026-03-23', active_min: 90,  sessions: [{ type: 'Yoga Teaching', start: '8:30 AM',  duration_min: 60, met: 3.5 }, { type: 'Yoga Teaching',  start: '5:30 PM',  duration_min: 60, met: 3.5 }] },
      { date: '2026-03-24', active_min: 30,  sessions: [{ type: 'Walk',          start: '10:00 AM', duration_min: 30, met: 3.5 }] },
      { date: '2026-03-25', active_min: 180, sessions: [{ type: 'Yoga Teaching', start: '8:30 AM',  duration_min: 60, met: 3.5 }, { type: 'Yoga Flow',     start: '2:00 PM',  duration_min: 45, met: 3.0 }, { type: 'Studio Clean', start: '4:00 PM', duration_min: 60, met: 3.5 }] },
      { date: '2026-03-26', active_min: 45,  sessions: [{ type: 'Yoga Teaching', start: '5:30 PM',  duration_min: 45, met: 3.5 }] },
      { date: '2026-03-27', active_min: 60,  sessions: [{ type: 'Hügelkultur',        start: '11:00 AM', duration_min: 60, met: 5.5 }] },
      { date: '2026-03-28', active_min: 45,  sessions: [{ type: 'Garden',        start: '2:00 PM',  duration_min: 45, met: 3.5 }] },
      { date: '2026-03-29', active_min: 60,  sessions: [{ type: 'Yoga Teaching', start: '8:30 AM',  duration_min: 60, met: 3.5 }] },
      // real Samsung Watch sessions from oz0.3/data/activity-data.json (Apr 2026, baked with consent)
      { date: '2026-04-07', active_min: 13,  sessions: [{ type: 'Walk', start: '4:34 PM', duration_min: 13, met: 3.8, source: 'samsung_watch', hr_mean: 112, distance_m: 1033 }] },
      { date: '2026-04-09', active_min: 30,  sessions: [{ type: 'Walk', start: '1:24 PM', duration_min: 30, met: 3.8, source: 'samsung_watch', hr_mean: 107, distance_m: 2457 }] },
      { date: '2026-04-10', active_min: 80,  sessions: [{ type: 'Walk', start: '4:12 PM', duration_min: 15, met: 3.8, source: 'samsung_watch', hr_mean: 112, distance_m: 1229 }, { type: 'Walk', start: '4:36 PM', duration_min: 17, met: 3.8, source: 'samsung_watch', hr_mean: 107, distance_m: 1110 }, { type: 'Walk', start: '5:32 PM', duration_min: 48, met: 3.8, source: 'samsung_watch', hr_mean: 109, distance_m: 3759 }] },
    ]
    window.DASH_EX_DAYS = MOCK   // expose the day×session data so the 🧘 wellness master report can read it

    function actCls(type) {
      const t = (type || '').toLowerCase()
      if (/yoga|walk|garden|studio|clean|light|stretch/.test(t)) return 't-light'
      if (/bike|cycl|swim|row|moderate|ellip/.test(t))           return 't-mod'
      if (/strength|weight|lift|interval|circuit|hugel|hügel|dig|permac/.test(t)) return 't-hard'
      if (/hiit|run|martial|kickbox|cross/.test(t))               return 't-intense'
      return 't-mod'
    }

    function toMins(str) {
      const m = (str || '').match(/(\d+):(\d+)\s*(AM|PM)/i); if (!m) return null
      let h = parseInt(m[1]); const min = parseInt(m[2]), pm = m[3].toUpperCase() === 'PM'
      if (pm && h !== 12) h += 12; if (!pm && h === 12) h = 0
      return (h * 60 + min) - TL_START * 60
    }

    // HR→MET-min receipt: the clinical derivation that sells the metric (spec #19)
    const metReceipt = s => s.hr_mean
      ? `${s.hr_mean} bpm × ${s.duration_min} min → ${s.met} MET → ${Math.round(s.met * s.duration_min)} MET-min`
      : ''

    let end = '2026-03-29'   // opens on the demo yoga week; 'today' → real current week (spec #20)

    function getWeek() {
      const logged = JSON.parse(localStorage.getItem('toto_exercise_log') || '[]')
      const realToday = todayIso()
      return isoSpan(7, end).map(iso => {
        const d = new Date(iso + 'T12:00:00')
        const base = MOCK.find(w => w.date === iso) || { date: iso, active_min: 0, sessions: [] }
        const extra = logged.filter(s => s.date === iso)
        const extraMin = extra.reduce((a, s) => a + (s.duration_min || 0), 0)
        return { date: iso, dayName: DAY_ABR[d.getDay()], dateLabel: (d.getMonth() + 1) + '/' + d.getDate(), isToday: iso === realToday, active_min: (base.active_min || 0) + extraMin, sessions: [...base.sessions, ...extra] }
      })
    }

    function buildBody() {
      const days     = getWeek()
      const today    = days[days.length - 1]
      const totSess  = days.reduce((s, d) => s + d.sessions.length, 0)
      const totAct   = days.reduce((s, d) => s + (d.active_min || 0), 0)
      const actDays  = days.filter(d => d.active_min > 0).length
      const todayMM  = Math.round(metMin(today.sessions))
      const weekMM   = Math.round(days.reduce((s, d) => s + metMin(d.sessions), 0))
      const weekPct  = Math.min(100, Math.round(weekMM / MET_GOAL * 100))
      const avgMM    = actDays ? Math.round(weekMM / actDays) : 0
      const bestDay  = [...days].sort((a, b) => metMin(b.sessions) - metMin(a.sessions))[0]
      const realSess = days.flatMap(d => d.sessions).find(s => s.hr_mean)   // first real watch session this week

      const axis = Array.from({ length: 9 }, (_, i) => {
        const h = TL_START + i * 2, ampm = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12
        return `<div class="ex-time-lbl">${h12}${ampm}</div>`
      }).join('')

      const dayCols = days.map(day => {
        const blocks = day.sessions.map(s => {
          const off = toMins(s.start); if (off === null || off < 0) return ''
          const topPct = Math.max(0, off / TL_MINS * 100)
          const htPct  = Math.min((s.duration_min || 30) / TL_MINS * 100, 100 - topPct)
          if (htPct < 0.3) return ''
          const ht = Math.max(htPct, 1.2)
          const showLabel = ht > 6, showDur = ht > 12
          const tip = [s.type, s.start, s.duration_min + 'min', metReceipt(s), s.source].filter(Boolean).join(' · ')
          return `<div class="ex-act-block ${actCls(s.type)}" style="top:${topPct.toFixed(1)}%;height:${ht.toFixed(1)}%" title="${tip}">${showLabel ? `<span class="ex-act-lbl">${s.type}</span>${showDur ? `<span class="ex-act-dur">${s.duration_min}m</span>` : ''}` : ''}</div>`
        }).join('')
        const dmm = Math.round(metMin(day.sessions))
        return `<div class="ex-day-col">
          <div class="ex-day-head${day.isToday ? ' today' : ''}"><span>${day.dayName}</span><span class="ex-day-date">${day.dateLabel}</span></div>
          <div class="ex-tl-slot">${blocks}</div>
          <div class="ex-step-cell${dmm > 0 ? ' has' : ''}" title="total MET-min this day">${dmm > 0 ? `<b>${dmm}</b><span>MET-min</span>` : '—'}</div>
        </div>`
      }).join('')

      const bestLbl = bestDay && metMin(bestDay.sessions) > 0
        ? (() => { const bd = new Date(bestDay.date + 'T12:00:00'); return DAY_ABR[bd.getDay()] + ' ' + (bd.getMonth() + 1) + '/' + bd.getDate() })()
        : '—'
      const presetsHTML = PRESETS.map((p, i) => `<button class="ex-preset" data-type="${p.type}" data-dur="${p.dur}" data-met="${p.met}">${p.type.toLowerCase()}<span class="ex-preset-x" data-del="${i}" title="delete preset">✕</span></button>`).join('')

      return `
        ${sNav(end)}
        <div class="dash-sub dash-osc">
        <div class="dash-sub-head" data-sub="osc">🩺 OSCILLOSCOPE<span class="dash-sub-caret">▼</span></div>
        <div class="dash-sub-body">
        <div class="dash-tiles">
          ${tile('🔥 today dose', todayMM ? todayMM + ' MET-min' : '—', today.sessions.length ? today.sessions.map(s => s.type).join(', ') : 'no sessions logged', todayMM >= 100 ? 'good' : todayMM > 0 ? 'warn' : '')}
          ${tile('📅 week active', totAct + 'm', actDays + ' active days', totAct >= 150 ? 'good' : totAct > 60 ? 'warn' : '')}
          ${tile('🏷 sessions', String(totSess), 'this week', totSess >= 3 ? 'good' : totSess > 0 ? 'warn' : '')}
        </div>
        <div class="dash-block">
          <div class="ex-step-top">🔥 <b class="ex-step-big">${weekMM}</b> MET-min this week <span class="ex-mm-today">· today ${todayMM}</span></div>
          <div class="ex-step-track"><div class="ex-step-fill" style="width:${weekPct}%"></div></div>
          <div class="ex-step-scale"><span>${weekPct}%</span><span>goal: ${MET_GOAL} MET-min / wk</span></div>
          <div class="dash-foot">${realSess
            ? `MET-min comes straight off heart-rate-per-minute once a watch is synced — here's a real Samsung-watch session: ${metReceipt(realSess)}.`
            : 'MET-minutes (intensity × duration) — what your clinician, PT, and nutritionist use. steps live on every other device; this is the dose that moves the needle.'
          }</div>
        </div>
        <div class="dash-block ex-tl-block ex-scope">
          <div class="dash-block-label">activity · time of day</div>
          <div class="ex-tl-wrap"><div class="ex-time-axis">${axis}</div><div class="ex-days-grid">${dayCols}</div></div>
          <div class="ex-legend">
            <div class="ex-leg-item"><div class="ex-leg-dot t-light"></div>light (walk/yoga)</div>
            <div class="ex-leg-item"><div class="ex-leg-dot t-mod"></div>moderate</div>
            <div class="ex-leg-item"><div class="ex-leg-dot t-hard"></div>hard</div>
            <div class="ex-leg-item"><div class="ex-leg-dot t-intense"></div>intense</div>
          </div>
        </div>
        </div><div class="dash-sub-slider" data-sub="osc" title="drag to resize">⇕</div></div>
        <div class="dash-sub dash-journal-card">
        <div class="dash-sub-head" data-sub="journal">📓 THE JOURNAL<span class="dash-sub-caret">▼</span></div>
        <div class="dash-sub-body">
        <div class="journal-pages">
        <div class="journal-page left">
        <button class="ex-print" title="a clean one-page report — print it or Save as PDF for your clinician">🖨 print this week for your clinician</button>
        <div class="dash-block">
          <div class="dash-block-label">averages</div>
          <div class="ex-avg-grid">
            <div class="ex-avg-card cool"><div class="ex-avg-val">${avgMM || '—'}</div><div class="ex-avg-lbl">avg MET-min / active day</div><div class="ex-avg-goal">~85 ≈ a brisk session</div></div>
            <div class="ex-avg-card warn"><div class="ex-avg-val">${totAct}</div><div class="ex-avg-lbl">total active min</div><div class="ex-avg-goal">goal 150+ min / wk</div></div>
            <div class="ex-avg-card good"><div class="ex-avg-val">${totSess}</div><div class="ex-avg-lbl">sessions logged</div><div class="ex-avg-goal">this week</div></div>
            <div class="ex-avg-card"><div class="ex-avg-val">${bestLbl}</div><div class="ex-avg-lbl">most active day</div><div class="ex-avg-goal">${bestDay && metMin(bestDay.sessions) > 0 ? Math.round(metMin(bestDay.sessions)) + ' MET-min' : ''}</div></div>
          </div>
        </div>
        <div class="dash-block">
          <div class="dash-block-label">quick log · tap to fill</div>
          <div class="ex-presets">${presetsHTML}</div>
        </div>
        </div>
        <div class="journal-page right">
        <div class="dash-block">
          <div class="dash-block-label">log a session</div>
          <div class="ex-log-form">
            <div class="ex-log-row">
              <label class="ex-log-field ex-lf-name">activity<input class="ex-log-in" type="text" placeholder="Yoga, Hügelkultur, Walk…"></label>
              <label class="ex-log-field">start<input class="ex-log-in" type="time" value="10:00"></label>
              <label class="ex-log-field ex-lf-dur">min<input class="ex-log-in" type="number" placeholder="60" min="1" max="720"></label>
            </div>
            <div class="ex-log-row">
              <label class="ex-log-field ex-lf-met">intensity (MET)<select class="ex-log-in">
                <option value="1.5">Restorative — MET 1.5</option>
                <option value="2.0">Very light — MET 2.0</option>
                <option value="3.0">Yoga flow — MET 3.0</option>
                <option value="3.5" selected>Light / yoga teach — MET 3.5</option>
                <option value="4.0">Moderate — MET 4.0</option>
                <option value="4.5">Strength — MET 4.5</option>
                <option value="5.0">Walk fast — MET 5.0</option>
                <option value="5.5">Heavy labor — MET 5.5</option>
                <option value="6.0">Vigorous — MET 6.0</option>
                <option value="7.0">HIIT — MET 7.0</option>
              </select></label>
              <label class="ex-log-field">date<input class="ex-log-in" type="date" value="${todayIso()}"></label>
              <button class="ex-log-submit">LOG IT</button>
            </div>
            <div class="ex-log-status"></div>
            <button class="ex-preset-add" title="save this activity + intensity as a quick-log preset">＋ save as preset</button>
          </div>
        </div>
        <div class="dash-block">
          <div class="dash-block-label">notes</div>
          <textarea class="jrnl-note" spellcheck="false" placeholder="how'd it feel? · what you noticed · a thought for next time…">${(() => { try { return (localStorage.getItem('toto_ex_notes') || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') } catch (_) { return '' } })()}</textarea>
        </div>
        </div></div>
        </div><div class="dash-sub-slider" data-sub="journal" title="drag to resize">⇕</div></div>`
    }

    // 🖨 the clinician report — a clean one-page HTML of THIS week (nav + print again for more weeks). prints
    //    via a hidden iframe (reliable on file:// + no popup blocker) → the user hits print or Save as PDF.
    function printWeek() {
      const days = getWeek()
      const totSess = days.reduce((s, d) => s + d.sessions.length, 0)
      const totAct  = days.reduce((s, d) => s + (d.active_min || 0), 0)
      const actDays = days.filter(d => d.active_min > 0).length
      const weekMM  = Math.round(days.reduce((s, d) => s + metMin(d.sessions), 0))
      const avgMM   = actDays ? Math.round(weekMM / actDays) : 0
      const dl = d => { const x = new Date(d.date + 'T12:00:00'); return DAY_ABR[x.getDay()] + ' ' + (x.getMonth() + 1) + '/' + x.getDate() }
      const range = dl(days[0]) + ' → ' + dl(days[days.length - 1])
      const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      const rows = days.map(d => {
        const dmm = Math.round(metMin(d.sessions))
        const sess = d.sessions.length
          ? d.sessions.map(s => `${esc(s.type)} · ${esc(s.start)} · ${s.duration_min} min · MET ${s.met}${s.hr_mean ? ' · HR ' + s.hr_mean : ''}`).join('<br>')
          : '<span class="z">rest</span>'
        return `<tr><td class="d">${dl(d)}</td><td class="n">${d.active_min || 0}</td><td class="n">${dmm}</td><td>${sess}</td></tr>`
      }).join('')
      let notes = ''; try { notes = esc(localStorage.getItem('toto_ex_notes') || '').replace(/\n/g, '<br>') } catch (_) {}
      const now = new Date().toLocaleDateString()
      const pct = Math.min(100, Math.round(weekMM / MET_GOAL * 100))
      // the person's repertoire (the quick-log presets) — so the clinician can ask about these even if a given week is quiet
      const metBand = m => m < 3 ? 'light' : m < 6 ? 'moderate' : 'vigorous'
      const presetRows = PRESETS.map(p => `<tr><td class="d">${esc(p.type)}</td><td class="n">${p.dur} min</td><td class="n">${p.met}</td><td>${metBand(p.met)}</td></tr>`).join('')
      // session-prep format (per Sum's LCSW template): title · scope summary table · red emoji sections ·
      // bold-lead bullets · ⚠ callouts · day table · notes · footer with refs. wellness data, clinical layout.
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Exercise Report · ${range}</title><style>
        @page { margin: 16mm; } * { box-sizing: border-box; }
        body { font: 13px/1.55 -apple-system, "Segoe UI", Roboto, sans-serif; color: #1a1a1a; margin: 0; }
        h1 { font-size: 24px; font-weight: 800; margin: 0 0 2px; color: #111; }
        .subtitle { color: #555; font-size: 13px; }
        hr { border: none; border-top: 1px solid #ddd; margin: 14px 0; }
        table.scope { width: 100%; border-collapse: collapse; margin: 4px 0 20px; font-size: 13px; }
        table.scope th { background: #334155; color: #fff; text-align: left; padding: 9px 12px; font-weight: 700; }
        table.scope th.t { text-align: right; width: 150px; }
        table.scope td { padding: 8px 12px; border: 1px solid #e2e2e2; }
        table.scope td.t { text-align: right; white-space: nowrap; color: #555; font-variant-numeric: tabular-nums; }
        table.scope tr.note td { background: #fdf6e3; }
        h2 { font-size: 16px; font-weight: 800; color: #b91c1c; margin: 22px 0 8px; }
        ul { margin: 0 0 6px; padding-left: 20px; } li { margin-bottom: 5px; } li b { color: #111; }
        .warn { color: #b45309; margin: 6px 0; font-weight: 600; }
        table.days { width: 100%; border-collapse: collapse; font-size: 12px; margin: 4px 0; }
        table.days th, table.days td { text-align: left; padding: 7px 9px; border-bottom: 1px solid #e2e2e2; vertical-align: top; }
        table.days th { color: #555; text-transform: uppercase; font-size: 10px; letter-spacing: .5px; }
        table.days td.d { font-weight: 600; white-space: nowrap; } table.days td.n { text-align: right; font-variant-numeric: tabular-nums; width: 72px; } .z { color: #999; }
        .notes-box { border: 1px solid #ddd; border-radius: 6px; padding: 11px 14px; margin: 4px 0; white-space: pre-wrap; }
        .foot { margin-top: 22px; font-size: 11px; color: #666; border-top: 1px solid #ddd; padding-top: 10px; }
      </style></head><body>
        <h1>Exercise Report &mdash; ${range} 🏃</h1>
        <div class="subtitle">Sum Bhodi  |  Activity &middot; MET-minutes  &middot;  generated ${now}</div>
        <hr>
        <table class="scope">
          <tr><th>THIS WEEK &mdash; Activity Summary</th><th class="t">Value</th></tr>
          <tr><td>MET-minutes (intensity &times; duration)</td><td class="t">${weekMM} / ${MET_GOAL} &middot; ${pct}%</td></tr>
          <tr><td>Average MET-min / active day</td><td class="t">${avgMM}</td></tr>
          <tr><td>Total active minutes</td><td class="t">${totAct} min</td></tr>
          <tr><td>Sessions logged</td><td class="t">${totSess}</td></tr>
          <tr class="${actDays < 3 ? 'note' : ''}"><td>Active days</td><td class="t">${actDays} / 7</td></tr>
        </table>
        <h2>📊 What the numbers mean</h2>
        <ul>
          <li><b>MET-minutes &mdash;</b> intensity (MET) &times; duration &mdash; the dose a clinician, PT, and nutritionist use. WHO target &asymp; 500&ndash;600 MET-min/week of moderate activity. Steps live on every other device; this is what moves the needle.</li>
          <li><b>This week &mdash;</b> ${weekMM} MET-min (${pct}% of the ${MET_GOAL} goal) across ${totSess} session${totSess === 1 ? '' : 's'} on ${actDays} of 7 days.</li>
        </ul>
        ${actDays < 3 ? '<div class="warn">⚠ Fewer than 3 active days this week &mdash; flagged for review.</div>' : ''}
        <h2>📅 Day by day</h2>
        <table class="days"><thead><tr><th>Day</th><th style="text-align:right">Active</th><th style="text-align:right">MET-min</th><th>Sessions (type &middot; start &middot; duration &middot; MET &middot; HR)</th></tr></thead><tbody>${rows}</tbody></table>
        <h2>📋 Usual activities &mdash; the quick-log menu</h2>
        <p style="color:#555;margin:0 0 8px">What this person does regularly &mdash; worth asking about even if it's not in this week's log:</p>
        <table class="days"><thead><tr><th>Activity</th><th style="text-align:right">Typical</th><th style="text-align:right">MET</th><th>Intensity</th></tr></thead><tbody>${presetRows}</tbody></table>
        ${notes ? `<h2>📝 Notes</h2><div class="notes-box">${notes}</div>` : ''}
        <div class="foot">Prepared with toto &middot; heart-rate-derived MET where a watch was synced.<br>This report covers <b>${range}</b>. Nav to other weeks and print again to assemble a multi-week record for your appointment.</div>
      </body></html>`
      let f = document.getElementById('ex-print-frame'); if (f) f.remove()
      f = document.createElement('iframe'); f.id = 'ex-print-frame'; f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0;'
      document.body.appendChild(f)
      const doc = f.contentWindow.document; doc.open(); doc.write(html); doc.close()
      setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print() } catch (_) {} }, 350)
    }

    // ── 💪 exercise profile — "just how you like to exercise" · wellness reads it (engine.js) so it never re-asks ──
    const EX_PROFILE_HTML = `
      <div class="sp-block">
        <div class="sp-head">💪 exercise profile — wellness reads this · no repeat questions</div>
        <div class="sp-grid">
          <label class="sp-full">what I love to do (the movement I'll actually keep doing)<textarea class="sp-ta" data-k="favorites" rows="2" placeholder="teaching yoga, long walks, hügelkultur + garden beds by hand"></textarea></label>
          <label>how often I aim to move<input type="text" class="sp-in" data-k="frequency" placeholder="something most days · yoga 5×/wk"></label>
          <label>best time of day<input type="text" class="sp-in" data-k="time" placeholder="early morning · between classes"></label>
          <label class="sp-full">intensity I like (and what's too much)<textarea class="sp-ta" data-k="intensity" rows="2" placeholder="mostly light–moderate · restorative on teaching days · the odd hard garden day"></textarea></label>
          <label class="sp-full">what I'm training for (the why)<textarea class="sp-ta" data-k="goals" rows="2" placeholder="mobility + longevity · strong enough to teach + farm · stress + mood"></textarea></label>
          <label class="sp-full">injuries · limits · what to avoid<textarea class="sp-ta" data-k="limits" rows="2" placeholder="easy on the low back · no high-impact · listen to the knees"></textarea></label>
          <label class="sp-full">what gets me moving (and what stalls me)<textarea class="sp-ta" data-k="motivation" rows="2" placeholder="morning light + a plan · ADHD — if it's not on the calendar it doesn't happen"></textarea></label>
          <label class="sp-full">background (anything wellness should know without asking)<textarea class="sp-ta" data-k="background" rows="3" placeholder="18-yr yoga teacher, permaculture by hand, clinical insomniac — movement is also sleep + mood medicine"></textarea></label>
        </div>
        <button class="sp-save">save profile</button>
        <div class="sp-msg"></div>
      </div>
      <div class="sp-divider"></div>`
    const exGear = document.createElement('button')
    exGear.className = 'dash-gear'; exGear.type = 'button'; exGear.textContent = '⚙️'
    exGear.title = 'exercise profile — how you like to move · wellness reads this so it never re-asks'
    const el = dashCard('exercise', '💪', 'EXERCISE', '', { badge: 'real · Mar 2026', live: true, badgeTitle: 'Sum’s real activity data · Google Fit + Samsung Health · shared with consent', gear: exGear })
    const cardBody = el.querySelector('.card-body')          // GROW the card with its content → the DESK doom-scrolls (not a capped inner box)
    cardBody.style.height = 'auto'; cardBody.style.overflow = 'visible'
    const dashBody = el.querySelector('.dash-body')
    dashBody.style.flex = 'none'; dashBody.style.overflowY = 'visible'   // the desk scrolls between cards; the osc keeps its OWN inner scroll
    // (the 🧘 spa top bar is now the .p-dash skin in dashboards.css — food · sleep · exercise all inherit it)

    const subOpen = { osc: true, journal: true }    // collapse state — persists across re-renders
    const subHeight = { osc: 520, journal: 560 }     // osc: FIXED height → scrolls inside, ⇕ stays visible. journal: a MIN floor → grows to the whole book.
    function applySubs() {
      dashBody.querySelectorAll('.dash-sub').forEach(s => {
        const k = s.classList.contains('dash-osc') ? 'osc' : 'journal'
        s.classList.toggle('collapsed', !subOpen[k])
        const b = s.querySelector('.dash-sub-body'); if (!b) return
        if (k === 'osc') { b.style.minHeight = ''; b.style.height = subHeight.osc + 'px' }   // fixed → the scope SCROLLS inside + the ⇕ is always in view
        else { b.style.height = 'auto'; b.style.minHeight = subHeight.journal + 'px' }        // the journal grows to show the whole book
      })
    }
    function render() { dashBody.innerHTML = buildBody(); applySubs() }
    render()

    // each sub-card's ⇕ slider — drag to set THAT sub-body's height (it scrolls inside) instead of the whole card
    dashBody.addEventListener('mousedown', e => {
      const sl = e.target.closest('.dash-sub-slider'); if (!sl) return
      e.preventDefault(); e.stopPropagation()
      const k = sl.dataset.sub, b = sl.parentElement.querySelector('.dash-sub-body'); if (!b) return
      const sy = e.clientY, sh = b.offsetHeight
      document.body.classList.add('resizing')
      const move = ev => { const h = Math.max(80, sh + ev.clientY - sy); if (k === 'osc') { b.style.height = h + 'px' } else { b.style.minHeight = h + 'px' } subHeight[k] = h }
      const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); document.body.classList.remove('resizing') }
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
    })

    // the journal's notes — persist as you type (survives re-render; restored in buildBody from toto_ex_notes)
    dashBody.addEventListener('input', e => { const n = e.target.closest('.jrnl-note'); if (n) { try { localStorage.setItem('toto_ex_notes', n.value) } catch (_) {} } })

    dashBody.addEventListener('click', e => {
      // collapse / expand the osc or journal sub-card (persist via subOpen)
      const subHead = e.target.closest('.dash-sub-head')
      if (subHead) { e.stopPropagation(); const k = subHead.dataset.sub; subOpen[k] = !subOpen[k]; subHead.parentElement.classList.toggle('collapsed', !subOpen[k]); return }
      // week nav — same pattern as sleep card (fc-logctrl / sNav)
      const tdy = e.target.closest('[data-today]'); if (tdy) { e.stopPropagation(); end = todayIso(); render(); return }
      const arr = e.target.closest('.fc-arrow'); if (arr) { e.stopPropagation(); end = dShiftIso(end, +arr.dataset.arrow); render(); return }
      // 🖨 print this week as a clinician report
      const pr = e.target.closest('.ex-print')
      if (pr) { e.stopPropagation(); printWeek(); return }
      // delete a preset — the ✕ on a chip (left page)
      const pdel = e.target.closest('.ex-preset-x')
      if (pdel) { e.stopPropagation(); PRESETS.splice(+pdel.dataset.del, 1); savePresets(); render(); return }
      // save the current form as a new preset (right page)
      const padd = e.target.closest('.ex-preset-add')
      if (padd) {
        e.stopPropagation()
        const ni = dashBody.querySelector('.ex-log-in[type=text]'), di = dashBody.querySelector('.ex-log-in[type=number]'), sel = dashBody.querySelector('.ex-log-form select')
        const name = ni && ni.value.trim(), dur = (di && parseInt(di.value)) || 30, met = sel ? parseFloat(sel.value) : 3.5
        const sta = dashBody.querySelector('.ex-log-status')
        if (!name) { if (sta) sta.textContent = 'type an activity first, then save it'; return }
        if (PRESETS.some(p => p.type.toLowerCase() === name.toLowerCase())) { if (sta) sta.textContent = `"${name}" is already a preset`; return }
        PRESETS.push({ type: name, dur, met }); savePresets(); render(); return
      }
      // preset — fills the log form
      const preset = e.target.closest('.ex-preset')
      if (preset) {
        e.stopPropagation()
        dashBody.querySelectorAll('.ex-preset').forEach(b => b.classList.remove('active'))
        preset.classList.add('active')
        const ni  = dashBody.querySelector('.ex-log-in[type=text]')
        const di  = dashBody.querySelector('.ex-log-in[type=number]')
        const sel = dashBody.querySelector('.ex-log-form select')
        if (ni)  ni.value  = preset.dataset.type
        if (di)  di.value  = preset.dataset.dur
        if (sel) { let best = null, bestDiff = Infinity; [...sel.options].forEach(o => { const diff = Math.abs(parseFloat(o.value) - parseFloat(preset.dataset.met)); if (diff < bestDiff) { bestDiff = diff; best = o } }); if (best) sel.value = best.value }
        return
      }
      // log submit — persist + re-render
      const sub = e.target.closest('.ex-log-submit')
      if (!sub) return
      e.stopPropagation()
      const ni  = dashBody.querySelector('.ex-log-in[type=text]')
      const ti  = dashBody.querySelector('.ex-log-in[type=time]')
      const di  = dashBody.querySelector('.ex-log-in[type=number]')
      const sel = dashBody.querySelector('.ex-log-form select')
      const dti = dashBody.querySelector('.ex-log-in[type=date]')
      const sta = dashBody.querySelector('.ex-log-status')
      const name = ni && ni.value.trim(), dur = di && parseInt(di.value)
      if (!name || !dur) { if (sta) sta.textContent = 'need activity + duration'; return }
      const [hh, mm] = ((ti && ti.value) || '10:00').split(':').map(Number)
      const ampm = hh >= 12 ? 'PM' : 'AM', h12 = hh % 12 || 12
      const startFmt = `${h12}:${String(mm).padStart(2, '0')} ${ampm}`
      const met  = sel ? parseFloat(sel.value) : 3.5
      const date = (dti && dti.value) || new Date().toISOString().slice(0, 10)
      const kcal = Math.round(met * 132 * (dur / 60))
      try {
        const stored = JSON.parse(localStorage.getItem('toto_exercise_log') || '[]')
        stored.push({ date, type: name, start: startFmt, duration_min: dur, met })
        localStorage.setItem('toto_exercise_log', JSON.stringify(stored))
      } catch (_) {}
      render()
      const newSta = dashBody.querySelector('.ex-log-status')
      if (newSta) { newSta.textContent = `✓ logged ${dur}min ${name} — ~${kcal} kcal`; setTimeout(() => { if (newSta) newSta.textContent = '' }, 4000) }
    })

    // ── 💪 exercise profile: ⚙️ gear panel (same pattern as food / sleep) ──
    const EP_KEY = 'toto_exercise_profile'
    const exPanel = document.createElement('div'); exPanel.className = 'sleep-setup'; exPanel.hidden = true
    exPanel.innerHTML = `<div class="sleep-setup-head">⚙️ exercise settings</div>` + EX_PROFILE_HTML + `<div class="ls-close-row"><button class="ls-close ex-setup-x">✕ close settings</button></div>`
    cardBody.appendChild(exPanel)   // into the BODY → head + ⚙️ gear stay visible (gear toggles)
    // GLOBAL settings rule: settings OR content. .sleep-setup is position:absolute inset:0, so the auto-height
    // body needs a definite height while open (else the panel collapses to a sliver — the sleep bug).
    const epSetOpen = on => {
      [...cardBody.children].forEach(n => { if (n !== exPanel) { n.hidden = on; n.style.display = on ? 'none' : '' } })
      exPanel.hidden = !on
      if (on) el.classList.remove('collapsed')   // open the wellness station so the panel is visible
      cardBody.style.height = 'auto'; cardBody.style.overflow = 'visible'   // panel flows → body grows, desk scrolls
      if (on) epLoad()
    }
    const epFields = () => exPanel.querySelectorAll('[data-k]')
    const epLoad = () => { try { const p = JSON.parse(localStorage.getItem(EP_KEY) || '{}'); epFields().forEach(f => { if (p[f.dataset.k] != null) f.value = p[f.dataset.k] }) } catch (_) {} }
    const epSave = () => {
      const p = {}; epFields().forEach(f => { if (f.value && f.value.trim()) p[f.dataset.k] = f.value.trim() })
      localStorage.setItem(EP_KEY, JSON.stringify(p))
      const m = exPanel.querySelector('.sp-msg'); if (m) { m.textContent = '✓ saved'; setTimeout(() => { m.textContent = '' }, 1800) }
    }
    exPanel.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.ex-setup-x')) { epSetOpen(false); return } if (e.target.closest('.sp-save')) epSave() })
    exGear.addEventListener('click', e => { e.stopPropagation(); epSetOpen(exPanel.hidden) })

    return el
  }

  // ── 🥗 food — Sum's real diet data (oz0.3), GREEN-FIELD rebuild. not a dashboard — a pantry you OPERATE:
  //    icon cards with dot-grid fill (the pips ARE the bar), state-colored by freshness, sectioned. tap −/＋
  //    to eat from the pantry (empties → grocery → ozhunga reorder). tracked by container, macros done once. ──

  const FOOD_PROFILE_HTML = `
    <div class="sp-block">
      <div class="sp-head">🥗 food profile — wellness reads this · no repeat questions</div>
      <div class="sp-grid">
        <label>diet<select class="sp-in" data-k="diet">
          <option value="">— choose —</option>
          <option>omnivore</option><option>vegetarian</option><option>vegan</option>
          <option>pescatarian</option><option>keto</option><option>paleo</option>
          <option>halal</option><option>kosher</option><option>other</option>
        </select></label>
        <label>how often I like to eat<input type="text" class="sp-in" data-k="frequency" placeholder="2–3 big meals · no snacking"></label>
        <label class="sp-full">how much at a time<textarea class="sp-ta" data-k="portion" rows="2" placeholder="large portions · one plate rule"></textarea></label>
        <label class="sp-full">favorite foods (good)<textarea class="sp-ta" data-k="favorites_good" rows="2" placeholder="smoothies, grilled chicken, broccoli, pistachios"></textarea></label>
        <label class="sp-full">favorite foods (bad — comfort foods I lean on)<textarea class="sp-ta" data-k="favorites_bad" rows="2" placeholder="sandwiches, cheese, anything fast"></textarea></label>
        <label class="sp-full">treats I allow myself<textarea class="sp-ta" data-k="treats" rows="2" placeholder="grapes, dark chocolate, pistachios"></textarea></label>
        <label class="sp-full">temptations I'm trying to avoid<textarea class="sp-ta" data-k="temptations" rows="2" placeholder="late-night snacking, alcohol, soda"></textarea></label>
        <label class="sp-full">background (anything wellness should know without asking)<textarea class="sp-ta" data-k="background" rows="3" placeholder="high caloric need (3000+), cook in batches, no food allergies"></textarea></label>
      </div>
      <button class="sp-save">save profile</button>
      <div class="sp-msg"></div>
    </div>
    <div class="sp-divider"></div>`

  const FOOD = window.DASH_DATA.food   // meals + pantry — see dashboards-data.js
  const FOOD_SECT = [['ready', '🍗 cooked & ready'], ['prepped', '🥗 prepped'], ['stocked', '📦 in stock'], ['buy', '🛒 grocery · buy']]
  window.CARD_BUILDERS.food = function buildFood() {
    const sum = ms => ms.reduce((a, m) => ({ kcal: a.kcal + (+m.kcal || 0), p: a.p + (+m.p || 0), f: a.f + (+m.f || 0), c: a.c + (+m.c || 0) }), { kcal: 0, p: 0, f: 0, c: 0 })
    const dShift = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
    const dFmt = s => { const d = new Date(s + 'T12:00:00'); return isNaN(d) ? s : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate() }
    const latest = () => { const ds = [...new Set(FOOD.meals.map(m => m.d).filter(Boolean))].sort(); return ds[ds.length - 1] || '2026-03-26' }
    let logRange = 2, logEnd = latest()   // the Journal tab opens on the 2-day diary (left=yesterday · right=today)
    const TODAY = todayIso()                                      // the REAL today (so "today" jumps to now, not the last logged day)
    const isFuture = d => d > TODAY                               // days after today are PLANS, not logs — fill them ahead
    FOOD.meals.forEach((m, i) => { if (!m.id) m.id = 'm' + i })   // stable ids → editable per-meal notes
    const grp = sts => FOOD.pantry.filter(i => sts.includes(i.st))
    const dots = (ct, mx) => { const cap = Math.min(mx || 8, 10); let h = '<div class="fc-dots">'; for (let k = 0; k < cap; k++) h += `<div class="fc-dot${k < ct ? ' on' : ''}"></div>`; return h + '</div>' }
    const meal = m => `<div class="dash-meal-row${m.status === 'planned' ? ' planned' : ''}"><div class="dash-meal"><span class="dash-meal-when">${m.t}</span><span class="dash-meal-what">${m.n}</span><span class="dash-meal-kcal">${m.kcal || '—'}</span></div><div class="fc-mnote" contenteditable="true" spellcheck="false" data-note-id="${m.id}" data-ph="＋ note — mood · why · how you felt">${m.note || ''}</div></div>`
    const fcard = (i, eat) => {
      const cls = i.ct === 0 ? 'restock' : i.ct <= 1 ? 'aging' : (i.st === 'ready' ? 'fresh' : 'stock')
      const ctrl = eat
        ? `<button class="fc-eat" data-k="${i.k}">I'm eating this →</button>`
        : `<div class="fc-row"><button class="fc-btn" data-k="${i.k}" data-d="-1">−</button><span class="fc-ct${i.ct === 0 ? ' none' : ''}">${i.ct}</span><button class="fc-btn" data-k="${i.k}" data-d="1">＋</button></div>`
      return `<div class="fc ${cls}"><span class="fc-icon" contenteditable="true" spellcheck="false" data-k="${i.k}" title="tap to edit — emoji or your own 3-char emoticon">${i.icon}</span><div class="fc-name">${i.n}</div>${ctrl}<div class="fc-unit">${i.u || ''}</div>${dots(i.ct, i.mx)}<div class="fc-note" contenteditable="true" spellcheck="false" data-note-k="${i.k}" data-ph="＋ note">${i.note || ''}</div>${i.exp ? `<div class="fc-warn">⚠ ${i.exp} left</div>` : ''}</div>`
    }
    const fuel = (t, label) => { const kP = t.p * 4, kC = t.c * 4, kF = t.f * 9, s = (kP + kC + kF) || 1, w = x => Math.round(100 * x / s); return `<div class="fc-fuel"><div class="fc-fuel-top"><span>🔥 <b>${t.kcal.toLocaleString()}</b> <small>${label}</small></span><span>P${t.p} · F${t.f} · C${t.c}</span></div><div class="fc-fuel-bar"><span class="p" style="width:${w(kP)}%"></span><span class="c" style="width:${w(kC)}%"></span><span class="f" style="width:${w(kF)}%"></span></div><div class="fc-fuel-key"><span class="p">protein ${t.p}g · ${w(kP)}%</span><span class="c">carbs ${t.c}g · ${w(kC)}%</span><span class="f">fat ${t.f}g · ${w(kF)}%</span></div></div>` }
    // ＋add a manual item — sel adds a state picker (pantry), 'meal' adds a kcal field; everything else adds to its tab's state
    const addRow = (add, ph, sel, planning) => `<div class="fc-addrow"><input class="fc-in fc-in-n" placeholder="${ph}">${sel ? '<select class="fc-in fc-sel"><option value="stocked">needs prep</option><option value="ready">ready</option><option value="prepped">prepped</option><option value="buy">buy</option></select>' : ''}${add === 'meal' ? '<input class="fc-in fc-in-k" type="number" placeholder="kcal" min="0">' : ''}<button class="fc-add${planning ? ' plan' : ''}" data-add="${add}">＋ ${add === 'meal' ? (planning ? 'plan' : 'log') : 'add'}</button><input class="fc-in fc-in-note" placeholder="＋ a note — mood · why · how you felt before / after (optional)">${add === 'meal' ? `<div class="fc-mac"><span class="fc-mac-lbl">macros · g</span><input class="fc-in fc-in-m" data-m="p" type="number" min="0" placeholder="P"><input class="fc-in fc-in-m" data-m="f" type="number" min="0" placeholder="F"><input class="fc-in fc-in-m" data-m="c" type="number" min="0" placeholder="C"></div><div class="fc-serv-row"><span class="fc-mac-lbl">servings</span>${SERV.map(([k, ic, nm]) => `<label class="fc-serv-in" title="${nm}">${ic}<input class="fc-in fc-in-s" data-s="${k}" type="number" min="0" placeholder="0"></label>`).join('')}</div>` : ''}</div>`
    // ── osc/journal beans — a tab's data-viz goes in the green SCOPE, its operate surface in the leather BOOK.
    //    each tab returns oscBean(scope) + journalBean(operate). "diff journal and osc on each tab." ──
    const oscBean = (label, html) => `<div class="dash-sub dash-osc"><div class="dash-sub-head" data-sub="osc">🩺 ${label}<span class="dash-sub-caret">▼</span></div><div class="dash-sub-body">${html}</div><div class="dash-sub-slider" data-sub="osc" title="drag to resize">⇕</div></div>`
    const journalBean = (label, html) => `<div class="dash-sub dash-journal-card"><div class="dash-sub-head" data-sub="journal">📓 ${label}<span class="dash-sub-caret">▼</span></div><div class="dash-sub-body"><div class="journal-pages single"><div class="journal-page left">${html}</div></div></div><div class="dash-sub-slider" data-sub="journal" title="drag to resize">⇕</div></div>`
    // the OPEN book — two real pages (left/right page pngs). header sits above the spread; foot below it.
    const journalBean2 = (label, header, left, right, foot) => `<div class="dash-sub dash-journal-card"><div class="dash-sub-head" data-sub="journal">📓 ${label}<span class="dash-sub-caret">▼</span></div><div class="dash-sub-body">${header || ''}<div class="journal-pages"><div class="journal-page left">${left}</div><div class="journal-page right">${right}</div></div>${foot || ''}</div><div class="dash-sub-slider" data-sub="journal" title="drag to resize">⇕</div></div>`
    // ── the tabs (views onto the one doc), ＋add on each ──
    // ── the CARD tabs (pantry · eat · prep · grocery) — osc = the cards (the picker: −/＋ · dot-grids) ·
    //    journal = the ＋ INPUT: snap it for the AI (the agents' ＋: 📸 cam · 🖥️ screen · 📎 file · 🔗 link) or type it. ──
    const ATT = `<div class="fc-attach"><button class="fc-att" data-att="photo">📸 photo</button><button class="fc-att" data-att="screen">🖥️ screen</button><button class="fc-att" data-att="file">📎 file</button><button class="fc-att" data-att="link">🔗 link</button></div>`
    const stockInput = (addKey, ph, sel, blurb) => `<div class="fc-group-title">${blurb}</div>${ATT}${addRow(addKey, ph, sel)}`
    const pantryHTML = () => {
      const cards = FOOD_SECT.map(([st, title]) => { const its = FOOD.pantry.filter(i => i.st === st); return its.length ? `<div class="fc-group"><div class="fc-group-title">${title}</div><div class="fc-items">${its.map(i => fcard(i, false)).join('')}</div></div>` : '' }).join('') || `<div class="fc-empty">pantry's empty — stock it in the book →</div>`
      return oscBean('📦 your pantry · pick + adjust', cards) + journalBean('＋ stock it', stockInput('pantry', 'or just type an item', true, `＋ what'd you bring home? snap it — wellness reads the labels &amp; container sizes`))
    }
    const eatHTML = () => {
      const items = grp(['ready', 'prepped'])
      const cards = `<div class="fc-group-title">🍽 ready &amp; prepped · tap "I'm eating this" to remove</div><div class="fc-items">${items.length ? items.map(i => fcard(i, true)).join('') : '<div class="fc-empty">nothing prepped yet.</div>'}</div>`
      return oscBean('🍽 ready now · zero decisions', cards) + journalBean('＋ add ready', stockInput('ready', 'or type something ready to eat', false, '＋ add something ready — snap it or type it'))
    }
    const prepHTML = () => {
      const items = grp(['stocked'])
      const cards = `<div class="fc-group-title">🔪 needs prepping · cook + portion</div><div class="fc-items">${items.length ? items.map(i => fcard(i, false)).join('') : '<div class="fc-empty">nothing waiting to prep.</div>'}</div>`
      return oscBean('🔪 to prep', cards) + journalBean('＋ add to prep', stockInput('stocked', 'or type a raw / needs-prep item', false, '＋ snap it at prep — wellness reads labels + container sizes, does the macro math, pushes it to ready'))
    }
    const groceryHTML = () => {
      const items = grp(['buy', 'depleted'])
      const cards = `<div class="fc-group-title">🛒 need to buy</div><div class="fc-items">${items.length ? items.map(i => fcard(i, false)).join('') : '<div class="fc-empty">list is clear 🎉</div>'}</div><div class="fc-reorder">empty an item and it drops here → reorder from <b>ozhunga.com</b> <span class="food-soon">(store card · pending)</span></div>`
      // the journal = a simple shopping list — toggle-check each item off as you grab it
      const checklist = items.length ? `<div class="grocery-list">${items.map(i => `<label class="gl-item${i.checked ? ' gl-done' : ''}"><input type="checkbox" class="gl-check" data-k="${i.k}"${i.checked ? ' checked' : ''}><span class="gl-icon">${i.icon || '🛒'}</span><span class="gl-name">${esc(i.n)}</span></label>`).join('')}</div>` : `<div class="fc-empty">list is clear 🎉</div>`
      const journal = `<div class="fc-group-title">🛒 need to buy · check it off</div>${checklist}<button class="fc-jprint" data-jp="grocery">🖨 print list</button>${stockInput('buy', 'or type an item (e.g. avocado)', false, '＋ add to the list — snap a label or type it')}`
      return oscBean('🛒 the list', cards) + journalBean('🛒 shopping list', journal)
    }
    // ── the log's serving taxonomy — each meal carries sv:{fr,vg,cb,pr,al,sw} (food-group servings,
    //    not grams). week/month tally these by day + aggregate. macros (P/F/C) stay grams. ──
    const SERV = [['fr', '🍎', 'fruit'], ['vg', '🥦', 'veggies'], ['cb', '🍞', 'carbs'], ['pr', '🍗', 'protein'], ['al', '🍺', 'alcohol'], ['sw', '🍰', 'sweets']]
    const sumServ = ms => ms.reduce((a, m) => { const s = m.sv || {}; SERV.forEach(([k]) => a[k] = (a[k] || 0) + (+s[k] || 0)); return a }, {})
    const dayList = (a, b) => { const out = []; for (let d = a; d <= b; d = dShift(d, 1)) out.push(d); return out }
    const loggedDays = (a, b) => dayList(a, b).filter(d => FOOD.meals.some(m => m.d === d))
    // a day as a column (the 3-day view): header (name · kcal) over the day's meal list
    const dayColumn = d => {
      const ms = FOOD.meals.filter(m => m.d === d).sort((x, y) => (x.t > y.t ? 1 : -1)), s = sum(ms)
      return `<div class="fc-daycol"><div class="fc-daycol-h"><span>${dFmt(d)}</span><span class="k">${s.kcal ? s.kcal.toLocaleString() : '—'}</span></div>${ms.length ? ms.map(meal).join('') : '<div class="fc-empty">—</div>'}</div>`
    }
    // the meal-frequency list (week/month): identical meals collapsed → ×count + their total kcal
    const freqHTML = ms => {
      const m = {}; ms.forEach(x => { const g = m[x.n] || (m[x.n] = { n: x.n, ct: 0, kcal: 0 }); g.ct++; g.kcal += (+x.kcal || 0) })
      const rows = Object.values(m).sort((a, b) => b.ct - a.ct || b.kcal - a.kcal)
      return rows.length ? rows.map(g => `<div class="dash-meal"><span class="dash-meal-what">${g.n}</span><span class="fc-x">×${g.ct}</span><span class="dash-meal-kcal">${g.kcal.toLocaleString()}</span></div>`).join('') : '<div class="fc-empty">no meals logged.</div>'
    }
    // the breakdown table — kcal · macros (grams) · the six serving counts. dayRows ? per-day (week)
    //  : just the rolled-up total+avg (month, "aggregated"). avg is per LOGGED day (days with meals).
    const cell = v => `<td>${v ? (typeof v === 'number' && v % 1 ? v.toFixed(1) : v.toLocaleString()) : '<span class="z">·</span>'}</td>`
    const dataCells = (s, sv) => `${cell(s.kcal)}${cell(s.p)}${cell(s.f)}${cell(s.c)}${SERV.map(([k]) => cell(sv[k] || 0)).join('')}`
    const breakdown = (ms, dayRows, firstLabel) => {
      const head = `<tr><th class="d">${firstLabel}</th><th>kcal</th><th>P</th><th>F</th><th>C</th>${SERV.map(([k, ic, nm]) => `<th title="${nm} servings">${ic}</th>`).join('')}</tr>`
      const body = (dayRows || []).map(d => { const dm = FOOD.meals.filter(m => m.d === d); return `<tr><td class="d">${dFmt(d)}</td>${dataCells(sum(dm), sumServ(dm))}</tr>` }).join('')
      const tot = sum(ms), tsv = sumServ(ms), n = new Set(ms.map(m => m.d)).size || 1
      const avgS = { kcal: Math.round(tot.kcal / n), p: Math.round(tot.p / n), f: Math.round(tot.f / n), c: Math.round(tot.c / n) }
      const avgV = {}; SERV.forEach(([k]) => avgV[k] = +((tsv[k] || 0) / n).toFixed(1))
      const totRow = `<tr class="tot"><td class="d">total</td>${dataCells(tot, tsv)}</tr>`
      const avgRow = `<tr class="avg"><td class="d">avg / day</td>${dataCells(avgS, avgV)}</tr>`
      return `<div class="fc-tablewrap"><table class="fc-tbl"><thead>${head}</thead><tbody>${body}${totRow}${avgRow}</tbody></table></div><div class="fc-cap">avg is per day with meals (${n} ${n === 1 ? 'day' : 'days'}) · 🍎🥦🍞🍗🍺🍰 = food-group servings</div>`
    }
    // 📓 the Journal tab — osc = the WEEK (macros + by-day breakdown, prints by week) · journal = the 2-DAY
    //    diary (left=yesterday · right=today, ←/→/today moves the window, the week osc follows) + log input.
    const logHTML = () => {
      const future = isFuture(logEnd)
      const wkStart = dShift(logEnd, -6), wkMeals = FOOD.meals.filter(m => m.d >= wkStart && m.d <= logEnd)
      const oscInner = fuel(sum(wkMeals), 'this week · ' + dFmt(wkStart) + ' → ' + dFmt(logEnd))
        + `<div class="dash-block"><div class="dash-block-label">meals · most repeated</div>${freqHTML(wkMeals)}</div>`
        + `<div class="dash-block"><div class="dash-block-label">by day · macros + servings</div>${breakdown(wkMeals, loggedDays(wkStart, logEnd), 'this week')}</div>`
      const start2 = dShift(logEnd, -1)
      const nav = `<div class="fc-logctrl"><button class="fc-arrow" data-arrow="-1" title="back a day">←</button><div class="sw-weeklabel">${dFmt(start2)} → ${dFmt(logEnd)}</div><button class="fc-range fc-today-mid${logEnd === TODAY ? ' on-today' : ''}" data-today="1" title="jump to today">today</button><button class="fc-arrow" data-arrow="1" title="forward a day — plan ahead">→</button></div>`
      const banner = future
        ? `<div class="fc-planbanner">🔮 planning · <b>${dFmt(logEnd)}</b> hasn’t happened — fill it below</div>`
        : (logEnd !== TODAY ? `<div class="fc-planbanner past">📅 looking back · <b>${dFmt(logEnd)}</b></div>` : '')
      const foot = `<button class="fc-jprint" data-jp="week">🖨 print this week</button><div class="fc-group-title">＋ log a meal — snap the plate for the AI, or type it</div>${ATT}${addRow('meal', future ? 'plan a meal for ' + dFmt(logEnd) : 'meal name', false, future)}`
      return oscBean('🥗 the week', oscInner) + journalBean2('2-day diary', nav + banner, dayColumn(start2), dayColumn(logEnd), foot)
    }
    const TABS = [['pantry', '📦 Pantry'], ['eat', '🍽 Eat Now'], ['prep', '🔪 Prep'], ['log', '📓 Journal'], ['grocery', '🛒 Grocery'], ['recipe', '🍳 Recipe']]
    // 🍳 RECIPE — osc = a picker + the chosen recipe's macros (total + per serving); journal = the full method
    //    in step-tabs (🛒 store → 🔪 prep → 🌿 garnish → 🍽 serve), with how-many × what-size servings.
    const RECIPES = [
      { name: 'Caesar Salad + Chicken', servings: 2, size: 'large bowl', macros: { kcal: 1300, p: 92, f: 82, c: 48 },
        store: ['1 romaine head', '2 chicken breasts', 'parmesan (1 cup, shaved)', 'caesar dressing', 'croutons', '1 lemon'],
        prep: ['grill chicken ~6–7 min/side, rest 5 min, slice', 'wash + dry romaine, chop', 'shave the parmesan'],
        garnish: ['cracked black pepper', 'a lemon wedge', 'extra shaved parmesan'],
        serve: ['toss romaine with dressing', 'plate, fan the chicken on top', 'finish with croutons + parmesan'] },
      { name: 'Garlic Bread', role: 'side', servings: 2, size: 'slices', macros: { kcal: 420, p: 10, f: 22, c: 46 },
        store: ['½ baguette', 'butter', '3 garlic cloves', 'parsley'],
        prep: ['mince the garlic', 'soften butter, fold in garlic + chopped parsley'],
        garnish: ['extra parsley', 'flaky salt'],
        serve: ['spread thick, broil 3–4 min until golden'] },
      { name: 'Pork Chops + Greens', role: 'main', servings: 2, size: 'plate', macros: { kcal: 1100, p: 78, f: 70, c: 22 },
        store: ['2 thick pork chops', 'broccoli (1 head)', 'butter', 'garlic', 'salt + pepper'],
        prep: ['salt the chops, rest 20 min', 'steam the broccoli ~5 min', 'mince garlic'],
        garnish: ['a knob of garlic butter', 'flaky salt'],
        serve: ['sear chops 4 min/side to 145°F, rest', 'plate with the greens', 'spoon the pan butter over'] },
      { name: 'Roasted Sweet Potato', role: 'side', servings: 2, size: 'wedges', macros: { kcal: 360, p: 4, f: 9, c: 64 },
        store: ['2 sweet potatoes', 'olive oil', 'paprika', 'salt'],
        prep: ['cut into wedges', 'toss with oil + paprika + salt'],
        garnish: ['flaky salt'],
        serve: ['roast 425°F ~25 min, flip once'] },
    ]
    // 🍳 the RECIPE BOOK — two recipes that go together per spread (main + side). ←/→ flips spreads; the osc is
    //    the index (jump to any pairing) + the combined kcal. one step selector cooks the pair together.
    let recipePair = 0, recipeStep = 'store'
    const recipeHTML = () => {
      const pairs = Math.ceil(RECIPES.length / 2)
      recipePair = Math.max(0, Math.min(pairs - 1, recipePair))
      const a = RECIPES[recipePair * 2], b = RECIPES[recipePair * 2 + 1]
      const STEPS = [['store', '🛒 store'], ['prep', '🔪 prep'], ['garnish', '🌿 garnish'], ['serve', '🍽 serve']]
      const page = r => {
        if (!r) return '<div class="fc-empty">—</div>'
        const per = m => Math.round(m / (r.servings || 1))
        const steps = (r[recipeStep] || []).map(s => `<li>${esc(s)}</li>`).join('') || '<li>—</li>'
        return `<div class="recipe-head">${esc(r.name)}</div><div class="recipe-sub">${r.role || ''} · ${r.servings} × ${esc(r.size)} · ${r.macros.kcal} kcal · ${per(r.macros.kcal)}/serving</div><ol class="recipe-steps">${steps}</ol>`
      }
      const idx = Array.from({ length: pairs }, (_, i) => { const x = RECIPES[i * 2]; return `<button class="fc-range${i === recipePair ? ' on' : ''}" data-rpair="${i}">${esc((x && x.name.split(' + ')[0]) || ('spread ' + (i + 1)))}</button>` }).join('')
      const pairKcal = (a ? a.macros.kcal : 0) + (b ? b.macros.kcal : 0)
      const oscInner = `<div class="fc-ranges" style="flex-wrap:wrap;gap:5px">${idx}</div><div class="fc-fuel"><div class="fc-fuel-top"><span>🍳 <b>${esc(a ? a.name : '')}</b>${b ? ' + ' + esc(b.name) : ''}</span><span>🔥 ${pairKcal.toLocaleString()} kcal</span></div></div>`
      const stepTabs = `<div class="ftabs">${STEPS.map(([k, l]) => `<button class="ftab fc-rstep${k === recipeStep ? ' on' : ''}" data-rstep="${k}">${l}</button>`).join('')}</div>`
      const nav = `<div class="fc-logctrl"><button class="fc-arrow" data-rnav="-1" title="previous pairing">←</button><div class="sw-weeklabel">spread ${recipePair + 1} / ${pairs}</div><button class="fc-arrow" data-rnav="1" title="next pairing">→</button></div>`
      // the step tabs ride ON the page (a cream bar spanning the spread); nav is just the ←/→
      const book = `<div class="dash-sub dash-journal-card"><div class="dash-sub-head" data-sub="journal">📓 the recipe book<span class="dash-sub-caret">▼</span></div><div class="dash-sub-body">${nav}<button class="fc-jprint" data-jp="recipe">🖨 print this recipe</button><div class="journal-pages"><div class="recipe-steptabs">${stepTabs}</div><div class="journal-page left">${page(a)}</div><div class="journal-page right">${page(b)}</div></div></div><div class="dash-sub-slider" data-sub="journal" title="drag to resize">⇕</div></div>`
      return oscBean('🍳 recipe index', oscInner) + book
    }
    const VIEW = { pantry: pantryHTML, eat: eatHTML, prep: prepHTML, log: logHTML, grocery: groceryHTML, recipe: recipeHTML }
    // the food doc lives in the sandbox — plan = expectation, log = reality, same file. wellness reads/writes it.
    let lastSynced = ''
    const sync = () => { try { window.SANDBOX = window.SANDBOX || {}; const data = JSON.stringify(FOOD, null, 2); window.SANDBOX['food-plan.json'] = { kind: 'doc', ext: 'json', mime: 'application/json', data }; lastSynced = data } catch (_) {} }
    const foodGear = document.createElement('button')
    foodGear.className = 'dash-gear'; foodGear.type = 'button'; foodGear.textContent = '⚙️'
    foodGear.title = 'food profile — wellness reads this so it never re-asks'
    const body = `
      <div class="sleep-rpt"><div class="sleep-rpt-title">🥗 Food · ${FOOD.day}</div><div class="sleep-rpt-sub">a pantry you operate · plan = expectation, log = reality, same doc · 📷 hands a pic to the wellness crystal to read</div></div>
      <div class="ftabs">${TABS.map(([k, l]) => `<button class="ftab" data-tab="${k}">${l}</button>`).join('')}</div>
      <div class="fview"></div>
      <button class="fc-snap">📷 snap a plate or a pint → opens wellness to read it</button>
      <input type="file" class="fc-snap-in" accept="image/*" hidden>`
    const el = dashCard('food', '🥗', 'FOOD', body, { badge: 'real · Mar 2026', live: true, lav: true, badgeTitle: "Sum's real oz0.3 food log (Mar 25–31) · operates now, AI sync pending", gear: foodGear })
    el.querySelector('.card-body').style.height = '560px'
    const view = el.querySelector('.fview')
    let tab = 'pantry'
    // the osc/journal sub-cards (on tabs that use the beans) — collapse + resize, re-applied each render
    const foodSubOpen = { osc: true, journal: true }, foodSubHeight = { osc: 280, journal: 340 }
    const foodApplySubs = () => view.querySelectorAll('.dash-sub').forEach(s => {
      const k = s.classList.contains('dash-osc') ? 'osc' : 'journal'
      s.classList.toggle('collapsed', !foodSubOpen[k])
      const b = s.querySelector('.dash-sub-body'); if (!b) return
      if (k === 'osc') { b.style.minHeight = ''; b.style.height = foodSubHeight.osc + 'px' } else { b.style.height = 'auto'; b.style.minHeight = foodSubHeight.journal + 'px' }
    })
    const render = t => { tab = t || tab; view.innerHTML = (VIEW[tab] || pantryHTML)(); el.querySelectorAll('.ftab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab)); foodApplySubs(); sync() }
    el.querySelector('.ftabs').addEventListener('click', e => { const b = e.target.closest('.ftab'); if (b) { e.stopPropagation(); render(b.dataset.tab) } })
    // the pantry's ＋ → the wellness agent's attach engine (📸 cam · 🖥️ screen · 📎 file · 🔗 link) — snap groceries for the AI
    const toWellness = act => { if (window.toggleAgent) window.toggleAgent('wellness', true); setTimeout(() => { const bar = document.querySelector('.agent-bar.agent-wellness'); if (bar && window.attachAction) window.attachAction(bar, act) }, 110) }
    // the grocery shopping-list checkboxes — toggle an item off (no re-render, keeps your place)
    view.addEventListener('change', e => { const ck = e.target.closest('.gl-check'); if (!ck) return; const it = FOOD.pantry.find(x => x.k === ck.dataset.k); if (it) { it.checked = ck.checked; const row = ck.closest('.gl-item'); if (row) row.classList.toggle('gl-done', ck.checked); sync() } })
    view.addEventListener('mousedown', e => {   // drag a sub-card's ⇕ slider (osc = height · journal = floor)
      const sl = e.target.closest('.dash-sub-slider'); if (!sl) return
      e.preventDefault(); e.stopPropagation()
      const k = sl.dataset.sub, b = sl.parentElement.querySelector('.dash-sub-body'); if (!b) return
      const sy = e.clientY, sh = b.offsetHeight; document.body.classList.add('resizing')
      const move = ev => { const h = Math.max(80, sh + ev.clientY - sy); if (k === 'osc') b.style.height = h + 'px'; else b.style.minHeight = h + 'px'; foodSubHeight[k] = h }
      const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); document.body.classList.remove('resizing') }
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
    })
    // 🖨 the PRINT bean on food — the week's nutrition as a clinician report (Sum's session-prep format)
    function printFood() {
      const end = latest(), start = dShift(end, -6)
      const win = FOOD.meals.filter(m => m.d >= start && m.d <= end)
      const dayList2 = []; for (let d = start; d <= end; d = dShift(d, 1)) dayList2.push(d)
      const dayCount = new Set(win.map(m => m.d)).size || 1
      const t = sum(win), sv = sumServ(win), range = dFmt(start) + ' → ' + dFmt(end)
      const rows = dayList2.map(d => {
        const dm = FOOD.meals.filter(m => m.d === d), ds = sum(dm)
        const meals = dm.length ? dm.map(m => `${esc(m.n)} &middot; ${m.kcal || 0} kcal${m.status === 'planned' ? ' (planned)' : ''}`).join('<br>') : '<span class="z">—</span>'
        return `<tr><td class="d">${dFmt(d)}</td><td class="n">${ds.kcal || 0}</td><td class="n">${ds.p || 0}/${ds.f || 0}/${ds.c || 0}</td><td>${meals}</td></tr>`
      }).join('')
      const grocery = FOOD.pantry.filter(i => i.st === 'buy' || i.ct === 0).map(i => esc(i.n)).join(', ') || 'nothing flagged'
      const servLine = SERV.map(([k, ic, nm]) => `${ic} ${nm} ${sv[k] || 0}`).join(' &middot; ')
      const now = new Date().toLocaleDateString()
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Nutrition Report · ${range}</title><style>${REPORT_CSS}</style></head><body>
        <h1>Nutrition Report &mdash; ${range} 🥗</h1>
        <div class="subtitle">Sum Bhodi  |  Food log &middot; macros + servings  &middot;  generated ${now}</div>
        <hr>
        <table class="scope">
          <tr><th>THIS WEEK &mdash; Nutrition Summary</th><th class="t">Value</th></tr>
          <tr><td>Average calories / day</td><td class="t">${Math.round(t.kcal / dayCount)} kcal${FOOD.goal ? ' (goal ' + FOOD.goal + ')' : ''}</td></tr>
          <tr><td>Avg protein / fat / carbs per day</td><td class="t">${Math.round(t.p / dayCount)} / ${Math.round(t.f / dayCount)} / ${Math.round(t.c / dayCount)} g</td></tr>
          <tr><td>Meals logged</td><td class="t">${win.length}</td></tr>
          <tr><td>Days with a log</td><td class="t">${dayCount} / 7</td></tr>
        </table>
        <h2>📊 What the numbers mean</h2>
        <ul>
          <li><b>Calories &amp; macros &mdash;</b> energy + protein / fat / carbs, from a photo of the plate (estimated, flagged as a guess) or logged by hand.</li>
          <li><b>Servings this week &mdash;</b> ${servLine}.</li>
        </ul>
        <h2>📅 Day by day</h2>
        <table class="days"><thead><tr><th>Day</th><th style="text-align:right">kcal</th><th style="text-align:right">P/F/C</th><th>Meals</th></tr></thead><tbody>${rows}</tbody></table>
        <h2>🛒 Grocery / running low</h2>
        <p>${grocery}</p>
        <div class="foot">Prepared with toto &middot; food estimated from photos is flagged as a guess, never fact.<br>This report covers <b>${range}</b>. Pair with the activity + sleep reports for the full picture.</div>
      </body></html>`
      wellnessPrint(html)
    }
    // (no top-bar print on the sub-cards — printing lives in each card's JOURNAL; the 🧘 wellness top bar
    //  carries the one master print. printFood() stays — the journal's "print this week" button calls it.)
    // per-journal prints (grocery list · the recipe spread) — share the print bean
    function printGrocery() {
      const items = grp(['buy', 'depleted'])
      const rows = items.map(i => `<li>${esc(i.n)}${i.checked ? ' &nbsp;✓ got it' : ''}</li>`).join('') || '<li>list is clear 🎉</li>'
      wellnessPrint(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Grocery List</title><style>${REPORT_CSS}</style></head><body><h1>🛒 Grocery List</h1><div class="subtitle">generated ${new Date().toLocaleDateString()}</div><hr><ul style="font-size:15px;line-height:2">${rows}</ul></body></html>`)
    }
    function printRecipe() {
      const sec = (t, arr) => `<h2>${t}</h2><ol>${(arr || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol>`
      const one = r => { if (!r) return ''; const per = m => Math.round(m / (r.servings || 1)); return `<h1>${esc(r.name)}</h1><div class="subtitle">${r.role || ''} · ${r.servings} × ${esc(r.size)} · ${r.macros.kcal} kcal total · ${per(r.macros.kcal)}/serving · P${r.macros.p} F${r.macros.f} C${r.macros.c}</div><hr>${sec('🛒 store list', r.store)}${sec('🔪 prep', r.prep)}${sec('🌿 garnish', r.garnish)}${sec('🍽 serve', r.serve)}` }
      const a = RECIPES[recipePair * 2], b = RECIPES[recipePair * 2 + 1]
      wellnessPrint(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Recipe</title><style>${REPORT_CSS} h2{font-size:14px;margin:14px 0 4px} ol{padding-left:20px;line-height:1.6}</style></head><body>${one(a)}${b ? '<div style="page-break-before:always"></div>' + one(b) : ''}</body></html>`)
    }
    // manual ops everywhere: −/＋ adjust · "I'm eating this" decrements · ＋add into any category · log range/arrows
    view.addEventListener('click', e => {
      const subHead = e.target.closest('.dash-sub-head'); if (subHead) { e.stopPropagation(); const k = subHead.dataset.sub; foodSubOpen[k] = !foodSubOpen[k]; subHead.parentElement.classList.toggle('collapsed', !foodSubOpen[k]); return }
      const rpair = e.target.closest('[data-rpair]'); if (rpair) { e.stopPropagation(); recipePair = +rpair.dataset.rpair; render('recipe'); return }
      const rnav = e.target.closest('[data-rnav]'); if (rnav) { e.stopPropagation(); recipePair += +rnav.dataset.rnav; render('recipe'); return }
      const rstep = e.target.closest('.fc-rstep'); if (rstep) { e.stopPropagation(); recipeStep = rstep.dataset.rstep; render('recipe'); return }
      const att = e.target.closest('.fc-att'); if (att) { e.stopPropagation(); toWellness(att.dataset.att); return }   // pantry ＋ → wellness reads the pic
      const jp = e.target.closest('.fc-jprint'); if (jp) { e.stopPropagation(); const k = jp.dataset.jp; if (k === 'grocery') printGrocery(); else if (k === 'recipe') printRecipe(); else printFood(); return }
      const tdy = e.target.closest('[data-today]'); if (tdy) { e.stopPropagation(); logEnd = TODAY; render(); return }   // jump to today in any view
      const rng = e.target.closest('.fc-range[data-range]'); if (rng) { e.stopPropagation(); logRange = +rng.dataset.range; render(); return }
      const arr = e.target.closest('.fc-arrow'); if (arr) { e.stopPropagation(); logEnd = dShift(logEnd, (+arr.dataset.arrow)); render(); return }   // no clamp — slide into the future to plan
      const btn = e.target.closest('.fc-btn, .fc-eat, .fc-add'); if (!btn) return; e.stopPropagation()
      if (btn.classList.contains('fc-btn')) {
        const it = FOOD.pantry.find(x => x.k === btn.dataset.k); if (!it) return
        it.ct = Math.max(0, Math.min(it.mx, it.ct + (+btn.dataset.d)))
        if (it.ct === 0 && it.st !== 'buy') { it._was = it.st; it.st = 'buy' } else if (it.ct > 0 && it.st === 'buy') it.st = it._was || 'stocked'
      } else if (btn.classList.contains('fc-eat')) {
        const it = FOOD.pantry.find(x => x.k === btn.dataset.k); if (it && it.ct > 0) { it.ct--; if (it.ct === 0) { it._was = it.st; it.st = 'buy' } }
      } else if (btn.classList.contains('fc-add')) {
        const add = btn.dataset.add, n = view.querySelector('.fc-in-n'), nt = view.querySelector('.fc-in-note'), note = (nt && nt.value.trim()) || ''
        if (add === 'meal') { const k = view.querySelector('.fc-in-k'); if (n && n.value.trim()) { const gm = m => { const i = view.querySelector('.fc-in-m[data-m="' + m + '"]'); return i ? +i.value || 0 : 0 }; const sv = {}; SERV.forEach(([sk]) => { const i = view.querySelector('.fc-in-s[data-s="' + sk + '"]'); const v = i ? +i.value || 0 : 0; if (v) sv[sk] = v }); FOOD.meals.push({ id: 'm' + Date.now(), d: logEnd, t: 'now', n: n.value.trim(), kcal: +k.value || 0, p: gm('p'), f: gm('f'), c: gm('c'), sv, status: isFuture(logEnd) ? 'planned' : 'eaten', note }) } }
        else if (n && n.value.trim()) { const sel = view.querySelector('.fc-sel'); const st = add === 'pantry' ? (sel ? sel.value : 'stocked') : add; const ic = { ready: '🍽', prepped: '🥗', stocked: '🥦', buy: '🛒' }[st] || '🍴'; FOOD.pantry.push({ k: 'x' + Date.now(), icon: ic, n: n.value.trim(), u: '', ct: st === 'buy' ? 0 : 1, mx: 4, st, note }) }
      }
      render()
    })
    // editable icons — tap a card's emoji, type your own (emoji or a 3-char emoticon). cap at 3 · Enter blurs.
    view.addEventListener('keydown', e => { const ed = e.target.closest('.fc-icon[contenteditable], .fc-note[contenteditable], .fc-mnote[contenteditable]'); if (ed && e.key === 'Enter') { e.preventDefault(); ed.blur() } })
    view.addEventListener('input', e => { const ic = e.target.closest('.fc-icon[contenteditable]'); if (!ic) return; const c = [...ic.textContent]; if (c.length > 3) { ic.textContent = c.slice(0, 3).join(''); const r = document.createRange(); r.selectNodeContents(ic); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r) } })
    view.addEventListener('focusout', e => {
      // notes (pantry items by k · meals by id) — save the free text, no re-render (keeps the cursor)
      const nt = e.target.closest('.fc-note[contenteditable], .fc-mnote[contenteditable]')
      if (nt) { const txt = nt.textContent.trim(); if (nt.dataset.noteK) { const it = FOOD.pantry.find(x => x.k === nt.dataset.noteK); if (it) it.note = txt } else if (nt.dataset.noteId) { const m = FOOD.meals.find(x => x.id === nt.dataset.noteId); if (m) m.note = txt } sync(); return }
      const ic = e.target.closest('.fc-icon[contenteditable]'); if (!ic) return; const it = FOOD.pantry.find(x => x.k === ic.dataset.k); if (!it) return; it.icon = [...ic.textContent.trim()].slice(0, 3).join('') || it.icon; ic.textContent = it.icon; sync()
    })

    // 📷 → cache the pic + open the wellness crystal + hand it the image (BYOK vision reads it; no local model, no server)
    const snap = el.querySelector('.fc-snap'), snapIn = el.querySelector('.fc-snap-in')
    snap.addEventListener('click', e => { e.stopPropagation(); snapIn.click() })
    snapIn.addEventListener('change', () => {
      const f = snapIn.files[0]; snapIn.value = ''; if (!f) return
      if (window.toggleAgent) window.toggleAgent('wellness', true)
      setTimeout(() => { const bar = document.querySelector('.agent-bar.agent-wellness'); if (bar && window.attachFile) window.attachFile(bar, f) }, 90)
      snap.textContent = '✓ handed to wellness — it’ll read it and ask before touching your log'
      setTimeout(() => { snap.textContent = '📷 snap a plate or a pint → opens wellness to read it' }, 5000)
    })
    render('pantry')

    // ── watch the doc for EXTERNAL writes (wellness's edit_food_doc) → reload FOOD + re-render. our own
    //    sync()s are remembered (lastSynced) so the card never fights itself. closes photo→read→edit→card. ──
    const foodToast = msg => {
      let t = document.getElementById('fc-toast')
      if (!t) { t = document.createElement('div'); t.id = 'fc-toast'; t.className = 'fc-toast'; document.body.appendChild(t) }
      t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200)
    }
    const applyExternal = () => {
      const doc = window.SANDBOX && window.SANDBOX['food-plan.json']
      if (!doc || typeof doc.data !== 'string' || doc.data === lastSynced) return
      let next; try { next = JSON.parse(doc.data) } catch (_) { return }
      if (!next || !Array.isArray(next.meals) || !Array.isArray(next.pantry)) return
      if (next.day != null) FOOD.day = next.day
      if (next.goal != null) FOOD.goal = next.goal
      FOOD.meals = next.meals; FOOD.pantry = next.pantry
      lastSynced = doc.data
      render()                                  // re-render the open tab off the new state (re-syncs — harmless)
      foodToast('🔮 wellness updated your log')   // glass-box: you watch the AI's edit land, no refresh
    }
    clearInterval(window._foodWatch)
    window._foodWatch = setInterval(() => { if (!document.body.contains(el)) { clearInterval(window._foodWatch); return } applyExternal() }, 1200)

    // ── food profile: ⚙️ gear panel (same pattern as sleep profile) ──
    const FP_KEY = 'toto_food_profile'
    const foodPanel = document.createElement('div'); foodPanel.className = 'sleep-setup'; foodPanel.hidden = true
    foodPanel.innerHTML = `<div class="sleep-setup-head">⚙️ food settings</div>` + FOOD_PROFILE_HTML + `<div class="ls-close-row"><button class="ls-close food-setup-x">✕ close settings</button></div>`
    el.querySelector('.card-body').appendChild(foodPanel)   // into the BODY → head + ⚙️ gear stay visible (gear toggles)
    // GLOBAL settings rule: settings OR content. opening hides the card's data; ✕ at the bottom (or the gear) brings it back.
    const fpSetOpen = on => { const cb = el.querySelector('.card-body'); [...cb.children].forEach(n => { if (n !== foodPanel) { n.hidden = on; n.style.display = on ? 'none' : '' } }); foodPanel.hidden = !on; if (on) el.classList.remove('collapsed'); cb.style.height = on ? 'auto' : '560px'; cb.style.overflow = on ? 'visible' : ''; if (on) fpLoad() }
    const fpFields = () => foodPanel.querySelectorAll('[data-k]')
    const fpLoad = () => {
      try {
        const p = JSON.parse(localStorage.getItem(FP_KEY) || '{}')
        fpFields().forEach(f => { if (p[f.dataset.k] != null) f.value = p[f.dataset.k] })
      } catch (_) {}
    }
    const fpSave = () => {
      const p = {}; fpFields().forEach(f => { if (f.value && f.value.trim()) p[f.dataset.k] = f.value.trim() })
      localStorage.setItem(FP_KEY, JSON.stringify(p))
      const m = foodPanel.querySelector('.sp-msg'); if (m) { m.textContent = '✓ saved'; setTimeout(() => { m.textContent = '' }, 1800) }
    }
    foodPanel.addEventListener('click', e => {
      e.stopPropagation()
      if (e.target.closest('.food-setup-x')) { fpSetOpen(false); return }
      if (e.target.closest('.sp-save')) { e.stopPropagation(); fpSave() }
    })
    foodGear.addEventListener('click', e => { e.stopPropagation(); fpSetOpen(foodPanel.hidden) })

    return el
  }

  // ── 🧘 WELLNESS — the SUPER CARD: food · sleep · exercise nested as collapsible STATIONS inside one
  //    jungle-spa room. one bar rules all three (the nav). each station keeps its own bar png + osc /
  //    journal / slider / print. all three start COLLAPSED → tap a bar to expand-and-scroll. ──
  // id is 'spa' (NOT 'wellness') — 'wellness' is an agent id, and the nav toggles agents before cards.
  // ── 🖨 THE MASTER WELLNESS REPORT — sleep · food · exercise for a chosen range (day · week · weeks · all) ──
  function isoAddDays(iso, n) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
  function masterReport(range) {
    const SPAN = { day: 1, week: 7, weeks: 28, all: 99999 }, nDays = SPAN[range] || 7
    const sleep = ((((window.DASH_DATA || {}).sleep || {}).real || {}).nights) || []
    const food  = (((window.DASH_DATA || {}).food) || {}).meals || []
    const ex    = window.DASH_EX_DAYS || []
    const allIso = [...sleep.map(n => n.iso), ...food.map(m => m.d), ...ex.map(e => e.date)].filter(Boolean).sort()
    if (!allIso.length) { wellnessPrint('<!doctype html><body style="font:14px sans-serif;padding:40px">no wellness data yet.</body>'); return }
    const latest = allIso[allIso.length - 1], cut = isoAddDays(latest, -(nDays - 1))
    const inR = iso => range === 'all' ? true : (iso >= cut && iso <= latest)
    const rLabel = { day: 'a day', week: '1 week', weeks: '4 weeks', all: 'all data' }[range] || range
    const span = range === 'all' ? `${allIso[0]} → ${latest}` : `${cut} → ${latest}`
    const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0

    const sN = sleep.filter(n => inR(n.iso) && +n.eff > 0)
    const sleepRows = sN.map(n => `<tr><td class="d">${esc(n.d)}</td><td class="n">${n.eff}%</td><td class="n">${n.deep}m</td><td class="n">${n.rem}m</td></tr>`).join('')

    const fM = food.filter(m => inR(m.d)), fDays = [...new Set(fM.map(m => m.d))]
    const kcalByDay = fDays.map(d => fM.filter(m => m.d === d).reduce((a, m) => a + (+m.kcal || 0), 0))
    const protByDay = fDays.map(d => fM.filter(m => m.d === d).reduce((a, m) => a + (+m.p || 0), 0))

    const eD = ex.filter(e => inR(e.date))
    const metMinOf = e => (e.sessions || []).reduce((a, s) => a + (+s.met || 0) * (+s.duration_min || 0), 0)
    const totMet = Math.round(eD.reduce((a, e) => a + metMinOf(e), 0))
    const totActive = eD.reduce((a, e) => a + (+e.active_min || 0), 0)
    const sessCount = eD.reduce((a, e) => a + (e.sessions || []).length, 0)
    const byType = {}; eD.forEach(e => (e.sessions || []).forEach(s => { byType[s.type] = (byType[s.type] || 0) + (+s.duration_min || 0) }))
    const typeRows = Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([t, m]) => `<tr><td class="d">${esc(t)}</td><td class="n">${m} min</td></tr>`).join('')

    const html = `<!doctype html><html><head><meta charset="utf-8"><title>wellness report</title><style>${REPORT_CSS}</style></head><body>
      <h1>🧘 Wellness Report</h1>
      <p class="subtitle">${rLabel} · ${span}</p>
      <h2>🛏 Sleep</h2>
      <table class="scope"><tr><th>metric</th><th class="t">${sN.length} night${sN.length === 1 ? '' : 's'}</th></tr>
        <tr><td>avg efficiency</td><td class="t">${avg(sN.map(n => +n.eff))}%</td></tr>
        <tr><td>avg deep</td><td class="t">${avg(sN.map(n => +n.deep).filter(v => v > 0))}m</td></tr>
        <tr><td>avg REM</td><td class="t">${avg(sN.map(n => +n.rem).filter(v => v > 0))}m</td></tr></table>
      ${sleepRows ? `<table class="days"><tr><th>night</th><th>eff</th><th>deep</th><th>rem</th></tr>${sleepRows}</table>` : ''}
      <h2>🥗 Food</h2>
      <table class="scope"><tr><th>metric</th><th class="t">${fDays.length} day${fDays.length === 1 ? '' : 's'} logged</th></tr>
        <tr><td>avg intake</td><td class="t">${avg(kcalByDay)} kcal/day</td></tr>
        <tr><td>avg protein</td><td class="t">${avg(protByDay)} g/day</td></tr>
        <tr><td>meals logged</td><td class="t">${fM.length}</td></tr></table>
      <h2>🏃 Exercise</h2>
      <table class="scope"><tr><th>metric</th><th class="t">${sessCount} session${sessCount === 1 ? '' : 's'}</th></tr>
        <tr><td>active minutes</td><td class="t">${totActive} min</td></tr>
        <tr><td>MET-minutes</td><td class="t">${totMet} (goal 600/wk)</td></tr></table>
      ${typeRows ? `<table class="days"><tr><th>activity</th><th>minutes</th></tr>${typeRows}</table>` : ''}
      <p class="warn">these are wellness notes — observations, not diagnosis.</p>
      <p class="foot">🧘 master wellness report · ${rLabel} · printed ${new Date().toLocaleDateString()}</p>
    </body></html>`
    wellnessPrint(html)
  }

  window.CARD_BUILDERS.spa = function buildWellness() {
    // 🖨 master report lives in the top bar (a range chooser pops below it)
    const printBtn = document.createElement('button')
    printBtn.className = 'dash-gear'; printBtn.type = 'button'; printBtn.textContent = '🖨'
    printBtn.title = 'print the master wellness report — choose a range'
    const superEl = window.makeCard({
      id: 'spa', icon: '🧘', title: 'WELLNESS', skin: 'p-dash p-wellness', topbar: printBtn,
      body: '<div class="wellness-stations"></div>', bottom: 'cards/dashboards/wellness-mp-bottom.png',
    })
    const cb = superEl.querySelector('.card-body'); cb.style.height = 'auto'; cb.style.overflow = 'visible'
    const stations = superEl.querySelector('.wellness-stations')
    const make = (id, cls) => { try { const el = window.CARD_BUILDERS[id](); el.classList.add('wellness-station', cls, 'collapsed'); stations.appendChild(el) } catch (_) {} }
    make('exercise', 'ws-exercise'); make('food', 'ws-food'); make('sleep', 'ws-sleep')
    // tap a station's bar (its top — but NOT an interactive control) → collapse / expand it
    stations.addEventListener('click', e => {
      if (e.target.closest('.card-stop, .card-grip, button, input, select, textarea, a, label, .dash-gear, .dash-sub-head, .dash-sub-slider, .dash-note, .jrnl-note')) return
      const h = e.target.closest('.wellness-station > .card-head'); if (!h) return
      e.stopPropagation(); h.parentElement.classList.toggle('collapsed')
    })
    // the range chooser — pops under the 🖨 print button; pick a range → build + print the master report
    const menu = document.createElement('div'); menu.className = 'wm-range'; menu.hidden = true
    menu.innerHTML = `<div class="wm-range-h">master report</div>
      <button class="wm-r" data-range="day">a day</button>
      <button class="wm-r" data-range="week">1 week</button>
      <button class="wm-r" data-range="weeks">4 weeks</button>
      <button class="wm-r" data-range="all">all data</button>`
    superEl.appendChild(menu)
    printBtn.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden })
    menu.addEventListener('click', e => { const b = e.target.closest('[data-range]'); if (!b) return; menu.hidden = true; masterReport(b.dataset.range) })
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== printBtn) menu.hidden = true })

    // ⚙️ gear → the data-dance (settings OR content): the full-kafka of prying your health data out of
    // your own devices → galaxy zip · google fit · apple (soon). hides the stations while it's open.
    if (window.wireCardSettings && window.DATA_DANCE) {
      window.wireCardSettings(superEl, panel => window.DATA_DANCE.render(panel, 'health'),
        { content: superEl.querySelector('.card-body'), title: 'connect your devices' })
    }
    return superEl
  }

})()
