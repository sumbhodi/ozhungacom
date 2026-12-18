// tiptap-tools.js — 🪶 WRITER / prose atomic tool-beans. read, append a block, replace, start a doc.
// the jenga grain: a writer works the doc one block at a time — read · add a paragraph · add a heading · replace.
// rides the PROSE BRIDGE (tiptap.js): the doc IS a SANDBOX .html. name it (tiptapActiveFile), read it (tiptapGet),
// push an edit into the LIVE editor (write SANDBOX[name].data → tiptapReveal). loads after tiptap.js. card:'tiptap'.

;(function () {
  const MT = window.makeTool; if (!MT) return

  // ── the active prose doc — the ONE the writer is looking at (the tab in front) ──
  const activeName = () => (window.tiptapActiveFile && window.tiptapActiveFile()) || null
  const getHTML = () => (window.tiptapGet ? window.tiptapGet() : '')

  // push html into the live doc: write the sandbox file the editor mirrors, then reveal it.
  function setHTML(html) {
    const name = activeName(); if (!name) return false
    window.SANDBOX = window.SANDBOX || {}
    const prev = window.SANDBOX[name] || {}
    window.SANDBOX[name] = { ...prev, kind: 'doc', ext: 'html', mime: 'text/html', data: String(html) }
    if (window.tiptapReveal) window.tiptapReveal(name)
    return true
  }

  const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  // html → readable text, structure kept as light markdown (headings, list items, paragraph breaks).
  function htmlToText(html) {
    return String(html)
      .replace(/<h[1-6][^>]*>/gi, '\n## ').replace(/<\/h[1-6]>/gi, '\n')
      .replace(/<li[^>]*>/gi, '\n- ').replace(/<\/li>/gi, '')
      .replace(/<\/p>/gi, '\n').replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
      .replace(/\n{3,}/g, '\n\n').trim()
  }

  // ── READ — see the doc before you touch it (read-before-edit, every time) ──
  MT({ id: 'doc_read', card: 'tiptap',
    blurb: 'read the active prose doc as text (headings + lists kept). read before you edit.',
    clue: `read the open doc.\ntemplate: { "tool": "doc_read" }`,
    strike: () => { const name = activeName(); if (!name) return `doc_read: no doc open — doc_new to start one.`
      const txt = htmlToText(getHTML()); return `doc (${name}):\n\n${txt || '(empty)'}` } })

  MT({ id: 'doc_list', card: 'tiptap',
    blurb: 'list the prose docs currently in the sandbox.',
    clue: `list open docs.\ntemplate: { "tool": "doc_list" }`,
    strike: () => { const docs = Object.keys(window.SANDBOX || {}).filter(n => (window.SANDBOX[n] || {}).kind === 'doc')
      if (!docs.length) return `doc_list: no prose docs yet.`
      const active = activeName()
      return `docs:\n` + docs.map(n => `· ${n === active ? '▸ ' : ''}${n}`).join('\n') } })

  // ── COMPOSE — build the doc one block at a time ──
  MT({ id: 'doc_new', card: 'tiptap',
    blurb: 'open a fresh prose doc/tab by name (optional starting text).',
    clue: `start a new doc.\ntemplate: { "tool": "doc_new", "name": "chapter one", "text": "It began..." }\nedge: name optional → "untitled".`,
    strike: (call) => { if (!window.tiptapNewDoc) return `doc_new: the writer card isn't open.`
      const html = call.text ? `<p>${escHtml(call.text)}</p>` : '<p></p>'
      window.tiptapNewDoc(call.name || 'untitled', html); return `doc_new: opened "${call.name || 'untitled'}".` } })

  MT({ id: 'doc_append', card: 'tiptap',
    blurb: 'append a paragraph to the active doc (the writer\'s bread and butter — add a block, then add the next).',
    clue: `append ONE paragraph.\ntemplate: { "tool": "doc_append", "text": "The morning was the kind that..." }\nedge: pass "text".`,
    strike: (call) => { if (!call.text) return `doc_append: pass "text".`
      if (!activeName()) return `doc_append: no doc open — doc_new first.`
      setHTML(getHTML() + `<p>${escHtml(call.text)}</p>`); return `doc_append: +1 paragraph (${call.text.length} chars).` } })

  MT({ id: 'doc_heading', card: 'tiptap',
    blurb: 'append a section heading to the active doc.',
    clue: `append a heading.\ntemplate: { "tool": "doc_heading", "text": "Chapter Two" }`,
    strike: (call) => { if (!call.text) return `doc_heading: pass "text".`
      if (!activeName()) return `doc_heading: no doc open — doc_new first.`
      setHTML(getHTML() + `<h2>${escHtml(call.text)}</h2>`); return `doc_heading: + "${call.text}".` } })

  // ── REPLACE — the coarse edit, as one honest bean (whole-body swap; Recover: the doc is downloadable) ──
  MT({ id: 'doc_replace', card: 'tiptap',
    blurb: 'replace the WHOLE active doc body with new text (paragraphs split on blank lines). a big edit — read first.',
    clue: `replace the entire doc body.\ntemplate: { "tool": "doc_replace", "text": "First para.\\n\\nSecond para." }\nedge: blank line = new paragraph.`,
    strike: (call) => { if (call.text == null) return `doc_replace: pass "text".`
      if (!activeName()) return `doc_replace: no doc open — doc_new first.`
      const html = String(call.text).split(/\n{2,}/).map(p => `<p>${escHtml(p.trim())}</p>`).join('')
      setHTML(html || '<p></p>'); return `doc_replace: body replaced (${call.text.length} chars).` } })

  MT({ id: 'doc_clear', card: 'tiptap',
    blurb: 'empty the active doc to a blank page (start over).',
    clue: `clear the doc.\ntemplate: { "tool": "doc_clear" }`,
    strike: () => { if (!activeName()) return `doc_clear: no doc open.`
      setHTML('<p></p>'); return `doc_clear: doc emptied.` } })

})()
