// monaco.js — the 🏁 MONACO card. a code editor (Monaco, from CDN) on a Monaco-GP table.
// PORTED from oz4.2's monaco-card.js (Local/monaco/), IC-cleaned for toto2:
//   · server sandbox (localhost:3038/api) → window.SANDBOX (the in-browser cache, no server)
//   · the NASCAR version.png car → GP.png (the Grand Prix / Indy car); monaco-topbar.png = the bar
//   · auto-insert into #right → a CARD_BUILDERS card that RETURNS its element
//   · inline onclick → one IIFE + event delegation (no global-scope leak, no collision)
// flow: open a file (native picker → it lands in the sandbox), or pick a cached file from
// the sandbox, edit it, then 🏁 save-as with the native saver. between card toggles the
// editor resets but the sandbox holds the files — the file is the memory.

;(function () {

  const MONACO_CDN  = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs'
  const HISTORY_MAX = 20

  // ext → Monaco language id
  const LANG = { js:'javascript', ts:'typescript', jsx:'javascript', tsx:'typescript',
    py:'python', css:'css', html:'html', htm:'html', json:'json', md:'markdown',
    sh:'shell', yml:'yaml', yaml:'yaml', sql:'sql', txt:'plaintext' }
  const extOf  = n => (n.split('.').pop() || 'txt').toLowerCase()
  const langOf = e => LANG[e] || 'plaintext'
  const abbrev = n => (n.length > 14 ? n.slice(0, 12) + '…' : n)

  // ── editor + tab state — one monaco card at a time; reset on each build ──
  let editor = null, tabs = [], activeId = null, seq = 0, card = null

  const tabById = id => tabs.find(t => t.id === id)
  const active  = () => tabById(activeId)

  // ── tabs ────────────────────────────────────────────────────────────────
  function newTab(filename, content, mode) {
    saveEditorToTab()
    const id = 'mt-' + (++seq)
    const fromDisk = (mode || 'original') === 'original'        // opened from a device file → already on disk
    tabs.push({ id, filename, content, ext: extOf(filename), mode: mode || 'original',
                dirty: false, history: [], hi: -1,
                disk: fromDisk ? content : null, cache: content })   // jewel snapshots: 🟢 disk · 🟡 sandbox
    activeId = id
    loadTab(active())
    render()
  }
  function switchTab(id) {
    if (id === activeId) return
    saveEditorToTab(); activeId = id; loadTab(active()); render()
  }
  function saveEditorToTab() { const t = active(); if (t && editor) t.content = editor.getValue() }
  // a PROGRAMMATIC setValue (load · rollback · external) must not look like the user typing — suppress the
  // dirty + autosave side effects while WE drive the editor. only real keystrokes mark a tab dirty.
  let _suppress = false
  function setVal(v) { _suppress = true; try { if (editor) editor.setValue(v) } finally { _suppress = false } }
  function loadTab(t) {
    if (!t || !editor) return
    monaco.editor.setModelLanguage(editor.getModel(), langOf(t.ext))
    setVal(t.content)
  }

  // ── history — rollback / forward (a snapshot is taken on each save) ───────
  function pushHistory(t, content) {
    t.history.splice(t.hi + 1)
    t.history.push(content)
    if (t.history.length > HISTORY_MAX) t.history.shift()
    t.hi = t.history.length - 1
    t.dirty = false
    render()
  }
  function step(dir) {
    const t = active(); if (!t || !editor) return
    const next = t.hi + dir
    if (next < 0 || next >= t.history.length) return
    t.hi = next; t.content = t.history[next]; setVal(t.content); t.dirty = false; render()
  }

  // ── render the jewel + the tab grid (no inline onclick — delegated below) ─
  function render() {
    const bar = card.querySelector('.mc-tab-bar'); if (!bar) return
    bar.innerHTML = tabs.map(tb => {
      const dot = tb.dirty ? '<span class="mc-tab-dot">●</span>' : ''
      if (tb.id !== activeId)
        return `<div class="mc-tab mode-${tb.mode}" data-mc="switch" data-id="${tb.id}"><span class="mc-tab-name">${abbrev(tb.filename)}${dot}</span></div>`
      const total = tb.history.length, idx = tb.hi
      return `<div class="mc-tab active mode-${tb.mode}" data-id="${tb.id}">
        <span class="mc-tab-name">${abbrev(tb.filename)}${dot}</span>
        <button class="mc-tab-nav" data-mc="back" ${idx <= 0 ? 'disabled' : ''}>◀</button>
        <span class="mc-tab-ver"><span class="mc-ver-car">🏎</span>${total ? idx + 1 + '/' + total : '0'}</span>
        <button class="mc-tab-nav" data-mc="fwd" ${idx >= total - 1 ? 'disabled' : ''}>▶</button>
        <button class="mc-tab-flag" data-mc="version" title="🟡 save a version → rollback">🟡</button>
        <button class="mc-tab-flag mc-tab-disk" data-mc="disk" title="🏁 move back to disk">🏁</button>
        <button class="mc-tab-launch" data-mc="launch" title="launch — show this file in the preview card (bundled)">▶</button>
      </div>`
    }).join('')
    updateWrecker()
    mcJewel()
  }

  // ── the jewels — SAME logic as tiptap: 🟢 on disk · 🟡 in the sandbox · 🔴 no copy of this state ──
  function mcJewel() {
    if (!card) return
    const t = active(), cur = (editor && t) ? editor.getValue() : (t && t.content)
    const g = card.querySelector('.cj-g'), a = card.querySelector('.cj-a'), r = card.querySelector('.cj-r')
    ;[g, a, r].forEach(j => j && j.classList.remove('lit', 'blink'))
    if (!t) return
    if (t.disk != null && cur === t.disk) g && g.classList.add('lit')         // 🟢 saved to disk
    else if (t.cache != null && cur === t.cache) a && a.classList.add('lit')  // 🟡 in the sandbox cache
    else r && r.classList.add('lit')                                          // 🔴 no copy of this state
  }

  // ── autosave — after a typing pause, land the current state in the sandbox cache → 🟡 (the safety net) ──
  let mcAuto = null
  function scheduleAutosaveMc() { clearTimeout(mcAuto); mcAuto = setTimeout(autosaveMc, 1500) }
  function autosaveMc() {
    const t = active(); if (!t || !editor) return
    const cur = editor.getValue()
    if (cur === t.disk || cur === t.cache) return            // already safe (🟢/🟡) — nothing to do
    t.content = cur; t.cache = cur
    window.SANDBOX = window.SANDBOX || {}
    const prev = window.SANDBOX[t.filename] || {}
    window.SANDBOX[t.filename] = { kind: prev.kind || 'code', ext: prev.ext || t.ext, mime: prev.mime || '', data: cur }
    mcJewel()                                                // 🔴 → 🟡
  }

  // ── the sandbox (window.SANDBOX) — the no-server file cache ───────────────
  function sandboxFiles() {
    return Object.entries(window.SANDBOX || {})
      .filter(([, v]) => v && typeof v.data === 'string' && v.kind !== 'url' && v.kind !== 'path')   // 'path' = a preview-only file:// pointer, not editable code
      .map(([name]) => name)
  }
  function openFromSandbox(name) {
    const e = (window.SANDBOX || {})[name]; if (e) newTab(name, e.data, 'sandbox')
  }
  // the conductor's executors call this after they read/edit/write a sandbox file — monaco reveals it
  // so the human watches the bot's work land live (the scroll-follow). existing tab → refresh + focus it.
  window.monacoReveal = function (name) {
    const e = (window.SANDBOX || {})[name]; if (!e) return
    const t = tabs.find(x => x.filename === name)
    if (t) { activeId = t.id; t.content = e.data; t.cache = e.data; loadTab(active()); render() }
    else openFromSandbox(name)
  }

  // ── open a file: native picker → cache it in the sandbox → new tab ────────
  function onPick(input) {
    const f = input.files && input.files[0]; if (!f) return
    const r = new FileReader()
    r.onload = () => {
      window.SANDBOX = window.SANDBOX || {}
      window.SANDBOX[f.name] = { kind: 'code', ext: extOf(f.name), mime: f.type, data: r.result }   // load into the cache
      newTab(f.name, r.result, 'original')
    }
    r.readAsText(f); input.value = ''
  }

  // ── the TRASH — clear a TAB off the table. closes the tab ONLY; the file stays in the sandbox. ──
  // (the apps get the wrecking-ball; the demo gets a plain 🗑️ — same rule: it clears tabs, never files.)
  // ghost when there's nothing to clear; click 🗑️ → the active tab closes, its file waits in the sandbox.
  function updateWrecker() {
    const w = card && card.querySelector('.mc-wrecker'); if (!w) return
    w.classList.toggle('ghost', tabs.length === 0)
  }
  function towTab(id) {
    const t = tabById(id); if (!t) return

    tabs = tabs.filter(x => x.id !== id)                        // close the tab — the file is left in the sandbox
    if (activeId === id) {                                      // hand the wheel to another tab
      activeId = tabs.length ? tabs[tabs.length - 1].id : null
      if (active()) loadTab(active())
      else if (editor) setVal('// MONACO — lights out to load a file\n')
    }
    render()
  }

  // ── 🟡 save a version → the active tab's rollback history (no disk write) ──
  function saveVersion() {
    const t = active(); if (!t || !editor) return
    pushHistory(t, editor.getValue())
  }

  // ── 🏁 save to device — the native saver, else a download fallback ────────
  async function saveToDevice() {
    const t = active(); if (!t || !editor) return
    const content = editor.getValue()
    if (window.showSaveFilePicker) {
      try {
        const h = await showSaveFilePicker({ suggestedName: t.filename })
        const w = await h.createWritable(); await w.write(content); await w.close()
        t.disk = content; pushHistory(t, content)            // 🟢 a copy is now on disk
      } catch (_) { /* the user cancelled the save dialog */ }
    } else {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain' }))
      a.download = t.filename; a.click(); URL.revokeObjectURL(a.href)
      t.disk = content; pushHistory(t, content)              // 🟢 downloaded → on disk
    }
  }

  // flush the active editor content to the sandbox cache (used by the tab's launch button) → 🟡, returns the active tab
  function flushActiveToSandbox() {
    const t = active(); if (!t || !editor) return null
    const cur = editor.getValue()
    t.content = cur; t.cache = cur
    window.SANDBOX = window.SANDBOX || {}
    const prev = window.SANDBOX[t.filename] || {}
    window.SANDBOX[t.filename] = { kind: prev.kind || 'code', ext: prev.ext || t.ext, mime: prev.mime || '', data: cur }
    mcJewel()
    return t
  }

  // ── 🎬 show the active file in the PREVIEW card — flush to sandbox, OPEN preview if closed, EXPAND if
  //    minimised, render it (bundled). the in-app preview, rendered as accurately as we can manage. ──
  function showInPreview() {
    const t = flushActiveToSandbox(); if (!t) return
    if (window.toggleCard) window.toggleCard('webview', true, {})         // closed → open
    const pc = document.querySelector('.card.p-webview'); if (pc) pc.classList.remove('collapsed')   // minimised → expand
    if (window.previewSandboxFile) window.previewSandboxFile(t.filename)  // point preview at this file → render
  }

  // ── Monaco loader (CDN) — load once, share across card toggles ────────────
  function loadMonaco() {
    if (window.monaco) return initEditor()
    if (window.__mcLoading) {                       // a prior mount already kicked the loader
      const poll = setInterval(() => { if (window.monaco) { clearInterval(poll); initEditor() } }, 50)
      return
    }
    window.__mcLoading = true
    const s = document.createElement('script')
    s.src = MONACO_CDN + '/loader.js'
    s.onload = () => { require.config({ paths: { vs: MONACO_CDN } }); require(['vs/editor/editor.main'], initEditor) }
    document.head.appendChild(s)
  }
  function initEditor() {
    const host = card && card.querySelector('.monaco-host'); if (!host || editor) return
    editor = monaco.editor.create(host, {
      value: active() ? active().content : '// MONACO — open a file (green flag) or pick one from the sandbox\n',
      language: active() ? langOf(active().ext) : 'javascript',
      theme: 'vs-dark', fontSize: 15, minimap: { enabled: false },
      scrollBeyondLastLine: false, automaticLayout: true, wordWrap: 'on',
    })
    if (active()) loadTab(active())
    editor.getModel().onDidChangeContent(() => { if (_suppress) return; const t = active(); if (t) t.dirty = true; mcJewel(); scheduleAutosaveMc() })
    render()
  }

  // ── a node helper + the STOP handler ──────────────────────────────────────
  const node = h => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild }
  // 🛑 monaco's stop — abort an in-flight run + keep the partial. WIRE-POINT: nothing
  // runs in monaco yet (it's the editor); this is the chrome for when the coder agent runs
  // file-surgery here. (resize is now the card's own bottom bar — Monaco automaticLayout relayouts.)
  function monacoStop() { if (window.setJewel) window.setJewel(card, 'off'); mcJewel() }

  // ── the card builder — toggled from the topbar (🏁) ───────────────────────
  window.CARD_BUILDERS = window.CARD_BUILDERS || {}
  // ── 🏎 the CAR ICON = the TEMPLATE PICKER. click the GP car in the top bar → a dropdown of the monaco
  //    templates (monaco-templates.js). pick one → it opens: a folder template runs in the preview, an
  //    inline one opens in the editor. the human's door to "open a ready-made file" (the bot's is the
  //    open_template tool). the picker shows ALL templates — a human may open even an ai:false one. ──
  function openTemplate(t) {
    if (!t) return
    window.SANDBOX = window.SANDBOX || {}
    const bundle = (window.MONACO_TEMPLATE_FILES || {})[t.key]
    if (bundle) return openTemplateBundle(t, bundle)         // MULTI-FILE folder → the IDE layout (below)
    const ext = (String(t.filename).split('.').pop() || 'html').toLowerCase()
    if (t.data != null) {                                    // inline single-file — editable in the editor
      window.SANDBOX[t.filename] = { kind: t.kind || 'code', ext: t.ext || ext, mime: '', data: t.data }
      openFromSandbox(t.filename)
    } else if (t.path) {                                     // folder not in the bundle → run from disk (preview-only)
      window.SANDBOX[t.filename] = { kind: 'path', ext, mime: 'text/html', data: t.path }
      previewOrOpen(() => !!(window.previewSandboxFile && window.previewSandboxFile(t.filename)))
    }
  }
  // run a preview action; if the preview card isn't built yet (previewSandboxFile returns false) OPEN it, then
  // retry. fixes the old bug: it checked `if (window.previewSandboxFile)` (always defined) and never opened the card.
  function previewOrOpen(fn) {
    if (fn()) return
    if (window.toggleCard) { window.toggleCard('webview', true); setTimeout(fn, 90) }
  }
  // a FOLDER template loaded EDITABLE (the real-IDE layout, at file://): every text file → a Monaco tab,
  // every binary asset → a preview tab, the entry page → the LAST preview tab, running.
  function openTemplateBundle(t, bundle) {
    const codeFiles = [], assetFiles = []
    bundle.files.forEach(f => {
      window.SANDBOX[f.name] = { kind: f.kind, ext: extOf(f.name), mime: f.mime || '', data: f.data }   // code · image (data: URI) · asset
      ;(f.kind === 'code' ? codeFiles : assetFiles).push(f.name)
    })
    // code → editable Monaco tabs; the entry opens LAST so it's the active editor tab (skip any already open)
    const order = codeFiles.filter(n => n !== bundle.entry).concat(codeFiles.includes(bundle.entry) ? [bundle.entry] : [])
    order.forEach(n => { if (!tabs.find(x => x.filename === n)) newTab(n, window.SANDBOX[n].data, 'sandbox') })
    // preview → assets first, then the running entry LAST (the active, final tab) — Sum's mock exactly
    previewOrOpen(() => {
      if (!window.previewSandboxFile) return false
      let any = false
      assetFiles.forEach(n => { any = window.previewSandboxFile(n) || any })
      return (window.previewSandboxFile(bundle.entry) || any)
    })
  }
  function wireTemplatePicker() {
    if (!card) return
    // the start/finish line — dark asphalt, white CAPS, a checkered stripe on top. lives on <body> so the
    // card-head's overflow can't clip it; fixed-positioned right under the car each time it opens.
    if (!document.getElementById('mc-tpl-style')) document.head.appendChild(node(`<style id="mc-tpl-style">
      .card-icon-img.mc-tpl-car { cursor: pointer; transition: filter .12s; }
      .card-icon-img.mc-tpl-car:hover { filter: brightness(1.35); }
      .mc-tpl-menu { position: fixed; z-index: 9999; display: none; flex-direction: column; min-width: 184px;
        background: #0e0e10; border: 1px solid #000; border-radius: 6px; overflow: hidden; box-shadow: 0 14px 34px rgba(0,0,0,.7); }
      .mc-tpl-menu::before { content: ''; display: block; height: 7px;
        background-image: linear-gradient(45deg,#fff 25%,#000 25%,#000 50%,#fff 50%,#fff 75%,#000 75%,#000 100%); background-size: 14px 14px; }
      .mc-tpl-menu.open { display: flex; }
      .mc-tpl-item { text-align: left; background: transparent; border: 0; color: #fff;
        font: 700 14px/1 'Bebas Neue','Oswald',system-ui,sans-serif; letter-spacing: .14em; text-transform: uppercase;
        padding: 12px 18px; cursor: pointer; white-space: nowrap; }
      .mc-tpl-item + .mc-tpl-item { border-top: 1px solid rgba(255,255,255,.08); }
      .mc-tpl-item:hover { background: rgba(255,255,255,.15); }
      .mc-tpl-empty { color: #888; cursor: default; }
    </style>`))
    const head = card.querySelector('.card-head'); if (!head) return
    const carIcon = head.querySelector('.card-icon-img'); if (!carIcon) return
    carIcon.classList.add('mc-tpl-car'); carIcon.title = 'templates — open a ready-made file'
    const tpls = window.MONACO_TEMPLATES || []
    const old = document.getElementById('mc-tpl-menu-el'); if (old) old.remove()   // no stale menus on rebuild
    const menu = node(`<div class="mc-tpl-menu" id="mc-tpl-menu-el">${tpls.length
      ? tpls.map((t, i) => `<button class="mc-tpl-item" data-i="${i}">${t.label || t.key}</button>`).join('')
      : '<div class="mc-tpl-item mc-tpl-empty">no templates</div>'}</div>`)
    document.body.appendChild(menu)
    const place = () => { const r = carIcon.getBoundingClientRect(); menu.style.left = r.left + 'px'; menu.style.top = (r.bottom + 4) + 'px' }
    carIcon.addEventListener('click', e => {
      e.stopPropagation()
      document.querySelectorAll('.mc-tpl-menu.open').forEach(m => m !== menu && m.classList.remove('open'))
      place(); menu.classList.toggle('open')
    })
    menu.addEventListener('click', e => { const it = e.target.closest('.mc-tpl-item'); if (!it || it.dataset.i == null) return; e.stopPropagation(); openTemplate(tpls[+it.dataset.i]); menu.classList.remove('open') })
    document.addEventListener('click', () => menu.classList.remove('open'))
  }

  window.CARD_BUILDERS.monaco = function buildMonaco() {
    editor = null; tabs = []; activeId = null; seq = 0      // fresh card; the sandbox is the memory

    // top-bar controls: 🔴🟡🟢 lights (load/start) · 🗑️ trash (clear tab) · the tab grid
    const lights  = node(`<button class="mc-lights mc-open" title="lights out — load a file into the cache · start"><span class="mc-light red"></span><span class="mc-light yellow"></span><span class="mc-light green"></span></button>`)
    const wrecker = node(`<button class="mc-wrecker mc-trash ghost" title="trash — clear this tab (the file stays in the sandbox)">🗑️</button>`)
    const tabBar  = node(`<div class="mc-tab-bar"></div>`)

    // the chrome comes from makeCard — top bar (icon·title·[these]·jewels·STOP·▾) + body + bottom resize bar
    card = window.makeCard({
      id: 'monaco', icon: '🏁', title: 'MONACO', skin: 'p-monaco',
      topbar: [lights, wrecker, tabBar],
      body: node('<div class="monaco-host"></div>'),
      jewels: true, stop: monacoStop, bottom: 'cards/monaco/assets/monaco-slider.png',
    })
    card.appendChild(node('<input type="file" class="mc-file" hidden>'))

    // wire the controls (scoped to the card)
    lights.addEventListener('click', e => { e.stopPropagation(); card.querySelector('.mc-file').click() })   // 🟢 start
    card.querySelector('.mc-file').addEventListener('change', e => onPick(e.target))
    wrecker.addEventListener('click', e => { e.stopPropagation(); if (!wrecker.classList.contains('ghost')) towTab(activeId) })   // 🗑️ clear the active tab (the file stays)

    tabBar.addEventListener('click', e => {                      // the tab grid — one delegated listener
      const el = e.target.closest('[data-mc]')
      if (!el) return                 // empty part of the bar → bubble → collapse the card
      e.stopPropagation()
      const act = el.dataset.mc
      if (act === 'switch')       switchTab(el.closest('.mc-tab').dataset.id)
      else if (act === 'back')    step(-1)
      else if (act === 'fwd')     step(1)
      else if (act === 'version') saveVersion()    // 🟡 snapshot → rollback history
      else if (act === 'disk')    saveToDevice()   // 🏁 move back to disk
      else if (act === 'launch')  showInPreview()  // 🎬 launch this file in the preview card
    })

    wireTemplatePicker()                  // 🏎 the car icon → the template-picker dropdown
    loadMonaco()
    setTimeout(autoOpenLatest, 90)        // a code file just dropped via attach.js? open the newest
    return card
  }

  // when the card opens empty: seed the demo file (welcome.html — an inline string, since file:// can't fetch
  // text), then open the newest cached code file. NOTHING auto-opens on page load — you open the card first.
  function autoOpenLatest() {
    if (tabs.length) return
    if (window.MONACO_SEED) {
      const s = window.MONACO_SEED; window.SANDBOX = window.SANDBOX || {}
      if (!window.SANDBOX[s.name]) window.SANDBOX[s.name] = { kind: 'code', ext: extOf(s.name), mime: s.mime || 'text/html', data: s.content }
    }
    const files = sandboxFiles()
    if (files.length) openFromSandbox(files[files.length - 1])
  }

})()
