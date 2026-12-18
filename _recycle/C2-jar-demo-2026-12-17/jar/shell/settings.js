// settings.js — THE SETTINGS BEAN. one vanilla factory; every surface wears it the same way.
//
// FOR HUMANS:
//   a ⚙️ gear that opens a settings panel, worn by any bot or card. it obeys ONE global rule
//   (the learn card set it): settings OR content, never both — and you close it two ways, by
//   toggling the gear or by the ✕ at the bottom. the bean is just the CHROME (gear + panel +
//   that nav). the caller hands it the FILLING via render(panel). one factory, every surface —
//   so the gear looks + navigates identically everywhere (IC: reuse over copy-paste).
//   the default bot filling is its CHART: persona · backstory · pronouns · model · skin — the
//   same toto_bot_<id>_* record the 💉 injection + ⚙️ settings cards keep. change one, change both.
//
// FOR AI:
//   1. window.makeSettings(host, opts) → { gear, panel, show }. mounts the gear + a hidden panel.
//   2. on open: hide opts.content, render the body, append a ✕ row if the body lacks one.
//   3. window.wireBotSettings(bar, id) → the default persona/model filling for a bot.
//   4. never invent a new data model — reuse toto_bot_<id>_* and window.REG / window.AGENT_DATA.

;(function () {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const get = k => localStorage.getItem(k) || ''
  const set = (k, v) => localStorage.setItem(k, v)

  // ── the bean — gear + panel + the GLOBAL nav rule. host = an .agent-bar OR a .card. ──
  // headSel  where the gear mounts          (default '.ab-head', falls back to '.card-head')
  // before   insert the gear before this selector in the head   (e.g. '.ab-add')
  // content  the node hidden while settings show  (default '.convo' || '.card-body')
  // title    gear tooltip
  // render   fills the panel on each open; the bean appends a ✕ row if render didn't add one
  window.makeSettings = function (host, opts) {
    opts = opts || {}
    // auto-detect the surface: an agent BAR (.ab-head + .convo) or a CARD (.card-head + .card-body).
    // the GLOBAL rule is the same either way — opening settings hides the surface's CONTENT.
    const isCard = host.classList.contains('card') || !host.querySelector('.ab-head')
    const head = host.querySelector(opts.headSel || (isCard ? '.card-head' : '.ab-head'))
    if (!head || head.querySelector('.ab-gear')) return null   // no head, or already worn — don't double up
    const content = opts.content || host.querySelector(isCard ? '.card-body' : '.convo')

    const gear = document.createElement('button')
    gear.className = 'ab-gear' + (isCard ? ' card-gear' : ''); gear.type = 'button'; gear.textContent = '⚙️'
    gear.title = opts.title || 'settings'
    gear.addEventListener('mousedown', e => e.stopPropagation())   // a bar head must not collapse on gear-press
    // bars slot the gear before the ＋; cards append it to the head (right side).
    const before = opts.before ? head.querySelector(opts.before) : (isCard ? null : head.querySelector('.ab-add'))
    head.insertBefore(gear, before || null)

    const panel = document.createElement('div')
    panel.className = 'tutor-settings'; panel.hidden = true   // reuse the styled panel chrome
    const parent = content ? content.parentNode : host
    parent.insertBefore(panel, content || null)

    // settings OR content; close two ways — the gear, or the ✕ at the bottom.
    // NOTE: use inline display, not [hidden] — .convo / .card-body carry `display:flex`, and a class
    // selector outranks the UA [hidden] rule, so the attribute alone would leave the content visible.
    const show = on => {
      panel.hidden = !on
      if (content) { content.hidden = on; content.style.display = on ? 'none' : '' }
      if (!on) return
      panel.innerHTML = ''
      if (opts.render) opts.render(panel)
      if (!panel.querySelector('.ls-close')) {
        const row = document.createElement('div'); row.className = 'ls-close-row'
        row.innerHTML = '<button class="ls-close">✕ close settings</button>'
        panel.appendChild(row)
      }
    }
    gear.addEventListener('click', e => { e.stopPropagation(); show(panel.hidden) })
    panel.addEventListener('click', e => { if (e.target.closest('.ls-close')) show(false) })
    return { gear, panel, show }
  }

  // ── the DEFAULT bot filling — the bot's CHART, keyed toto_bot_<id>_* (shared with injection). ──
  function field(k, label, ph, rows, fallback) {
    const v = get(k) || fallback || ''
    const input = rows > 1
      ? `<textarea class="ls-ta" rows="${rows}" data-k="${k}" spellcheck="false" placeholder="${esc(ph)}">${esc(v)}</textarea>`
      : `<input class="ls-in" type="text" data-k="${k}" value="${esc(v)}" placeholder="${esc(ph)}">`
    return `<div class="ls-row"><label class="ls-label">${label}</label>${input}</div>`
  }
  function modelField(a) {
    const avail = (window.REG && window.REG.availableModels && window.REG.availableModels()) || []
    if (!avail.length) return `<div class="ls-row"><label class="ls-label">model</label><div class="ls-skillnote">add + save a key in the ⚙️ settings card to unlock a model.</div></div>`
    const cur = get('toto_bot_' + a + '_model')
    const groups = avail.map(p => `<optgroup label="${esc(p.name)}">${p.models.map(m => `<option value="${esc(m)}"${m === cur ? ' selected' : ''}>${esc(m)}</option>`).join('')}</optgroup>`).join('')
    return `<div class="ls-row"><label class="ls-label">model</label><select class="ls-sel" data-k="toto_bot_${a}_model" data-model>${groups}</select></div>`
  }
  function skinField(a) {
    const skins = (window.REG && window.REG.skins) || []
    const cur = get('toto_bot_' + a + '_skin')
    const opts = ['<option value="">— default hat —</option>']
      .concat(skins.map(s => `<option value="${esc(s)}"${s === cur ? ' selected' : ''}>${esc(s)}</option>`)).join('')
    return `<div class="ls-row"><label class="ls-label">skin (the hat)</label><select class="ls-sel" data-k="toto_bot_${a}_skin" data-skin>${opts}</select></div>`
  }

  // ── the small wiring factories — reusable so EVERY bot panel saves identically. ──
  // wire only the model picker in a scope. toto ⇄ pa share a model (same bot, different hat).
  function wireModel(scope, a) {
    scope.querySelectorAll('select[data-model]').forEach(el => el.addEventListener('change', () => {
      set(el.dataset.k, el.value)
      if (a === 'toto' || a === 'pa') { set('toto_bot_toto_model', el.value); set('toto_bot_pa_model', el.value) }
    }))
  }
  // wire only the skin picker. changing the hat re-skins the live bar.
  function wireSkin(scope, a) {
    scope.querySelectorAll('select[data-skin]').forEach(el => el.addEventListener('change', () => {
      set(el.dataset.k, el.value)
      if (window.rebuildAgentIfLive) window.rebuildAgentIfLive(a)
    }))
  }

  function renderBot(panel, a) {
    const d = (window.AGENT_DATA && window.AGENT_DATA[a]) || {}
    panel.innerHTML =
      `<div class="ls-skillnote">${esc(a)}'s chart — the same one the 💉 injection card keeps. persona is the strongest field; change it here or there, it's one record.</div>` +
      field('toto_bot_' + a + '_name', 'name', 'optional', 1) +
      field('toto_bot_' + a + '_pronouns', 'pronouns', 'they/them', 1) +
      field('toto_bot_' + a + '_persona', 'persona', 'core personality + how it speaks. the most powerful field.', 4, d.persona) +
      field('toto_bot_' + a + '_backstory', 'backstory', 'implanted memories — a history that shapes the voice.', 3, d.backstory) +
      modelField(a) + skinField(a)

    // text fields live-save on input; the selects wire through the shared factories.
    panel.querySelectorAll('input[data-k], textarea[data-k]').forEach(el =>
      el.addEventListener('input', () => set(el.dataset.k, el.value)))
    wireModel(panel, a); wireSkin(panel, a)
  }

  // every bot WITHOUT a special panel (tutor=learn, writer=voices keep theirs) wears this.
  window.wireBotSettings = function (bar, agentId) {
    return window.makeSettings(bar, {
      headSel: '.ab-head', before: '.ab-add',
      content: bar.querySelector('.convo'),
      title: 'persona · backstory · model',
      render: panel => renderBot(panel, agentId),
    })
  }

  // any CARD wears the bean the same way a bot does — the rule (settings OR content) is automatic:
  // the card's .card-body is hidden while the panel is open. pass a render(panel) for the filling.
  window.wireCardSettings = function (card, render, opts) {
    return window.makeSettings(card, Object.assign({ title: 'settings', render: render }, opts || {}))
  }

  // ── the factories the SPECIAL panels (tutor=learn, writer=voices) drop in for their model picker. ──
  // field() builds a plain localStorage-bound row — reusable by any card's settings render, too.
  window.SETTINGS = { modelField, skinField, wireModel, wireSkin, field, esc, get, set }
})()
