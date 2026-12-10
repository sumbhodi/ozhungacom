// settings.js — the gear (⚙️). three things:
//   1. the key-gate — enter an API key to enter oz (Anthropic recommended; free tickets).
//   2. YOU — pronouns · who i am · what i'm doing · anything else.
//   3. THE BOT — a sub-bar of agents; each gets a name · pronouns · backstory · persona ·
//      model (picked from your SAVED keys) · injection (a dropdown). ＋ make one → woodshop.
// every box is a section of your CUSTOM INJECTION — change here or in the injection builder,
// change both (same localStorage keys). all browser-only — the key calls the provider directly,
// never a server of ours. save commits all.
// build phase: stored here; the live call · model lists · injection builder are next wires.

window.CARD_BUILDERS = window.CARD_BUILDERS || {}

function sgGet(k) { return localStorage.getItem(k) || '' }
function sgSet(k, v) { localStorage.setItem(k, v) }
function sgEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
function sgHasKey() { return PROVIDERS.some(p => sgGet('toto_' + p.id + '_key')) }
function commitFields(scope) { scope.querySelectorAll('[data-k]').forEach(el => sgSet(el.dataset.k, el.value)) }

// the MASTER LISTS live in shell/registry.js (window.REG) — ONE source the gear, the injection
// config + the topbar all read + push to. thin aliases here keep the rest of settings unchanged.
const PROVIDERS = window.REG.providers          // buy one (Anthropic recommended) or a free ticket (Groq · Gemini)
const MODELS = window.REG.modelsByProvider      // a curated model per provider (live fetch is a later wire)
const BOTS = window.REG.agents                  // built-ins + customs (REG already merged toto_custom_agents)
const INJECTIONS = ['custom', 'the tutor', 'the nurse', 'bub (lumberjack)', 'coder', 'writer']

// web-search keys — the SAME BYOK toll as the model keys, optional. duckduckgo + wikipedia are KEYLESS (so
// search never hard-fails with nothing here); tavily (general web) + jina (clean page-text) want a free key.
// bound to toto_<id>_key — read by shell/search.js, saved by the same save button (commitFields). more boxes,
// more tolls: every key the user pastes is money to that company, paid direct — never through us. (gowf · fupm.)
const SEARCH = [
  { id: 'tavily', name: 'Tavily', url: 'https://app.tavily.com/home', ph: 'tvly-… · general live web', tag: 'web' },
  { id: 'jina',   name: 'Jina',   url: 'https://jina.ai/reader',      ph: 'jina_… · clean page text',   tag: 'reader' },
]

function sgRow(p) {
  const tag = p.tag ? `<span class="sg-tag sg-tag-${p.tag}">${p.tag}</span>` : ''
  return `<div class="sg-row">
    <div class="sg-row-top"><span class="sg-name">${p.name}</span>${tag}<a class="sg-get" href="${p.url}" target="_blank" rel="noopener">get a key ↗</a></div>
    <input type="password" class="sg-key" data-k="toto_${p.id}_key" placeholder="${p.ph}" value="${sgEsc(sgGet('toto_' + p.id + '_key'))}" autocomplete="off">
  </div>`
}

// a labelled field bound to a localStorage key (= one custom-injection section)
function sgField(k, label, ph, rows) {
  const ctrl = rows
    ? `<textarea data-k="${k}" rows="${rows}" placeholder="${ph}">${sgEsc(sgGet(k))}</textarea>`
    : `<input type="text" data-k="${k}" placeholder="${ph}" value="${sgEsc(sgGet(k))}">`
  return `<div class="sg-field"><label>${label}</label>${ctrl}</div>`
}

function sgSelect(k, label, options) {
  const cur = sgGet(k)
  const opts = options.map(o => `<option value="${o}"${o === cur ? ' selected' : ''}>${o}</option>`).join('')
  return `<div class="sg-field"><label>${label}</label><select class="sg-select" data-k="${k}">${opts}</select></div>`
}

// model picker — only the providers you've SAVED a key for (save first, then reopen)
function sgModelField(botId) {
  const saved = PROVIDERS.filter(p => sgGet('toto_' + p.id + '_key'))
  if (!saved.length) return `<div class="sg-field"><label>model</label><div class="sg-dim">add + save a key above to unlock a model.</div></div>`
  const cur = sgGet('toto_bot_' + botId + '_model')
  const groups = saved.map(p =>
    `<optgroup label="${p.name}">${(MODELS[p.id] || []).map(m => `<option value="${m}"${m === cur ? ' selected' : ''}>${m}</option>`).join('')}</optgroup>`).join('')
  return `<div class="sg-field"><label>model</label><select class="sg-select" data-k="toto_bot_${botId}_model">${groups}</select></div>`
}

// the fields for one bot
function sgRenderBot(card, botId) {
  const k = s => 'toto_bot_' + botId + '_' + s
  card.querySelector('.sg-botfields').innerHTML =
    sgField(k('name'), 'name', 'optional') +
    sgField(k('pronouns'), 'pronouns', 'they/them') +
    sgField(k('backstory'), 'backstory', 'a history or context that shapes how it speaks.', 2) +
    sgField(k('persona'), 'persona', 'core personality + instructions. the most powerful field.', 4) +
    sgModelField(botId) +
    sgSelect(k('injection'), 'injection prompt', INJECTIONS)
}

function sgSubbar(sel) {
  const pills = BOTS.map(b => `<button class="sg-pill${b.id === sel ? ' on' : ''}" data-bot="${b.id}">${b.label}</button>`).join('')
  return `<div class="sg-subbar">${pills}</div>`
}

// the HIL location field — renders the current pick (or "auto")
function sgLocationField() {
  let label = 'auto-detected from your connection'
  try { const m = JSON.parse(sgGet('oz_geo_manual') || 'null'); if (m && m.name) label = '📍 ' + m.name } catch (_) {}
  return `<div class="sg-field sg-loc">
    <label>location <span class="sg-dim">— weather · air · sun · moon</span></label>
    <div class="sg-loc-row">
      <input type="text" class="sg-loc-search" placeholder="search a city…" autocomplete="off">
      <button type="button" class="sg-loc-here" title="use my location (auto-detect)">📍</button>
    </div>
    <div class="sg-loc-results"></div>
    <div class="sg-loc-current">${label}</div>
  </div>`
}

function buildSettings() {
  const card = document.createElement('section')
  card.className = 'card card-settings'
  card.dataset.card = 'gear'
  const tipOpen = sgGet('toto2_byok_tip') !== 'off'
  card.innerHTML = `
    <div class="card-head"><span class="card-icon">⚙️</span><span class="card-title">settings</span></div>
    <div class="sg-body">

      <div class="sg-tabs">
        <button class="sg-tab on" data-tab="api">API</button>
        <button class="sg-tab" data-tab="hil">HIL</button>
        <button class="sg-tab" data-tab="bot">BOT</button>
      </div>

      <div class="sg-panel" data-panel="api">
        <div class="sg-gate">
          <div class="sg-gate-key">🔑</div>
          <div class="sg-gate-copy"><b>enter a key to enter oz</b><br><span class="sg-dim">pick a provider, paste a key — it lives in your browser and calls the provider directly, never a server of ours.</span></div>
        </div>
        <div class="sg-providers">${PROVIDERS.map(sgRow).join('')}</div>
        <button class="sg-info" title="about keys — click to hide / show">ⓘ</button>
        <div class="sg-tip${tipOpen ? ' open' : ''}">
          🎟️ <b>free ticket to oz</b> — most providers hand you a key free, no card:
          <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq</a> ·
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>.
          paste it above and you're in.<br>
          want the strongest models? <b>i recommend <a href="https://www.anthropic.com/api" target="_blank" rel="noopener">Anthropic</a></b> — it's who toto's built on.
        </div>
        <div class="sg-searchkeys">
          <div class="sg-sec-hint">🔍 web search keys — optional. <b>DuckDuckGo + Wikipedia are keyless</b> and always on; add a key to unlock the others. same toll: the key calls them direct, never us.</div>
          ${SEARCH.map(sgRow).join('')}
        </div>
      </div>

      <div class="sg-panel" data-panel="hil" hidden>
        <p class="sg-sec-hint">🧠 the human in the loop — who every bot is talking to, and where. all optional. feeds your custom injection.</p>
        ${sgField('toto_userName', 'name', 'optional')}
        ${sgField('toto_userPronouns', 'pronouns', 'they/them')}
        ${sgLocationField()}
        ${sgField('toto_userWho', 'who i am', 'background, identity, history…', 2)}
        ${sgField('toto_userLife', 'life context', 'situation, health, constraints…', 2)}
        ${sgField('toto_userDoing', "what i'm doing", 'the current mission, in a line or two.', 2)}
        ${sgField('toto_userElse', 'anything else', 'how to treat you, preferences, pet peeves — whatever helps.', 2)}
      </div>

      <div class="sg-panel" data-panel="bot" hidden>
        <p class="sg-sec-hint">🤖 each agent: its own name, voice, persona, and model.</p>
        ${sgSubbar('toto')}
        <div class="sg-botfields"></div>
      </div>

    </div>
    <div class="sg-foot"><button class="sg-save">save</button></div>`
  wireSettings(card)
  return card
}

function wireSettings(card) {
  // tabs — API · HIL · BOT
  card.querySelectorAll('.sg-tab').forEach(t => t.addEventListener('click', () => {
    card.querySelectorAll('.sg-tab').forEach(x => x.classList.toggle('on', x === t))
    card.querySelectorAll('.sg-panel').forEach(p => { p.hidden = p.dataset.panel !== t.dataset.tab })
  }))
  wireLocation(card)

  // the ⓘ — click to hide / show the tip; remembered. (the light-bar / clock pattern.)
  const info = card.querySelector('.sg-info')
  const tip = card.querySelector('.sg-tip')
  info.addEventListener('click', () => sgSet('toto2_byok_tip', tip.classList.toggle('open') ? 'on' : 'off'))

  // the bot sub-bar — switch agents (commit the one you're leaving first)
  sgRenderBot(card, 'toto')
  card.querySelectorAll('.sg-pill[data-bot]').forEach(p => p.addEventListener('click', () => {
    commitFields(card.querySelector('.sg-botfields'))
    card.querySelectorAll('.sg-pill[data-bot]').forEach(x => x.classList.toggle('on', x === p))
    sgRenderBot(card, p.dataset.bot)
  }))

  // save — commit every bound field (keys + you + the current bot), flash, then close.
  const save = card.querySelector('.sg-save')
  save.addEventListener('click', () => {
    commitFields(card)
    if (!sgHasKey()) {   // the gate is nailed to the floor — no key, no exit
      save.textContent = 'add a key to enter oz ↑'; save.classList.add('sg-saved')
      setTimeout(() => { save.textContent = 'save'; save.classList.remove('sg-saved') }, 1800)
      return
    }
    save.textContent = 'saved ✓'; save.classList.add('sg-saved')
    setTimeout(() => {
      const gearBtn = document.querySelector('.tb-btn[data-card="gear"]')   // keep the topbar in sync
      if (gearBtn) gearBtn.classList.remove('active')
      if (window.toggleCard) window.toggleCard('gear', false)
    }, 450)
  })
}

// the HIL location field — auto-detect (📍) or a city search (open-meteo geocoding, free/no key).
// writes oz_geo_manual (sticky) so the almanac uses it; clears the auto-cache so it takes immediately.
function wireLocation(card) {
  const search = card.querySelector('.sg-loc-search')
  if (!search) return
  const results = card.querySelector('.sg-loc-results')
  const current = card.querySelector('.sg-loc-current')
  const refresh = () => { if (window.OZ_CLOCK) window.OZ_CLOCK.refresh() }

  function setLoc(lat, lon, name) {
    sgSet('oz_geo_manual', JSON.stringify({ lat, lon, name }))
    localStorage.removeItem('oz_geo')
    current.textContent = '📍 ' + name
    results.innerHTML = ''; search.value = ''
    refresh()
  }

  // 📍 use my location — drop the manual pick, fall back to auto-detect
  card.querySelector('.sg-loc-here').addEventListener('click', () => {
    localStorage.removeItem('oz_geo_manual'); localStorage.removeItem('oz_geo')
    current.textContent = 'auto-detected from your connection'
    refresh()
  })

  // city search — debounced geocoding (open-meteo, free/no key)
  let t = null
  search.addEventListener('input', () => {
    clearTimeout(t)
    const q = search.value.trim()
    if (q.length < 2) { results.innerHTML = ''; return }
    t = setTimeout(async () => {
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`)
        const hits = (await r.json()).results || []
        results.innerHTML = hits.map((p, i) =>
          `<button type="button" class="sg-loc-hit" data-i="${i}">${sgEsc(p.name)}${p.admin1 ? ', ' + sgEsc(p.admin1) : ''} <span class="sg-dim">${sgEsc(p.country_code || '')}</span></button>`).join('')
        results.querySelectorAll('.sg-loc-hit').forEach((b, i) => b.addEventListener('click', () => {
          const p = hits[i]; setLoc(p.latitude, p.longitude, p.name + (p.admin1 ? ', ' + p.admin1 : ''))
        }))
      } catch (_) { results.innerHTML = '<div class="sg-dim">search unavailable</div>' }
    }, 300)
  })
}

window.CARD_BUILDERS.gear = buildSettings

// nail the BYOK gate to the floor — no key yet → settings opens on load + won't dismiss
;(function bootGate() {
  if (sgHasKey()) return
  if (window.toggleCard) window.toggleCard('gear', true)
  const b = document.querySelector('.tb-btn[data-card="gear"]')
  if (b) b.classList.add('active')
})()
