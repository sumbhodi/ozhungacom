// tiptap.js — the 📄 TIPTAP card (the 🪶 writer's surface): a sheet of printer paper, MULTI-TABBED.
// PORTED from oz4.2/mockups/rich-text-mockup.html (Sum-approved), IC-cleaned + redesigned for toto2:
//   · run through makeCard with a SUBBAR (a deliberate multi-row top bar — see cards.js)
//   · row 2 the FILE row: name PILLS (＋ adds a subtitle pill — title : subtitle) · 📂 open · 📃 new ·
//     the TABS (each w/ 💾 save + 🗑 trash) · ⚙️ gear
//   · row 3 the TOOLBAR (groups the ⚙️ can show/hide; ⚙️ also autohides the top bar)
//   · TipTap (MIT) from esm.sh, dynamic import() in one IIFE. the edit IS the print preview.

;(function () {
  const ESM = 'https://esm.sh/@tiptap/'
  let editor = null, card = null, docs = [], activeIdx = -1, autoTimer = null   // docs = the open tabs [{ titleParts, html }]
  let matches = [], matchIdx = -1                            // find & replace state

  const esc  = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const escA = s => esc(s).replace(/"/g, '&quot;')
  // the name is a list of PILLS (title : subtitle : …). short fixed pills; ＋ adds one.
  const docParts = d => (d && d.titleParts || ['untitled']).map(s => (s || '').trim()).filter(Boolean)
  const docTitle = d => { const p = docParts(d); return p.length ? p.join(' : ') : 'untitled' }            // display
  const docFile  = d => { const p = docParts(d); return ((p.length ? p.join(' - ') : 'untitled').replace(/[\/\\:*?"<>|]+/g, '').trim()) || 'untitled' }   // filename-safe
  const title = () => docTitle(docs[activeIdx])
  const DEFAULT_HTML = `<h1>untitled</h1><p>type here. what you see is what prints — <b>bold</b>, <i>italic</i>, headings, lists, quotes, color, images. the sheet sits on the desk; the margins make it read as already printed.</p>`

  // ── load TipTap from the CDN (once) + build the editor on the card's paper ──
  async function initEditor(content) {
    const host = card.querySelector('.rt-paper'); if (!host) return
    const [core, kit, link, ts, color, hl, img, align] = await Promise.all([
      import(ESM + 'core@2'), import(ESM + 'starter-kit@2'), import(ESM + 'extension-link@2'),
      import(ESM + 'extension-text-style@2'), import(ESM + 'extension-color@2'),
      import(ESM + 'extension-highlight@2'), import(ESM + 'extension-image@2'),
      import(ESM + 'extension-text-align@2'),
    ])
    const { Editor, Extension } = core

    const FontSize = Extension.create({
      name: 'fontSize',
      addOptions() { return { types: ['textStyle'] } },
      addGlobalAttributes() {
        return [{ types: this.options.types, attributes: { fontSize: {
          default: null,
          parseHTML: el => el.style.fontSize || null,
          renderHTML: a => a.fontSize ? { style: `font-size:${a.fontSize}` } : {},
        } } }]
      },
      addCommands() {
        return {
          setFontSize: size => ({ chain }) => chain().setMark('textStyle', { fontSize: size }).run(),
          unsetFontSize: () => ({ chain }) => chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run(),
        }
      },
    })

    editor = new Editor({
      element: host,
      editorProps: { attributes: { spellcheck: 'false' } },   // no red squiggles on the page — "we have writer" (the AI proofs)
      extensions: [
        kit.default, ts.default, FontSize, color.default,
        hl.default.configure({ multicolor: true }),
        img.default.configure({ allowBase64: true }),
        link.default.configure({ openOnClick: false }),
        align.default.configure({ types: ['heading', 'paragraph'] }),
      ],
      content: content || DEFAULT_HTML,
      onUpdate: () => { updateUI(); scheduleAutosave() },     // edits → repaint + (debounced) autosave to the sandbox → 🟡
      onSelectionUpdate: updateUI,
    })
    updateUI()
  }

  // ── toolbar commands ──────────────────────────────────────────────────────
  function runCmd(c) {
    const ch = editor.chain().focus()
    const map = {
      bold: () => ch.toggleBold().run(), italic: () => ch.toggleItalic().run(),
      h1: () => ch.toggleHeading({ level: 1 }).run(), h2: () => ch.toggleHeading({ level: 2 }).run(),
      bullet: () => ch.toggleBulletList().run(), ordered: () => ch.toggleOrderedList().run(),
      quote: () => ch.toggleBlockquote().run(),
      left: () => ch.setTextAlign('left').run(), center: () => ch.setTextAlign('center').run(),
      right: () => ch.setTextAlign('right').run(), justify: () => ch.setTextAlign('justify').run(),
      link: () => { const u = prompt('link url:', 'https://'); if (u) ch.setLink({ href: u }).run() },
      image: () => card.querySelector('.rt-img-in').click(),
    }
    ;(map[c] || (() => {}))()
  }
  function stepFont(d) {
    const cur = parseInt(editor.getAttributes('textStyle').fontSize) || 12
    editor.chain().focus().setFontSize(Math.max(6, Math.min(96, cur + d)) + 'pt').run()
  }

  // ── reflect editor state into the toolbar (active marks · size · color · words) ──
  function updateUI() {
    if (!editor || !card) return
    const on = (c, name, attrs) => { const b = card.querySelector(`[data-cmd="${c}"]`); if (b) b.classList.toggle('on', editor.isActive(name, attrs)) }
    on('bold', 'bold'); on('italic', 'italic')
    on('h1', 'heading', { level: 1 }); on('h2', 'heading', { level: 2 })
    on('bullet', 'bulletList'); on('ordered', 'orderedList'); on('quote', 'blockquote'); on('link', 'link')
    ;['left', 'center', 'right', 'justify'].forEach(a => { const b = card.querySelector(`[data-cmd="${a}"]`); if (b) b.classList.toggle('on', editor.isActive({ textAlign: a })) })
    const fs = editor.getAttributes('textStyle').fontSize || ''
    const sel = card.querySelector('.rt-fontsize'); if (sel) sel.value = [...sel.options].some(o => o.value === fs) ? fs : ''
    const col = editor.getAttributes('textStyle').color
    const cIn = card.querySelector('.rt-text-color'); if (col && cIn) cIn.value = col
    const words = editor.getText().trim().split(/\s+/).filter(Boolean).length
    const wc = card.querySelector('.rt-wc'); if (wc) wc.textContent = words.toLocaleString() + (words === 1 ? ' word' : ' words')
    if (card.querySelector('.rt-stats-menu.open')) refreshStats()   // keep the open stats panel live
    refreshJewel()   // edits + tab switches re-read the save state
  }

  // ── the open TABS (multi-file, monaco-style) ───────────────────────────────
  function syncEditorToDoc() { if (editor && docs[activeIdx]) docs[activeIdx].html = editor.getHTML() }
  function loadDoc(i) {
    activeIdx = i
    if (editor) editor.commands.setContent(docs[i].html || '<p></p>')
    renderTabs(); renderPills(); applyCols(); updateUI()
  }
  function newDoc(name, html) { docs.push({ titleParts: [name || 'untitled'], html: html || '<p></p>' }); loadDoc(docs.length - 1) }
  function switchTab(i) { if (i === activeIdx) return; clearTimeout(autoTimer); autosaveTick(); syncEditorToDoc(); loadDoc(i) }

  // ── autosave — after a typing pause, quietly land the current state in the sandbox cache → 🟡 (the safety net) ──
  function scheduleAutosave() { clearTimeout(autoTimer); autoTimer = setTimeout(autosaveTick, 1500) }
  function autosaveTick() {
    if (!editor || !docs[activeIdx]) return
    const cur = editor.getHTML(), d = docs[activeIdx]
    if (cur === d.disk || cur === d.cache) return            // already safe (🟢 disk / 🟡 cache) — nothing to do
    d.html = cur
    window.SANDBOX = window.SANDBOX || {}
    window.SANDBOX[docFile(d) + '.html'] = { kind: 'doc', ext: 'html', mime: 'text/html', data: cur }
    d.cache = cur
    refreshJewel()                                            // 🔴 → 🟡
    flash('autosaved ✓')
  }

  // the name PILLS — one fixed pill per title part (pill 0 = title, the rest = subtitle pills)
  function renderPills() {
    const wrap = card.querySelector('.rt-pills'); if (!wrap || !docs[activeIdx]) return
    const parts = docs[activeIdx].titleParts
    wrap.classList.toggle('rt-pills-multi', parts.length > 1)   // only grow the row when there's a subtitle
    wrap.innerHTML = parts.map((p, i) =>
      `<input class="rt-title${i > 0 ? ' rt-subtitle' : ''}" data-pi="${i}" value="${escA(p)}" placeholder="${i === 0 ? 'untitled' : 'subtitle'}" spellcheck="false">`).join('')
  }
  function addTitlePill() {   // ＋ → a subtitle pill (does NOT touch the document)
    if (!docs[activeIdx]) return
    docs[activeIdx].titleParts.push('')
    renderPills()
    const all = card.querySelectorAll('.rt-pills .rt-title'); all[all.length - 1].focus()
  }

  function renderTabs() {
    const bar = card.querySelector('.rt-tabs'); if (!bar) return
    bar.innerHTML = docs.map((d, i) => {
      const nm = docTitle(d)
      return `<span class="rt-tab${i === activeIdx ? ' active' : ''}" data-i="${i}"><span class="rt-tab-name" title="${escA(nm)}">${esc(nm)}</span><button class="rt-tab-save" data-i="${i}" title="save to disk (download)">💾</button><button class="rt-tab-sandbox" data-i="${i}" title="save to the sandbox cache"></button><button class="rt-tab-trash" data-i="${i}" title="remove from the cache">🗑</button></span>`
    }).join('')
  }
  function saveToCache(i) {   // the 🟫 sandbox button → the cross-card cache (preview/coder read it) → 🟡
    syncEditorToDoc()
    const d = docs[i]; window.SANDBOX = window.SANDBOX || {}
    window.SANDBOX[docFile(d) + '.html'] = { kind: 'doc', ext: 'html', mime: 'text/html', data: d.html }
    d.cache = d.html
    flash('saved “' + docTitle(d) + '” to the sandbox')
    if (i === activeIdx) refreshJewel()
  }
  function saveToDisk(i) {     // the 💾 button → download the file → a copy on disk → 🟢
    syncEditorToDoc()
    const d = docs[i]
    dl(docFile(d) + '.html', d.html, 'text/html')
    d.disk = d.html
    flash('saved “' + docTitle(d) + '” to disk')
    if (i === activeIdx) refreshJewel()
  }
  function trashDoc(i) {
    try { delete (window.SANDBOX || {})[docFile(docs[i]) + '.html'] } catch (_) {}   // out of the cache
    const wasActive = (i === activeIdx)
    docs.splice(i, 1)
    if (!docs.length) { docs.push({ titleParts: ['untitled'], html: DEFAULT_HTML }); activeIdx = 0; loadDoc(0); return }
    if (wasActive) { activeIdx = Math.min(i, docs.length - 1); loadDoc(activeIdx) }
    else { if (i < activeIdx) activeIdx--; renderTabs() }
  }
  // 🗑 = one-step confirm: first tap arms (✕?), second tap removes; auto-disarms.
  function armTrash(btn, i) {
    if (btn.dataset.armed) { trashDoc(i); return }
    btn.dataset.armed = '1'; btn.classList.add('armed'); btn.textContent = '✕?'
    setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = ''; btn.classList.remove('armed'); btn.textContent = '🗑' } }, 2500)
  }

  function openText(name, text) {
    const isHtml = /\.html?$/i.test(name)
    newDoc(name.replace(/\.[^.]+$/, ''), isHtml ? text : `<p>${text.replace(/\n\n+/g, '</p><p>').replace(/\n/g, '<br>')}</p>`)
    if (editor && docs[activeIdx]) docs[activeIdx].disk = editor.getHTML()   // the on-disk copy (normalized) → 🟢
    refreshJewel()
  }
  function onFile(input) { const f = input.files && input.files[0]; if (!f) return; f.text().then(t => openText(f.name, t)); input.value = '' }
  function autoOpenLatest() {
    const cached = Object.entries(window.SANDBOX || {}).filter(([, v]) => v && v.kind === 'doc' && typeof v.data === 'string')
    if (cached.length) openText(cached[cached.length - 1][0], cached[cached.length - 1][1])
  }

  // ── save-as / export (download) — txt/html = Blob · pdf = print · md = turndown · docx = html-docx-js-typescript.
  //    converters lazy-import from esm.sh on first use (no server, file://-safe — same CDN path as TipTap).
  //    epub = coming soon (the in-browser jepub build needs a tweak). cache (sandbox) is still the tab 💾. ──
  function dl(name, text, type) { dlBlob(name, new Blob([text], { type })) }
  function dlBlob(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
  function flash(msg) { const s = card.querySelector('.rt-status'); if (!s) return; s.textContent = msg; setTimeout(() => { if (s.textContent === msg) s.textContent = '' }, 4000) }
  const _conv = {}                                              // lazy converter-module cache (load once)
  const conv = url => _conv[url] || (_conv[url] = import(url))
  const fullHTML = body => '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(title()) + '</title></head><body>' + body + '</body></html>'
  async function saveAs(fmt) {
    const f = docFile(docs[activeIdx]); const html = editor.getHTML()
    try {
      if (fmt === 'pdf') window.print()
      else if (fmt === 'txt')  dl(f + '.txt', editor.getText(), 'text/plain')
      else if (fmt === 'html') dl(f + '.html', fullHTML(html), 'text/html')
      else if (fmt === 'md') {
        flash('converting → md…'); const T = (await conv('https://esm.sh/turndown@7')).default
        dl(f + '.md', new T({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' }).turndown(html), 'text/markdown'); flash('saved ' + f + '.md')
      }
      else if (fmt === 'docx') {
        flash('converting → docx…'); const m = await conv('https://esm.sh/html-docx-js-typescript@0.1.5')
        const asBlob = m.asBlob || (m.default && m.default.asBlob) || m.default
        const r = asBlob(fullHTML(html)); const blob = (r && typeof r.then === 'function') ? await r : r
        dlBlob(f + '.docx', blob); flash('saved ' + f + '.docx')
      }
      else if (fmt === 'epub') return flash('epub — coming soon (the in-browser build needs a tweak; docx works today)')
      if (editor && docs[activeIdx]) { docs[activeIdx].disk = html; refreshJewel() }   // a copy is now on disk → 🟢
    } catch (e) {
      console.error('[tiptap save-as]', fmt, e)
      flash(fmt + ' failed: ' + ((e && e.message) || 'see console') + ' — tip: html opens in Word too')
    }
  }

  // ── the jewels = the save state of the ACTIVE doc ──────────────────────────
  //   🟢 green = this exact state has a copy ON DISK (opened from a file unchanged, or just exported)
  //   🟡 amber = this exact state is saved in the SANDBOX cache (the tab 💾)
  //   🔴 red   = no copy of the current state exists anywhere (unsaved edits)
  function lightJewel(which) {
    if (!card) return
    const m = { g: card.querySelector('.cj-g'), a: card.querySelector('.cj-a'), r: card.querySelector('.cj-r') }
    Object.values(m).forEach(j => j && j.classList.remove('lit', 'blink'))
    if (m[which]) m[which].classList.add('lit')
  }
  function refreshJewel() {
    const d = docs[activeIdx]; if (!d || !card) return
    const cur = editor ? editor.getHTML() : d.html
    if (d.disk != null && cur === d.disk) lightJewel('g')           // on disk
    else if (d.cache != null && cur === d.cache) lightJewel('a')    // in the sandbox cache
    else lightJewel('r')                                            // no copy of this state
  }

  // ── pickers (special symbols · emoji) — a popover grid; click a glyph → insert at the cursor ──
  const SYMBOLS = '× ÷ ± ∓ ≈ ≠ ≤ ≥ ∞ √ ∑ ∏ ∫ ∂ µ Ω Δ π → ← ↑ ↓ ↔ ⇒ ⇔ ° ′ ″ © ® ™ § ¶ † ‡ • · … — – ‹ › « » “ ” ‘ ’ € £ ¥ ¢ ✓ ✗ ★ ☆ ♥ ♦ ♠ ♣ ❦ ☞ ⚑'.split(' ')
  const EMOJI   = '😀 😄 😅 😊 🙂 😉 😍 🤔 😎 😴 😢 😭 😡 🤯 👍 👎 👏 🙏 💪 🤝 ✍️ 🎉 ✨ 🔥 ⭐ ❤️ 💔 💡 📌 ✅ ❌ ⚠️ ❓ ❗ 📝 📄 📎 🔗 📂 💾 🗑️ ⚙️ 🚀 🐕 🎬 🎯 🧠 ☕ 🌱 🌊'.split(' ')
  function buildPicker(wrap, glyphs) {
    if (!wrap) return
    const btn = wrap.querySelector('.rt-tb'), pop = wrap.querySelector('.rt-pick-pop')
    pop.innerHTML = glyphs.map(g => `<button class="rt-pick-item">${g}</button>`).join('')
    btn.addEventListener('click', e => { e.stopPropagation(); document.querySelectorAll('.rt-pick-pop.open').forEach(p => p !== pop && p.classList.remove('open')); pop.classList.toggle('open') })
    pop.addEventListener('click', e => { const it = e.target.closest('.rt-pick-item'); if (!it || !editor) return; editor.chain().focus().insertContent(it.textContent).run(); pop.classList.remove('open') })
    document.addEventListener('click', () => pop.classList.remove('open'))
  }

  // ── columns — cycle the page through 1 · 2 · 3 columns (per doc; carries into print). ──
  function applyCols() {
    const pg = card.querySelector('.rt-page'); if (!pg) return
    const n = (docs[activeIdx] && docs[activeIdx].cols) || 1
    pg.dataset.cols = n
    const lbl = card.querySelector('.rt-cols-n'); if (lbl) lbl.textContent = n
  }
  function cycleCols() {
    if (!docs[activeIdx]) return
    docs[activeIdx].cols = (docs[activeIdx].cols || 1) >= 3 ? 1 : (docs[activeIdx].cols || 1) + 1
    applyCols(); if (editor) editor.commands.focus()
  }

  // ── 📋 templates — baked-in starting docs (tiptap-templates.js). pick one → opens as a new tab. ──
  function buildTemplates() {
    const wrap = card.querySelector('.rt-tpl-wrap'); if (!wrap) return
    const btn = wrap.querySelector('.rt-tpl'), menu = wrap.querySelector('.rt-tpl-menu')
    const tpls = window.TIPTAP_TEMPLATES || []
    menu.innerHTML = tpls.length ? tpls.map((t, i) => `<button class="rt-tpl-item" data-i="${i}">${t.label}</button>`).join('') : '<div class="rt-tpl-item rt-tpl-empty">no templates</div>'
    btn.addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open') })
    menu.addEventListener('click', e => {
      const it = e.target.closest('.rt-tpl-item'); if (!it || it.dataset.i == null) return
      const t = tpls[+it.dataset.i]; if (t) newDoc(t.name, t.html.trim())
      menu.classList.remove('open')
    })
    document.addEventListener('click', () => menu.classList.remove('open'))
  }

  // ── the ⚙️ gear — show/hide toolbar groups + autohide the top bar (persisted) ──
  const GROUPS = [['format', 'format (B I)'], ['size', 'size'], ['color', 'color'], ['align', 'alignment'], ['heading', 'headings'], ['list', 'lists'], ['columns', 'columns'], ['insert', 'insert link · image'], ['symbols', 'special symbols'], ['emoji', 'emoji'], ['tools', 'outline · find'], ['export', 'save as / export'], ['stats', 'word count']]
  function ctrlState() { try { return JSON.parse(localStorage.getItem('toto_tiptap_controls') || '{}') } catch (_) { return {} } }
  function applyControls() {
    const st = ctrlState()
    card.querySelectorAll('.rt-group').forEach(g => g.classList.toggle('rt-hidden', st[g.dataset.grp] === false))
    card.classList.toggle('rt-autohide', st.autohide === true)
  }
  function buildGear() {
    const menu = card.querySelector('.rt-gear-menu'), st = ctrlState()
    menu.innerHTML = GROUPS.map(([k, label]) => `<label class="rt-gear-row"><input type="checkbox" data-grp="${k}"${st[k] === false ? '' : ' checked'}>${label}</label>`).join('') +
      `<label class="rt-gear-row rt-gear-sep"><input type="checkbox" data-grp="autohide"${st.autohide ? ' checked' : ''}>autohide top bar</label>`
    const gearBtn = card.querySelector('.rt-gear')
    gearBtn.addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open') })
    menu.addEventListener('click', e => e.stopPropagation())
    menu.addEventListener('change', e => {
      const cb = e.target.closest('input[type=checkbox]'); if (!cb) return
      const s = ctrlState()
      if (cb.dataset.grp === 'autohide') s.autohide = cb.checked
      else s[cb.dataset.grp] = cb.checked     // checked = shown
      try { localStorage.setItem('toto_tiptap_controls', JSON.stringify(s)) } catch (_) {}
      applyControls()
    })
    document.addEventListener('click', () => menu.classList.remove('open'))
  }

  // ── outline — jump to any heading (fits the book-shelf skin: the shelf IS a table of contents) ──
  function openOutline(pop) {
    if (!pop || !editor) return
    const items = []
    editor.state.doc.descendants((node, pos) => { if (node.type.name === 'heading') items.push({ lv: node.attrs.level, text: (node.textContent || '').trim() || '(untitled heading)', pos }) })
    pop.innerHTML = items.length
      ? items.map(it => `<button class="rt-outline-item" data-pos="${it.pos}" data-lv="${it.lv}">${esc(it.text)}</button>`).join('')
      : '<div class="rt-outline-empty">no headings yet — use H1 / H2</div>'
  }

  // ── find & replace — walk the doc for matches, select + scroll each; replace one or all ──
  function findMatches(q) {
    matches = []; if (!q || !editor) return
    const needle = q.toLowerCase()
    editor.state.doc.descendants((node, pos) => {
      if (!node.isText || !node.text) return
      const hay = node.text.toLowerCase(); let i = 0
      while ((i = hay.indexOf(needle, i)) !== -1) { matches.push({ from: pos + i, to: pos + i + q.length }); i += q.length }
    })
  }
  function findCount() { const c = card && card.querySelector('.rt-find-count'); if (c) c.textContent = matches.length ? (matchIdx + 1) + '/' + matches.length : '0/0' }
  function gotoMatch(idx) {
    if (!matches.length) { matchIdx = -1; findCount(); return }
    matchIdx = (idx + matches.length) % matches.length
    const m = matches[matchIdx]
    editor.chain().focus().setTextSelection({ from: m.from, to: m.to }).scrollIntoView().run()
    findCount()
  }
  function doFind(reset) {
    if (!card) return
    findMatches(card.querySelector('.rt-find-q').value)
    if (reset) matchIdx = -1
    if (matches.length) gotoMatch(matchIdx < 0 ? 0 : Math.min(matchIdx, matches.length - 1)); else findCount()
  }
  function replaceOne() {
    if (!matches.length || matchIdx < 0) return doFind(true)
    const m = matches[matchIdx], r = card.querySelector('.rt-find-r').value
    editor.chain().focus().insertContentAt({ from: m.from, to: m.to }, r).run()
    doFind(false)                                              // doc shifted → re-scan
  }
  function replaceAll() {
    findMatches(card.querySelector('.rt-find-q').value); if (!matches.length) return
    const r = card.querySelector('.rt-find-r').value; let ch = editor.chain().focus()
    for (let k = matches.length - 1; k >= 0; k--) ch = ch.insertContentAt({ from: matches[k].from, to: matches[k].to }, r)  // last→first keeps positions valid
    ch.run(); const n = matches.length; doFind(true); flash('replaced ' + n)
  }
  function toggleFind(show) {
    const bar = card && card.querySelector('.rt-find'); if (!bar) return
    const willShow = show != null ? show : bar.hasAttribute('hidden')
    if (willShow) { bar.removeAttribute('hidden'); const qi = card.querySelector('.rt-find-q'); qi.focus(); qi.select(); doFind(true) }
    else { bar.setAttribute('hidden', ''); matches = []; matchIdx = -1; if (editor) editor.commands.focus() }
  }

  // ── the stats panel (the word-count tool) — words · chars · tokens · lines · KB + a phrase-occurrence counter ──
  const _mmss = m => { const s = Math.max(0, Math.round(m * 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }
  function computeStats() {
    const text = editor.getText({ blockSeparator: '\n' }), html = editor.getHTML()
    const words = (text.trim().match(/\S+/g) || []).length
    const charsNo = text.replace(/\s/g, '').length
    const sentences = (text.match(/[.!?…]+(?=\s|$)/g) || []).length
    let paragraphs = 0, lines = 0
    editor.state.doc.descendants(n => { if (n.isTextblock) { paragraphs++; lines++ } if (n.type.name === 'hardBreak') lines++ })
    const uniq = new Set((text.toLowerCase().match(/[a-z0-9'’]+/g) || [])).size
    const { from, to, empty } = editor.state.selection
    return {
      words, chars: text.length, charsNo, sentences, paragraphs, lines, uniq,
      tokens: Math.ceil(text.length / 4), kb: new Blob([html]).size / 1024,
      readMin: words / 200, speakMin: words / 130, pages: words / 300,
      sel: empty ? null : editor.state.doc.textBetween(from, to, ' '),
    }
  }
  function rowsHTML(s) {
    const row = (k, v) => `<div class="rt-stat-row"><span>${k}</span><b>${v}</b></div>`
    let h = ''
    if (s.sel != null) { const sw = (s.sel.trim().match(/\S+/g) || []).length; h += `<div class="rt-stat-row rt-stat-sel"><span>Selection</span><b>${sw.toLocaleString()} w · ${s.sel.length.toLocaleString()} c</b></div>` }
    h += row('Words', s.words.toLocaleString())
    h += row('Characters', s.chars.toLocaleString())
    h += row('Characters (no spaces)', s.charsNo.toLocaleString())
    h += row('Sentences', s.sentences.toLocaleString())
    h += row('Paragraphs', s.paragraphs.toLocaleString())
    h += row('Lines', s.lines.toLocaleString())
    h += row('Unique words', s.uniq.toLocaleString())
    h += row('Tokens ~', s.tokens.toLocaleString())
    h += row('Pages ~', s.pages.toFixed(1))
    h += row('Reading ~', _mmss(s.readMin))
    h += row('Speaking ~', _mmss(s.speakMin))
    h += row('Size', s.kb.toFixed(1) + ' KB')
    return h
  }
  // count a word/phrase across the doc text — find-and-replace without the replace
  function countOccurrences(q) {
    if (!q || !editor) return 0
    const hay = editor.getText({ blockSeparator: '\n' }).toLowerCase(), needle = q.toLowerCase()
    let n = 0, i = 0
    while ((i = hay.indexOf(needle, i)) !== -1) { n++; i += needle.length }
    return n
  }
  function refreshStats() {
    const pop = card && card.querySelector('.rt-stats-pop'); if (!pop || !editor) return
    const rows = pop.querySelector('.rt-stats-rows'); if (rows) rows.innerHTML = rowsHTML(computeStats())
    const q = pop.querySelector('.rt-count-q'), n = pop.querySelector('.rt-count-n')
    if (q && n) n.textContent = q.value ? countOccurrences(q.value).toLocaleString() : '—'
  }
  function buildStats() {
    const wrap = card.querySelector('.rt-stats-menu'); if (!wrap) return
    const pop = wrap.querySelector('.rt-stats-pop')
    pop.innerHTML = '<div class="rt-stats-rows"></div>' +
      '<div class="rt-stats-count"><input class="rt-count-q" placeholder="count a word or phrase…" spellcheck="false"><span class="rt-count-n">—</span></div>'
    wrap.querySelector('.rt-stats-trigger').addEventListener('click', e => {
      e.stopPropagation(); const open = !wrap.classList.contains('open')
      document.querySelectorAll('.rt-menu.open').forEach(m => m.classList.remove('open'))
      if (open) { wrap.classList.add('open'); refreshStats() }
    })
    const q = pop.querySelector('.rt-count-q'), n = pop.querySelector('.rt-count-n')
    q.addEventListener('input', () => { n.textContent = q.value ? countOccurrences(q.value).toLocaleString() : '—' })
    pop.addEventListener('click', e => e.stopPropagation())
    pop.addEventListener('keydown', e => e.stopPropagation())   // typing in the counter never fires ⌘F / shortcuts
    document.addEventListener('click', () => wrap.classList.remove('open'))
  }

  // ── the PROSE BRIDGE — the tiptap doc IS a SANDBOX .html, so the conductor's file tools (read_file ·
  //    write_file · add · find_replace) already act on it. these three hooks are the missing beam: name the
  //    active doc, read it, and push an edit back into the LIVE editor (mirrors monaco's reveal). ──
  window.tiptapActiveFile = () => { try { return docs[activeIdx] ? docFile(docs[activeIdx]) + '.html' : null } catch (_) { return null } }
  window.tiptapGet = () => { try { return editor ? editor.getHTML() : (docs[activeIdx] && docs[activeIdx].html) || '' } catch (_) { return '' } }
  // open a fresh doc/tab with given html (the writer's works-nav pointers land here — read-only viewing).
  window.tiptapNewDoc = (name, html) => { try { newDoc(name, html); return true } catch (_) { return false } }
  window.tiptapReveal = name => {
    try {
      const f = (window.SANDBOX || {})[name]; if (!f || typeof f.data !== 'string') return false
      if (name !== window.tiptapActiveFile() || !editor) return false   // only the doc that's open can show it live
      editor.commands.setContent(f.data || '<p></p>'); syncEditorToDoc(); refreshJewel(); return true
    } catch (_) { return false }
  }

  // ── the card builder — toggled from the topbar (📄). makeCard + a 3-row top bar (the subbar break). ──
  window.CARD_BUILDERS = window.CARD_BUILDERS || {}
  window.CARD_BUILDERS.tiptap = function buildTiptap() {
    editor = null; docs = []; activeIdx = -1

    // row 2 — the FILE row: name PILLS · ＋ subtitle · 📂 open · 📃 new · the TABS · status · ⚙️ gear
    const fileRow = htmlNode(`<div class="rt-filerow">
        <span class="rt-pills"></span>
        <button class="rt-ic rt-add-sub" title="add a subtitle pill (for a longer title)">＋</button>
        <button class="rt-ic rt-open" title="open a file">📂</button>
        <input type="file" class="rt-file-in" accept=".txt,.md,.markdown,.html,.htm" hidden>
        <button class="rt-ic rt-new" title="new blank page">📃</button>
        <div class="rt-tpl-wrap">
          <button class="rt-ic rt-tpl" title="templates — résumé · cover letter · memo · plan">💼</button>
          <div class="rt-tpl-menu"></div>
        </div>
        <span class="rt-tabs"></span>
        <span class="rt-status"></span>
        <span class="rt-group rt-stats-grp" data-grp="stats">
          <div class="rt-menu rt-stats-menu">
            <button class="rt-tb rt-stats-trigger" title="document stats — words · chars · tokens · lines · KB…"><span class="rt-wc">0 words</span><span class="rt-stats-car">▾</span></button>
            <div class="rt-menu-pop rt-stats-pop"></div>
          </div>
        </span>
        <div class="rt-gear-wrap">
          <button class="rt-ic rt-gear" title="controls &amp; display">⚙️</button>
          <div class="rt-gear-menu"></div>
        </div>
      </div>`)

    // row 3 — the TOOLBAR, grouped (each .rt-group is a unit the ⚙️ can show/hide)
    const toolbar = htmlNode(`<div class="rt-toolbar">
        <span class="rt-group" data-grp="format">
          <button class="rt-tb" data-cmd="bold" title="bold"><b>B</b></button>
          <button class="rt-tb" data-cmd="italic" title="italic"><i>I</i></button>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="size">
          <button class="rt-tb rt-font-dec" title="smaller">−</button>
          <select class="rt-select rt-fontsize" title="font size">
            <option value="">size</option><option value="10pt">10</option><option value="11pt">11</option>
            <option value="12pt">12</option><option value="14pt">14</option><option value="18pt">18</option>
            <option value="24pt">24</option><option value="36pt">36</option><option value="48pt">48</option>
          </select>
          <button class="rt-tb rt-font-inc" title="bigger">+</button>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="color">
          <label class="rt-color" title="text color">A<input type="color" class="rt-text-color" value="#1a1a17"></label>
          <label class="rt-color" title="highlight">▮<input type="color" class="rt-hl-color" value="#fff3a3"></label>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="align">
          <button class="rt-tb" data-cmd="left" title="align left"><svg width="15" height="12" viewBox="0 0 14 12" fill="currentColor"><rect x="0" y="1" width="14" height="1.6"/><rect x="0" y="5" width="8" height="1.6"/><rect x="0" y="9" width="12" height="1.6"/></svg></button>
          <button class="rt-tb" data-cmd="center" title="center"><svg width="15" height="12" viewBox="0 0 14 12" fill="currentColor"><rect x="0" y="1" width="14" height="1.6"/><rect x="3" y="5" width="8" height="1.6"/><rect x="1" y="9" width="12" height="1.6"/></svg></button>
          <button class="rt-tb" data-cmd="right" title="align right"><svg width="15" height="12" viewBox="0 0 14 12" fill="currentColor"><rect x="0" y="1" width="14" height="1.6"/><rect x="6" y="5" width="8" height="1.6"/><rect x="2" y="9" width="12" height="1.6"/></svg></button>
          <button class="rt-tb" data-cmd="justify" title="justify"><svg width="15" height="12" viewBox="0 0 14 12" fill="currentColor"><rect x="0" y="1" width="14" height="1.6"/><rect x="0" y="5" width="14" height="1.6"/><rect x="0" y="9" width="14" height="1.6"/></svg></button>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="heading">
          <button class="rt-tb" data-cmd="h1" title="heading 1">H1</button>
          <button class="rt-tb" data-cmd="h2" title="heading 2">H2</button>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="list">
          <button class="rt-tb" data-cmd="bullet" title="bullet list">• list</button>
          <button class="rt-tb" data-cmd="ordered" title="numbered list">1.</button>
          <button class="rt-tb" data-cmd="quote" title="quote">&ldquo;</button>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="columns">
          <button class="rt-tb rt-cols-btn" title="columns — cycle 1 · 2 · 3">▥&nbsp;<span class="rt-cols-n">1</span></button>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="insert">
          <button class="rt-tb" data-cmd="link" title="link">🔗</button>
          <button class="rt-tb" data-cmd="image" title="insert image">🖼</button>
          <input type="file" class="rt-img-in" accept="image/*" hidden>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="symbols">
          <div class="rt-pick rt-sym"><button class="rt-tb" title="special symbols">Ω</button><div class="rt-pick-pop"></div></div>
        </span>
        <span class="rt-group" data-grp="emoji">
          <div class="rt-pick rt-emo"><button class="rt-tb" title="emoji">☺</button><div class="rt-pick-pop"></div></div>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="tools">
          <div class="rt-menu rt-outline-menu">
            <button class="rt-tb rt-outline-trigger" title="outline — jump to a heading">☰</button>
            <div class="rt-menu-pop rt-outline-pop"></div>
          </div>
          <button class="rt-tb rt-find-trigger" title="find &amp; replace (⌘F)">🔍</button>
        </span>
        <span class="rt-sep"></span>
        <span class="rt-group" data-grp="export">
          <div class="rt-menu rt-save-menu">
            <button class="rt-tb rt-save-trigger">save as ▾</button>
            <div class="rt-menu-pop">
              <div class="rt-menu-item" data-save="txt">txt <span class="rt-tag">out</span></div>
              <div class="rt-menu-item" data-save="html">html <span class="rt-tag">out</span></div>
              <div class="rt-menu-item" data-save="pdf">pdf <span class="rt-tag">print</span></div>
              <div class="rt-menu-item" data-save="md">md <span class="rt-tag">turndown</span></div>
              <div class="rt-menu-item" data-save="docx">docx <span class="rt-tag">html-docx</span></div>
              <div class="rt-menu-item" data-save="epub">epub <span class="rt-tag soon">soon</span></div>
            </div>
          </div>
        </span>
      </div>`)

    const page = htmlNode(`<div class="rt-page">
        <div class="rt-find" hidden>
          <input class="rt-find-q" placeholder="find" spellcheck="false">
          <span class="rt-find-count">0/0</span>
          <button class="rt-find-prev" title="previous match">◀</button>
          <button class="rt-find-next" title="next match">▶</button>
          <input class="rt-find-r" placeholder="replace" spellcheck="false">
          <button class="rt-find-rep" title="replace this match">replace</button>
          <button class="rt-find-all" title="replace all">all</button>
          <button class="rt-find-x" title="close (Esc)">✕</button>
        </div>
        <div class="rt-paper"></div>
      </div>`)

    // STOP halts a writer-clean run (a pending wire). jewels + STOP ride the main bar → survive a collapse.
    card = window.makeCard({
      id: 'tiptap', icon: '📄', title: 'tiptap', skin: 'p-richtext', wear: 'historian',
      subbar: [fileRow, toolbar], body: page, jewels: true,
      stop: () => flash('halt — the writer-clean run is a pending wire'), bottom: true,
    })

    // the name PILLS — edit any pill (renames that part); an empty SUBTITLE pill drops itself on blur
    const pills = card.querySelector('.rt-pills')
    pills.addEventListener('input', e => {
      const inp = e.target.closest('.rt-title'); if (!inp || !docs[activeIdx]) return
      docs[activeIdx].titleParts[+inp.dataset.pi] = inp.value; renderTabs()
    })
    pills.addEventListener('focusout', e => {
      const inp = e.target.closest('.rt-subtitle'); if (!inp || !docs[activeIdx]) return
      if (!(inp.value || '').trim()) { docs[activeIdx].titleParts.splice(+inp.dataset.pi, 1); renderPills(); renderTabs() }
    })
    card.querySelector('.rt-add-sub').addEventListener('click', addTitlePill)
    card.querySelector('.rt-open').addEventListener('click', () => card.querySelector('.rt-file-in').click())
    card.querySelector('.rt-file-in').addEventListener('change', e => onFile(e.target))
    card.querySelector('.rt-new').addEventListener('click', () => newDoc('untitled', '<p></p>'))   // blank page → new tab

    // tabs — click name = switch · 💾 = save to cache · 🗑 = arm/confirm/remove
    card.querySelector('.rt-tabs').addEventListener('click', e => {
      const sv = e.target.closest('.rt-tab-save');    if (sv) { saveToDisk(+sv.dataset.i); return }
      const sb = e.target.closest('.rt-tab-sandbox'); if (sb) { saveToCache(+sb.dataset.i); return }
      const tr = e.target.closest('.rt-tab-trash');   if (tr) { armTrash(tr, +tr.dataset.i); return }
      const tb = e.target.closest('.rt-tab');         if (tb) switchTab(+tb.dataset.i)
    })

    // toolbar commands
    card.querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('click', () => runCmd(b.dataset.cmd)))
    card.querySelector('.rt-font-dec').addEventListener('click', () => stepFont(-2))
    card.querySelector('.rt-font-inc').addEventListener('click', () => stepFont(2))
    card.querySelector('.rt-fontsize').addEventListener('change', e => { const v = e.target.value; v ? editor.chain().focus().setFontSize(v).run() : editor.chain().focus().unsetFontSize().run() })
    card.querySelector('.rt-text-color').addEventListener('input', e => editor.chain().focus().setColor(e.target.value).run())
    card.querySelector('.rt-hl-color').addEventListener('input', e => editor.chain().focus().setHighlight({ color: e.target.value }).run())
    card.querySelector('.rt-img-in').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => editor.chain().focus().setImage({ src: r.result }).run(); r.readAsDataURL(f); e.target.value = '' })

    // save-as / export menu
    const menu = card.querySelector('.rt-save-menu')
    card.querySelector('.rt-save-trigger').addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open') })
    card.querySelectorAll('[data-save]').forEach(el => el.addEventListener('click', () => { saveAs(el.dataset.save); menu.classList.remove('open') }))
    document.addEventListener('click', () => menu.classList.remove('open'))

    // outline — ☰ opens a popover of the doc's headings; click one → jump + scroll there
    const oMenu = card.querySelector('.rt-outline-menu'), oPop = card.querySelector('.rt-outline-pop')
    card.querySelector('.rt-outline-trigger').addEventListener('click', e => {
      e.stopPropagation(); const willOpen = !oMenu.classList.contains('open')
      document.querySelectorAll('.rt-menu.open').forEach(m => m.classList.remove('open'))
      if (willOpen) { openOutline(oPop); oMenu.classList.add('open') }
    })
    oPop.addEventListener('click', e => { const it = e.target.closest('.rt-outline-item'); if (!it || it.dataset.pos == null) return; editor.chain().focus().setTextSelection(+it.dataset.pos + 1).scrollIntoView().run(); oMenu.classList.remove('open') })
    document.addEventListener('click', () => oMenu.classList.remove('open'))

    // find & replace — 🔍 button + ⌘/Ctrl-F; Enter = next, Shift-Enter = prev, Esc = close
    card.querySelector('.rt-find-trigger').addEventListener('click', () => toggleFind())
    card.querySelector('.rt-find-q').addEventListener('input', () => doFind(true))
    card.querySelector('.rt-find-q').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); gotoMatch(matchIdx + (e.shiftKey ? -1 : 1)) }
      else if (e.key === 'Escape') { e.preventDefault(); toggleFind(false) }
    })
    card.querySelector('.rt-find-next').addEventListener('click', () => gotoMatch(matchIdx + 1))
    card.querySelector('.rt-find-prev').addEventListener('click', () => gotoMatch(matchIdx - 1))
    card.querySelector('.rt-find-rep').addEventListener('click', replaceOne)
    card.querySelector('.rt-find-all').addEventListener('click', replaceAll)
    card.querySelector('.rt-find-x').addEventListener('click', () => toggleFind(false))
    card.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); toggleFind(true) } })

    buildPicker(card.querySelector('.rt-sym'), SYMBOLS)   // special symbols
    buildPicker(card.querySelector('.rt-emo'), EMOJI)     // emoji
    card.querySelector('.rt-cols-btn').addEventListener('click', cycleCols)

    buildTemplates()
    buildGear()
    buildStats()

    initEditor(DEFAULT_HTML).then(() => {
      docs = [{ titleParts: ['untitled'], html: DEFAULT_HTML }]; activeIdx = 0
      renderTabs(); renderPills()
      applyControls()
      refreshJewel()   // 🔴 a fresh untitled has no saved copy yet
      setTimeout(autoOpenLatest, 30)
    })
    return card
  }
})()
