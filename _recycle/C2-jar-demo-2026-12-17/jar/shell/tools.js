// tools.js — THE TOOL-BEANS. each tool is one self-contained bean, stamped by makeTool:
//   { id, card, blurb (the main cue), clue (the show-and-tell), strike (the JS that fires) }
// makeTool wires it into BOTH halves the conductor reads — TOOLKITS.tools (the PICK: card + blurb) and
// TOOL_USE (the USE: clue + the compiled strike). same id again = update. this is the bean for tools:
// appCard makes apps · the bean makes agents · makeTool makes tools. self-contained → it travels.
//
// the STRIKE is the cue-ball hit — a (call, ctx) function. written as code here (clean JS); the woodshop
// edits its SOURCE as plain text and recompiles it, so a human (or an 8b) can fix a strike with no IDE.
// ctx hands it everything it needs (the sandbox, reveal, preview) so the source stays self-contained.
// depends on: window.SANDBOX · window.monacoReveal (monaco.js) · window.previewSandboxFile (webview.js).

const extOf = n => (String(n).split('.').pop() || '').toLowerCase()
let lastWrite = null   // the last file written/edited — "preview it" falls back here when the model misremembers the name
const reveal = name => {
  if (window.monacoReveal) { try { window.monacoReveal(name) } catch (_) {} }          // show it in monaco
  if (window.tiptapReveal) { try { window.tiptapReveal(name) } catch (_) {} }           // and in tiptap, if it's the open prose doc
  if (window.previewRefreshFile) { try { window.previewRefreshFile(name) } catch (_) {} }   // re-render it in preview if it's the live tab
}

// the ctx every strike gets — the sandbox + the surfaces, so a strike's source needs nothing from outside.
const TOOL_CTX = {
  sb:   name => (window.SANDBOX || {})[name],
  ext:  extOf,
  reveal,
  write(name, content, kind) {
    window.SANDBOX = window.SANDBOX || {}
    window.SANDBOX[name] = { kind: kind || 'code', ext: extOf(name), mime: '', data: String(content) }
    lastWrite = name; reveal(name)
  },
  last: () => lastWrite,
  previewFile(name) {
    if (window.previewSandboxFile && window.previewSandboxFile(name)) return true
    if (window.toggleCard) { window.toggleCard('webview', true); if (window.previewSandboxFile) return !!window.previewSandboxFile(name) }
    return false
  },
}

// ── makeTool — THE BEAN FOR TOOLS. one def → registered everywhere the conductor reads. ──
// strike may be a function (code, here) OR a string of source (from the woodshop) — both compile to a
// (call, ctx) callable. the raw source is kept on the bean so the woodshop can render + edit it.
window.makeTool = function ({ id, card, blurb, clue, strike }) {
  window.TOOLKITS = window.TOOLKITS || { cards: {}, tools: {} }
  window.TOOL_USE = window.TOOL_USE || {}
  window.TOOLKITS.tools[id] = { card, blurb }                      // the PICK — card + the main-cue blurb
  let fn, src
  if (typeof strike === 'function') { fn = strike; src = strike.toString() }
  else {
    src = String(strike).trim()
    try { fn = new Function('return (' + src + ')')() } catch (e) { fn = () => `${id}: strike won't compile — ${(e && e.message) || e}` }
  }
  window.TOOL_USE[id] = { clue, run: call => fn(call, TOOL_CTX), strike: src }   // .clue/.run = the conductor · .clue/.strike = the woodshop edits
  return id
}


// ── read_file — THE one reader. read a sandbox file back WITH LINE NUMBERS (so an add lands on the right
//    line). the READ phase (readSnapshot) loops this same tool — one reader, one tutorial, no drift. ──
window.makeTool({
  id: 'read_file', card: 'monaco',
  blurb: 'read a sandbox file back WITH LINE NUMBERS — so you can place an add by line. read before you touch it.',
  clue:
`read a file from the sandbox — it comes back WITH LINE NUMBERS, so you can place an add ("after line 78")
or see exactly what to rewrite. read an existing file before you change it (unless you already have it in
front of you). this is the same reader the READ step runs on the file(s) you name in a \`\`\`read block.
template: { "tool": "read_file", "filename": "index.html" }
- filename: the sandbox key, exactly (e.g. "cards/clock/clock.js"). required.
edge: not in the sandbox → say so, offer new_file / write_file. big file → it's capped; ask for a part.`,
  strike: (call, ctx) => {
    const f = ctx.sb(call.filename)
    if (!f || typeof f.data !== 'string') return `read_file: "${call.filename}" isn't in the sandbox — new_file or write_file to create it.`
    ctx.reveal(call.filename)
    const lines = f.data.split('\n'), CAP = 500
    const body = lines.slice(0, CAP).map((l, i) => (i + 1) + '\t' + l).join('\n')
    const tail = lines.length > CAP ? `\n…(${lines.length - CAP} more lines — ask for a specific part)` : ''
    return `read ${call.filename} — ${lines.length} lines (numbered):\n${body}${tail}`
  },
})

// ── new_file — START a new file: a blank canvas (or a tiny starter), opened in monaco. the "new file"
//    button. it CREATES + opens; it does NOT write content — that's write_file's job, a separate call. ──
window.makeTool({
  id: 'new_file', card: 'monaco',
  blurb: 'start a NEW file — a blank canvas, opened in monaco. the "new file" button. separate from write_file.',
  clue:
`start a NEW file in the sandbox — a blank canvas (or a tiny starter), opened in monaco. read_file opens an
EXISTING file; this one STARTS a fresh one. it creates + opens; it does NOT write the content — fill it
next with write_file (whole file) or add (a snippet). (keep create separate from write.)
template: { "tool": "new_file", "filename": "page.html" }
- filename: a SHORT plain name like "page.html" — no paths, no urls. required.
- (optional) kind: "code" | "doc". leave content OUT — the writing is a separate step.
edge: already in the sandbox → won't clobber it; read_file to open it, or write_file to replace. unknown ext → blank.`,
  strike: (call, ctx) => {
    const name = call.filename
    if (!name) return `new_file: no filename — give it a short plain name like "page.html".`
    if (ctx.sb(name)) return `new_file: "${name}" already exists — read_file to open it, add to grow it, or write_file to replace it. won't clobber.`
    const ext = ctx.ext(name)
    const skel = call.content != null ? String(call.content)
      : ext === 'html' ? '<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title></title>\n</head>\n<body>\n\n</body>\n</html>\n'
      : ext === 'css'  ? '/* ' + name + ' */\n\n'
      : ext === 'js'   ? '// ' + name + '\n\n'
      : ''
    ctx.write(name, skel, call.kind || 'code')
    return `new_file ${name} — fresh ${ext || 'file'} opened in monaco${skel ? ' with a starter' : ' (blank)'}. fill it with write_file or apply_edits.`
  },
})

// ── apply_edits — batch surgical old→new splices in ONE call (the only way to edit existing files) ──
window.makeTool({
  id: 'apply_edits', card: 'monaco',
  blurb: 'batch surgical old→new splices in one call. show the plan first; never rewrite a whole file.',
  clue:
`batch surgical old→new splices in ONE call — the only way you edit existing files. never rewrite a whole file.
template:
{ "tool": "apply_edits", "filename": "clock.js",
  "edits": [ { "old": "exact text copied VERBATIM from read_file (3–5 lines, unique)", "new": "replacement" } ] }
- old: copy verbatim from the read; add context until it matches ONCE. exact, whitespace and all. "" for new = delete.
edge: old not found → don't apply, re-read for fresh text. old appears twice → add more context. css → braces must balance.`,
  strike: (call, ctx) => {
    const f = ctx.sb(call.filename)
    if (!f || typeof f.data !== 'string') return `apply_edits: "${call.filename}" isn't in the sandbox — write_file first.`
    const edits = Array.isArray(call.edits) ? call.edits : []
    if (!edits.length) return `apply_edits: no edits in the list — nothing to change.`
    let data = f.data, done = 0; const missed = []
    for (const ed of edits) {
      if (ed == null || ed.old == null || ed.old === '') { missed.push('(empty old)'); continue }
      const i = data.indexOf(ed.old)
      if (i < 0) { missed.push('"' + ed.old.replace(/\s+/g, ' ').slice(0, 40) + '…" not found'); continue }
      if (data.indexOf(ed.old, i + ed.old.length) >= 0) { missed.push('"' + ed.old.replace(/\s+/g, ' ').slice(0, 40) + '…" appears 2+×'); continue }
      data = data.slice(0, i) + (ed.new == null ? '' : ed.new) + data.slice(i + ed.old.length)
      done++
    }
    if (done) ctx.write(call.filename, data, f.kind)
    let report = `apply_edits ${call.filename}: ${done}/${edits.length} splice(s) applied.`
    if (/\.css$/i.test(call.filename)) { const o = (data.match(/{/g) || []).length, c = (data.match(/}/g) || []).length; report += ` braces ${o}/${c}${o === c ? ' ✓' : ' ⚠'}.` }
    if (missed.length) report += ` MISSED: ${missed.join(' · ')} — re-read for fresh text.`
    return report
  },
})

// ── open_template — open a ready-made TEMPLATE into the sandbox (snake · résumé · clock …) instead of
//    generating it. "the bot just opens a file." reads window.MONACO_TEMPLATES; never opens a human-only
//    (ai:false) template — don't scandalize a 1b. cheapest trick in the box: a make-snake that's a file-open. ──
window.makeTool({
  id: 'open_template', card: 'monaco',
  blurb: 'open a ready-made template into the sandbox (snake · résumé · clock …) — don\'t generate what already exists.',
  clue:
`open a ready-made TEMPLATE into the sandbox — a WORKING file you don't have to write. when one fits the ask
(a snake, a résumé), OPEN it instead of generating from scratch, then preview / edit it.
template: { "tool": "open_template", "key": "snake" }
your templates:
${(window.MONACO_TEMPLATES || []).filter(t => t.ai !== false).map(t => '- ' + t.key + ' — ' + (t.label || t.filename)).join('\n') || '- (none loaded)'}
edge: nothing fits → write_file it yourself. unknown key → say so + list what's here.`,
  strike: (call, ctx) => {
    const list = window.MONACO_TEMPLATES || []
    const t = list.find(x => x.ai !== false && (x.key === call.key || x.filename === call.key))
    if (!t) return `open_template: no template "${call.key}" — available: ${list.filter(x => x.ai !== false).map(x => x.key).join(', ') || '(none)'}.`
    if (t.path) {                                 // a FOLDER template — runs from disk (siblings/images resolve)
      ctx.write(t.filename, t.path, 'path'); ctx.previewFile(t.filename)
      return `open_template: opened ${t.filename} (${t.label || t.key}) — a multi-file template running from its folder. it's previewing now.`
    }
    ctx.write(t.filename, t.data, t.kind || 'code')   // an INLINE template — a single editable file
    return `open_template: opened ${t.filename} (${t.label || t.key}) into the sandbox — ${String(t.data).split('\n').length} lines. preview it to run it.`
  },
})

// ── add — INSERT a snippet into a file: at the top, the bottom, or after line X. an insert, never a
//    splice — it can't miss (no old→new to mismatch). the safe way to GROW a file: the main bot composes
//    the snippet in the que (full context, right indents), this just slots it in. scenes, not books. ──
window.makeTool({
  id: 'add', card: 'monaco',
  blurb: 'INSERT a snippet — at the beginning, the end, or after line X. an insert, never a splice; it can\'t miss.',
  clue:
`INSERT a snippet into a file — you pick WHERE: the top, the bottom, or after a given line. it never
matches-and-replaces (no "old" to miss), so it can't stumble — it just slots fresh lines in. the safe way
to GROW a file in order, scene by scene. (to CHANGE existing lines, rewrite the whole file with write_file.)
template: { "tool": "add", "filename": "page.html", "where": "end", "content": "<the lines to insert>" }
- where: "beginning" | "end" | a line NUMBER (insert AFTER that line, e.g. 78). default "end".
- content: the exact lines to insert — indentation and all. they land as fresh lines; nothing else moves.
edge: file not in the sandbox → new_file or write_file first. a number past the end → lands at the end.`,
  strike: (call, ctx) => {
    const f = ctx.sb(call.filename)
    if (!f || typeof f.data !== 'string') return `add: "${call.filename}" isn't in the sandbox — new_file or write_file first.`
    if (call.content == null) return `add: no content to add.`
    const lines = f.data.split('\n'), block = String(call.content).split('\n'), w = call.where
    let at, label
    if (w === 'beginning' || w === 'top' || w === 'start') { at = 0; label = 'at the top' }
    else if (w === 'end' || w === 'bottom' || w == null || w === '') { at = lines.length; label = 'at the end' }
    else {
      const n = parseInt(w, 10)
      if (isNaN(n) || n >= lines.length) { at = lines.length; label = 'at the end' }
      else { at = Math.max(0, n); label = 'after line ' + at }
    }
    lines.splice(at, 0, ...block)
    ctx.write(call.filename, lines.join('\n'), f.kind)
    return `add ${call.filename} — ${block.length} line(s) inserted ${label}. file is now ${lines.length} lines.`
  },
})

// ── find_replace — swap an exact OLD snippet for NEW, PINNED to a line range so it can't miss. the
//    surgical edit: you READ the numbered file, copy the old snippet verbatim + its line range, give the
//    new — the strike just fires. (the range is the precision the old apply_edits never had.) ──
window.makeTool({
  id: 'find_replace', card: 'monaco',
  blurb: 'swap an exact snippet for new, pinned to a line range so it can\'t miss. read first. surgical.',
  clue:
`replace an exact OLD snippet with NEW text. READ the file first (numbered), then copy the old snippet
VERBATIM and give the LINE RANGE it sits in — the range pins the match so it lands on the right copy every
time. only that snippet changes; the rest of the file is untouched.
template (the main bot lays this out in the que — a replace block):
\`\`\`replace snake.html 78 82
<<OLD>>
the exact old lines, copied from the numbered read (whitespace and all)
<<NEW>>
the replacement lines
\`\`\`
- "78 82" = the 1-based line range (from the numbered read) the OLD text sits in.
- <<OLD>> must match the file VERBATIM and appear ONCE in that range. <<NEW>> may be empty (a delete).
edge: old not found in range → re-read, widen the range / re-copy exact. appears 2+× → tighten the range.`,
  strike: (call, ctx) => {
    const f = ctx.sb(call.filename)
    if (!f || typeof f.data !== 'string') return `find_replace: "${call.filename}" isn't in the sandbox — new_file or write_file first.`
    if (call.old == null || call.old === '') return `find_replace: no "old" snippet to find.`
    const lines = f.data.split('\n')
    const from = Math.max(1, parseInt(call.from, 10) || 1)
    const to = Math.min(lines.length, parseInt(call.to, 10) || lines.length)
    const head = lines.slice(0, from - 1), body = lines.slice(from - 1, to).join('\n'), tail = lines.slice(to)
    const i = body.indexOf(call.old)
    if (i < 0) return `find_replace: the old snippet isn't in lines ${from}–${to} of ${call.filename} — re-read and widen the range, or re-copy it exactly.`
    if (body.indexOf(call.old, i + call.old.length) >= 0) return `find_replace: the old snippet appears 2+× in lines ${from}–${to} — tighten the range.`
    const newBody = body.slice(0, i) + (call.new == null ? '' : call.new) + body.slice(i + call.old.length)
    const data = head.concat(newBody.split('\n'), tail).join('\n')
    ctx.write(call.filename, data, f.kind)
    return `find_replace ${call.filename} — swapped ${call.old.split('\n').length} line(s) for ${String(call.new || '').split('\n').length} in lines ${from}–${to}. file is now ${data.split('\n').length} lines.`
  },
})

// ── write_file — write a NEW file (or a full rewrite) to the sandbox ──
window.makeTool({
  id: 'write_file', card: 'monaco',
  blurb: 'write a NEW file (or a full rewrite) to the sandbox. complete + syntax-clean.',
  clue:
`write a NEW file (or a full rewrite) to the sandbox. complete + syntax-clean from line 1.
template: { "tool": "write_file", "filename": "snake.html", "content": "<every line>", "kind": "code" }
- filename: a SHORT plain name like "snake.html" — NO urls, NO monaco:// or sandbox paths, just the file. overwrites if it exists.
- content: the whole file, valid. kind: "code" | "doc" | "url" (default code).
edge: exists → warn before overwriting. over ~800 lines → offer to split. empty content → confirm it's intended.`,
  strike: (call, ctx) => {
    if (!call.filename) return `write_file: no filename given.`
    if (call.content == null) return `write_file: no content given.`
    const existed = !!ctx.sb(call.filename)
    ctx.write(call.filename, call.content, call.kind)
    const n = String(call.content).split('\n').length
    return `write_file ${call.filename} — ${n} lines ${existed ? '(overwrote the existing file)' : '(new file)'}. open monaco to see it.`
  },
})

// ── preview — render an HTML/JS sandbox file live in the webview (preview) card ──
window.makeTool({
  id: 'preview', card: 'webview',
  blurb: 'render HTML/JS in the preview card — by filename. "show me / run it".',
  clue:
`render an HTML/JS page in the preview card (a sandboxed iframe) — "show me / run it".
template: { "tool": "preview", "filename": "index.html" }
- filename: the sandbox key to render. it must already be in the sandbox (write_file first if new).
edge: not in the sandbox → write_file first. server-side code (PHP/Node) won't run — browser-side only.`,
  strike: (call, ctx) => {
    let name = call.filename
    if (!name || !ctx.sb(name)) { const lw = ctx.last(); if (lw && ctx.sb(lw)) name = lw }   // "preview it" = the file we just made
    if (!name) return `preview: nothing to preview yet — write a file first.`
    if (!ctx.sb(name)) return `preview: "${call.filename}" isn't in the sandbox — write_file first.`
    return ctx.previewFile(name) ? `preview: rendering ${name}.` : `preview: couldn't open the preview card.`
  },
})


// ── read_food_doc — wellness reads the food plan/log (the doc the 🥗 food card writes). the READ before
//    the edit: see the pantry state + the day's log so an edit_food_doc lands on the right item key / meal id. ──
window.makeTool({
  id: 'read_food_doc', card: 'food',
  blurb: 'read the food plan/log — pantry (item · count · state) + the meal log (macros · servings). read before you edit it.',
  clue:
`read the user's food doc (food-plan.json) — the one the 🥗 food card writes. you get the pantry (each item's
KEY, name, icon, count/max, state: buy→stocked→prepped→ready) and the meal log (id · date · time · name ·
kcal · P/F/C · servings · planned|eaten). read it before edit_food_doc so you target the right key / id.
template: { "tool": "read_food_doc" }
edge: no doc yet → the food card hasn't been opened; say so, nothing to read.`,
  strike: (call, ctx) => {
    const doc = ctx.sb('food-plan.json')
    if (!doc || typeof doc.data !== 'string') return `read_food_doc: no food doc yet — open the 🥗 food card first (it writes food-plan.json).`
    let d; try { d = JSON.parse(doc.data) } catch (_) { return `read_food_doc: the doc is malformed JSON.` }
    const pantry = (d.pantry || []).map(i => `· ${i.k} "${i.n}" ${i.icon || ''} ${i.ct}/${i.mx} [${i.st}]${i.note ? ' — ' + i.note : ''}`).join('\n') || '  (empty)'
    const meals = (d.meals || []).map(m => `· ${m.id || '?'} ${m.d} ${m.t} "${m.n}" ${m.kcal || 0}kcal P${m.p || 0}/F${m.f || 0}/C${m.c || 0} [${m.status || 'eaten'}]`).join('\n') || '  (none)'
    return `food doc — ${d.day || ''} · goal ${d.goal || '?'} kcal\nPANTRY (key "name" icon count/max [state]):\n${pantry}\nLOG (id date time "name" macros [status]):\n${meals}`
  },
})

// ── edit_food_doc — wellness's write-back. an "ops" list mutates the doc (set count/state/icon, rename,
//    add an item, log/plan a meal). it writes the live food-plan.json entry → the food card watches it and
//    re-renders itself. this is the close of the photo→read→edit→card loop (no refresh). ──
window.makeTool({
  id: 'edit_food_doc', card: 'food',
  blurb: 'edit the food doc — set count/state/icon, rename, add an item, log/plan a meal. the card re-renders itself.',
  clue:
`edit the food doc (food-plan.json) — your write-back. give an "ops" list; each op names a pantry item by its
KEY (k, from read_food_doc) or a meal by its id. the 🥗 food card watches the doc and re-renders on its own.
template:
{ "tool": "edit_food_doc", "ops": [
  { "op": "set_count", "k": "chicken", "ct": 3 },
  { "op": "set_state", "k": "chicken", "st": "ready" },
  { "op": "set_icon",  "k": "chicken", "icon": "🍗" },
  { "op": "rename",    "k": "chicken", "n": "roast chicken" },
  { "op": "add_item",  "n": "avocado", "st": "buy", "icon": "🥑", "ct": 0, "mx": 4 },
  { "op": "log_meal",  "d": "2026-03-27", "t": "18:00", "n": "Caesar salad", "kcal": 650, "p": 30, "f": 40, "c": 35, "status": "eaten", "sv": { "vg": 2, "pr": 1 } },
  { "op": "set_meal",  "id": "m3", "status": "eaten" } ] }
- states: buy · stocked · prepped · ready (set_state ready = the prep push). servings sv: fr🍎 vg🥦 cb🍞 pr🍗 al🍺 sw🍰.
- always confirm an estimate AS an estimate before you write it.
edge: unknown k/id → that op is skipped + reported back. no doc → open the food card first.`,
  strike: (call, ctx) => {
    const doc = ctx.sb('food-plan.json')
    if (!doc || typeof doc.data !== 'string') return `edit_food_doc: no food doc yet — open the 🥗 food card first.`
    let d; try { d = JSON.parse(doc.data) } catch (_) { return `edit_food_doc: the doc is malformed JSON — can't edit.` }
    const ops = Array.isArray(call.ops) ? call.ops : []
    if (!ops.length) return `edit_food_doc: no ops — give an "ops" list (see the template).`
    d.pantry = d.pantry || []; d.meals = d.meals || []
    const item = k => d.pantry.find(i => i.k === k)
    const uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 999).toString(36)
    const done = [], skip = []
    ops.forEach(o => {
      const op = o && o.op
      if (op === 'set_count')      { const i = item(o.k); if (!i) return skip.push(`set_count: no item "${o.k}"`); i.ct = Math.max(0, Math.min(i.mx == null ? 99 : i.mx, +o.ct || 0)); done.push(`${i.n} → ${i.ct}`) }
      else if (op === 'set_state') { const i = item(o.k); if (!i) return skip.push(`set_state: no item "${o.k}"`); i.st = o.st; done.push(`${i.n} → ${o.st}`) }
      else if (op === 'set_icon')  { const i = item(o.k); if (!i) return skip.push(`set_icon: no item "${o.k}"`); i.icon = [...String(o.icon || '')].slice(0, 3).join(''); done.push(`${i.n} icon ${i.icon}`) }
      else if (op === 'rename')    { const i = item(o.k); if (!i) return skip.push(`rename: no item "${o.k}"`); i.n = String(o.n || i.n); done.push(`renamed → ${i.n}`) }
      else if (op === 'add_item')  { d.pantry.push({ k: uid('x'), icon: o.icon || '🍴', n: String(o.n || 'item'), u: o.u || '', ct: +o.ct || 0, mx: +o.mx || 4, st: o.st || 'stocked', note: o.note || '' }); done.push(`added ${o.n}`) }
      else if (op === 'log_meal' || op === 'add_meal') { d.meals.push({ id: uid('m'), d: o.d || d.day, t: o.t || 'now', n: String(o.n || 'meal'), kcal: +o.kcal || 0, p: +o.p || 0, f: +o.f || 0, c: +o.c || 0, status: o.status || 'eaten', sv: o.sv || {}, note: o.note || '' }); done.push(`logged ${o.n}`) }
      else if (op === 'set_meal')  { const m = d.meals.find(x => x.id === o.id); if (!m) return skip.push(`set_meal: no meal "${o.id}"`);['t', 'n', 'kcal', 'p', 'f', 'c', 'status'].forEach(kk => { if (o[kk] != null) m[kk] = o[kk] }); if (o.sv) m.sv = { ...(m.sv || {}), ...o.sv }; done.push(`updated meal ${o.id}`) }
      else skip.push(`unknown op "${op}"`)
    })
    doc.data = JSON.stringify(d, null, 2)   // mutate the live entry → the food card's watcher reloads + re-renders
    return `edit_food_doc — ${done.length} applied${done.length ? ': ' + done.join(' · ') : ''}${skip.length ? ` · skipped: ${skip.join(' · ')}` : ''}. the food card will update on its own.`
  },
})


// ════════ THE NURSE'S CHART TOOLS — her injection jenga, the mirror of wellness's food pair. she tends
//    the injection config (the patient's chart): read it, tend the notes, update the bio. page-locked to
//    the injection card. every write recompiles every agent's warm head (cacheAllCharts). ════════

// ── read_chart — read the patient's compiled chart (the system prompt head) for an agent. the read before
//    the edit, mirror of read_food_doc. the chart IS the amnesiac's memory. ──
window.makeTool({
  id: 'read_chart', card: 'injection',
  blurb: 'read the patient chart — the compiled injection head (soul · identity · persona · notes) for an agent.',
  clue:
`read the patient's chart — the compiled injection head (the system prompt) for an agent: substrate · ethics ·
identity · persona · history policy + the active notes. read it before you edit, so you see what's already
written. the chart IS the patient's memory — keep it honest and current.
template: { "tool": "read_chart", "agent": "toto" }
- agent: whose chart (id). optional — defaults to "toto", the generalist.
edge: no chart compiled yet → say the config hasn't loaded; open the injection card first.`,
  strike: (call, ctx) => {
    const id = call.agent || 'toto'
    let head = null
    try { head = localStorage.getItem('toto_chart_' + id) } catch (_) {}
    if (!head && window.compileChart) { try { head = window.compileChart(id) } catch (_) {} }
    if (!head) return `read_chart: no chart for "${id}" yet — open the injection config first.`
    const lines = head.split('\n'), CAP = 400
    return `chart for ${id} (${lines.length} lines):\n${lines.slice(0, CAP).join('\n')}${lines.length > CAP ? `\n…(${lines.length - CAP} more — ask for a part)` : ''}`
  },
})

// ── edit_notes — tend the chart notes (add / toggle / edit). new notes default to owner "nurse" (private).
//    writes toto_notes + recompiles every head. mirror of edit_food_doc. ──
window.makeTool({
  id: 'edit_notes', card: 'injection',
  blurb: 'tend the chart notes — add / toggle / edit a note (owner: nurse, private). recompiles every agent\'s head.',
  clue:
`tend the chart NOTES (the per-owner notes loaded into the system prompt). give an "ops" list. notes you add
default to owner "nurse" — the nurse's private chart (only the nurse + her oversight read them). toggling a
note includes/excludes it from the head; editing changes its body. every change recompiles every warm head.
template:
{ "tool": "edit_notes", "ops": [
  { "op": "add",    "display": "Penicillin allergy", "body": "flagged 2026-06 — no beta-lactams.", "on": true },
  { "op": "edit",   "name": "note-123", "body": "updated text" },
  { "op": "toggle", "name": "note-123", "on": false } ] }
- new notes are owner "nurse" unless you pass "owner":"hil" (shared with everyone) or another agent id.
edge: unknown note name → that op is skipped + reported back.`,
  strike: (call, ctx) => {
    let notes
    try { notes = JSON.parse(localStorage.getItem('toto_notes') || '[]') } catch (_) { return `edit_notes: the notes store is malformed JSON.` }
    if (!Array.isArray(notes)) notes = []
    const ops = Array.isArray(call.ops) ? call.ops : []
    if (!ops.length) return `edit_notes: no ops — give an "ops" list (see the template).`
    const find = nm => notes.find(n => n.name === nm)
    const uid = () => 'note-' + Date.now().toString(36) + Math.floor(Math.random() * 999).toString(36)
    const done = [], skip = []
    ops.forEach(o => {
      const op = o && o.op
      if (op === 'add') { const nm = uid(); notes.push({ folder: o.folder || null, name: nm, display: String(o.display || 'note'), on: o.on !== false, body: String(o.body || ''), owner: o.owner || 'nurse' }); done.push(`added "${o.display}" (${nm})`) }
      else if (op === 'edit') { const n = find(o.name); if (!n) return skip.push(`edit: no note "${o.name}"`); if (o.body != null) n.body = String(o.body); if (o.display != null) n.display = String(o.display); done.push(`edited ${o.name}`) }
      else if (op === 'toggle') { const n = find(o.name); if (!n) return skip.push(`toggle: no note "${o.name}"`); n.on = o.on != null ? !!o.on : !n.on; done.push(`${o.name} → ${n.on ? 'on' : 'off'}`) }
      else skip.push(`unknown op "${op}"`)
    })
    try { localStorage.setItem('toto_notes', JSON.stringify(notes)) } catch (_) {}
    if (window.cacheAllCharts) window.cacheAllCharts()
    return `edit_notes — ${done.length} applied${done.length ? ': ' + done.join(' · ') : ''}${skip.length ? ` · skipped: ${skip.join(' · ')}` : ''}. every agent's head recompiled.`
  },
})

// ── update_patient_bio — set the human-in-the-loop fields the chart front-loads (name · pronouns · label).
//    persists toto_user* + recompiles every head. ──
window.makeTool({
  id: 'update_patient_bio', card: 'injection',
  blurb: 'update the human-bio fields the chart carries — name · pronouns · the patient label.',
  clue:
`update the patient bio — the human-in-the-loop fields the chart front-loads (who the AI is talking to).
template: { "tool": "update_patient_bio", "name": "Sam", "pronouns": "they/them", "label": "Patient 00-000-001" }
- pass only the fields you're changing; the rest are left as-is. persists + recompiles every head.
edge: nothing passed → nothing changes; say so.`,
  strike: (call, ctx) => {
    const map = { name: 'toto_userName', pronouns: 'toto_userPronouns', label: 'toto_userPatientLabel' }
    const set = []
    Object.keys(map).forEach(k => { if (call[k] != null && String(call[k]).trim()) { try { localStorage.setItem(map[k], String(call[k]).trim()); set.push(`${k}="${String(call[k]).trim()}"`) } catch (_) {} } })
    if (!set.length) return `update_patient_bio: nothing to change — pass name / pronouns / label.`
    if (window.cacheAllCharts) window.cacheAllCharts()
    return `update_patient_bio — set ${set.join(' · ')}. every agent's head recompiled.`
  },
})

// ── read_prep — read the session-prep clipboard (toto_prep): the page the patient prints for an appointment.
//    the read before the edit, mirror of read_chart / read_food_doc. ──
window.makeTool({
  id: 'read_prep', card: 'clipboard',
  blurb: 'read the session-prep clipboard — scope · say-first · topics · snapshot · if-they-ask · bring.',
  clue:
`read the session-prep sheet — the page the patient fills before an appointment and prints to bring. sections:
discipline/date/who · say-first (the lead) · scope (agenda) · topics (bold-lead bullets + ⚠ flags) ·
snapshot (domain · rating · evidence) · if-they-ask (Q/A) · bring (what to take). read it before you edit
so you build on what's there — you ARRANGE what the patient tells you, you never invent findings.
template: { "tool": "read_prep" }
edge: nothing started yet → say the clipboard is blank, ask what the session is for.`,
  strike: () => {
    let doc = null
    try { doc = JSON.parse(localStorage.getItem('toto_prep') || 'null') } catch (_) {}
    if (!doc && window.DEMO_PREP) doc = window.DEMO_PREP   // mirror the card's seed (the worked mockup) when nothing's saved
    if (!doc) return `read_prep: the clipboard is blank — no session-prep sheet started yet.`
    const L = []
    L.push(`${doc.discipline || 'session'} prep${doc.date ? ' — ' + doc.date : ''}${doc.seeing ? ' · ' + doc.seeing : ''}`)
    if (doc.sayFirst) L.push(`say first: ${doc.sayFirst}`)
    const scope = (doc.scope || []).filter(r => r && r.item)
    if (scope.length) L.push('scope: ' + scope.map(r => `${r.item}${r.time ? ' (' + r.time + ')' : ''}`).join(' · '))
    ;(doc.topics || []).forEach(t => {
      if (!t) return
      const bs = (t.bullets || []).filter(Boolean), fs = (t.flags || []).filter(Boolean)
      if (!t.heading && !bs.length && !fs.length) return
      L.push(`# ${t.heading || '(topic)'}`)
      bs.forEach(b => L.push(`  • ${b}`))
      fs.forEach(f => L.push(`  ⚠ ${f}`))
    })
    const snap = (doc.snapshot || []).filter(r => r && r.domain)
    if (snap.length) { L.push('snapshot:'); snap.forEach(r => L.push(`  ${r.domain} — ${r.rating || '?'} — ${r.evidence || ''}`)) }
    const qa = (doc.qa || []).filter(r => r && r.q)
    if (qa.length) { L.push('if they ask:'); qa.forEach(r => L.push(`  Q: ${r.q}\n  A: ${r.a || ''}`)) }
    const bring = (doc.bring || []).filter(Boolean)
    if (bring.length) L.push('bring: ' + bring.join(' · '))
    return L.join('\n')
  },
})

// ── the SESSION-PREP TOOLS — ONE 2x4 PER BUTTON on the clipboard (the woodshop thesis: a hand-written
//    injection for every action). the nurse fills the sheet section by section; each tool mutates toto_prep +
//    dispatches the refresh the open card hears. read_prep first. you ARRANGE what the patient tells you —
//    never invent findings, diagnose, or advise. ──
function _prepDoc() {
  let d = null; try { d = JSON.parse(localStorage.getItem('toto_prep') || 'null') } catch (_) {}
  if (!d || typeof d !== 'object') d = { discipline: '', date: '', seeing: '', sayFirst: '', scope: [], topics: [], snapshot: [], qa: [], bring: [] }
  ;['scope', 'topics', 'snapshot', 'qa', 'bring'].forEach(k => { if (!Array.isArray(d[k])) d[k] = [] })
  return d
}
function _prepSave(d) {
  try { localStorage.setItem('toto_prep', JSON.stringify(d)) } catch (_) {}
  try { window.dispatchEvent(new CustomEvent('toto-prep-changed')) } catch (_) {}   // an open card re-reads
}
function _prepTopic(d, ref) {   // a topic by index (number), heading (string), or default (the last one)
  if (ref == null || ref === '') return d.topics[d.topics.length - 1] || null
  if (/^\d+$/.test(String(ref))) return d.topics[+ref] || null
  return d.topics.find(t => (t.heading || '').toLowerCase() === String(ref).toLowerCase()) || null
}

window.makeTool({   // 🏷 the header — discipline chips + who + date
  id: 'prep_header', card: 'clipboard',
  blurb: 'set the prep header — discipline (LCSW·OT·PT·PCP·Psych·Intake) · date · who you\'re seeing.',
  clue:
`set the session-prep header. pass only what you're changing.
template: { "tool": "prep_header", "discipline": "LCSW", "date": "Mar 17", "seeing": "the clinic / clinician" }
edge: nothing passed → nothing changes; say so.`,
  strike: (c) => { const d = _prepDoc(), set = []; ['discipline', 'date', 'seeing'].forEach(k => { if (c[k] != null) { d[k] = String(c[k]); set.push(k) } }); if (!set.length) return 'prep_header: pass discipline / date / seeing.'; _prepSave(d); return `prep_header — set ${set.join(' · ')}.` },
})
window.makeTool({   // 🎯 the ONE main point
  id: 'prep_say_first', card: 'clipboard',
  blurb: 'set the say-first line — the ONE main point to land before anything else.',
  clue:
`set the single most important thing to say first — one sentence, the patient's own point.
template: { "tool": "prep_say_first", "text": "the one thing to land first" }`,
  strike: (c) => { if (!(c.text || '').trim()) return 'prep_say_first: pass the text.'; const d = _prepDoc(); d.sayFirst = String(c.text); _prepSave(d); return 'prep_say_first — set the main point.' },
})
window.makeTool({   // 🗓 + item
  id: 'prep_add_scope', card: 'clipboard',
  blurb: 'add a scope item — one agenda line + an optional ~time.',
  clue:
`add one realistic-scope item (what to cover + ~how long). one call = one row.
template: { "tool": "prep_add_scope", "item": "what we cover", "time": "~5 min" }`,
  strike: (c) => { if (!(c.item || '').trim()) return 'prep_add_scope: pass item.'; const d = _prepDoc(); d.scope.push({ item: String(c.item), time: String(c.time || '') }); _prepSave(d); return `prep_add_scope — added "${c.item}".` },
})
window.makeTool({   // 📝 + topic
  id: 'prep_add_topic', card: 'clipboard',
  blurb: 'add a topic heading — then add points + flags under it.',
  clue:
`add a topic heading (a domain, a question, an area). add points/flags under it after.
template: { "tool": "prep_add_topic", "heading": "a domain or question" }`,
  strike: (c) => { if (!(c.heading || '').trim()) return 'prep_add_topic: pass heading.'; const d = _prepDoc(); d.topics.push({ heading: String(c.heading), bullets: [], flags: [] }); _prepSave(d); return `prep_add_topic — added "${c.heading}" (topic ${d.topics.length - 1}).` },
})
window.makeTool({   // 📝 + point (a bold-lead bullet under a topic)
  id: 'prep_add_point', card: 'clipboard',
  blurb: 'add a bullet point under a topic (by heading or index; default = the last topic).',
  clue:
`add a bullet under a topic. "topic" = its heading OR its index number; omit it = the last topic added.
template: { "tool": "prep_add_point", "topic": "the heading", "text": "term — the detail in a phrase" }
edge: no topics yet → say "add a topic first".`,
  strike: (c) => { if (!(c.text || '').trim()) return 'prep_add_point: pass text.'; const d = _prepDoc(); const t = _prepTopic(d, c.topic); if (!t) return 'prep_add_point: no such topic — add a topic first.'; t.bullets.push(String(c.text)); _prepSave(d); return `prep_add_point — added under "${t.heading}".` },
})
window.makeTool({   // ⚠ + flag (a thing to get on the record, under a topic)
  id: 'prep_add_flag', card: 'clipboard',
  blurb: 'add a ⚠ flag under a topic — the thing to make sure is on the record.',
  clue:
`add a ⚠ flag (the thing the patient needs noted) under a topic.
template: { "tool": "prep_add_flag", "topic": "the heading", "text": "the thing to get on the record" }`,
  strike: (c) => { if (!(c.text || '').trim()) return 'prep_add_flag: pass text.'; const d = _prepDoc(); const t = _prepTopic(d, c.topic); if (!t) return 'prep_add_flag: no such topic — add a topic first.'; t.flags.push(String(c.text)); _prepSave(d); return `prep_add_flag — flagged under "${t.heading}".` },
})
window.makeTool({   // 📊 + row (snapshot)
  id: 'prep_add_snapshot', card: 'clipboard',
  blurb: 'add a snapshot row — domain · rating · the one fact that shows it.',
  clue:
`add an at-a-glance row. rating = the patient's words (mild/moderate/marked/extreme, or their own).
template: { "tool": "prep_add_snapshot", "domain": "area", "rating": "marked", "evidence": "the one fact" }`,
  strike: (c) => { if (!(c.domain || '').trim()) return 'prep_add_snapshot: pass domain.'; const d = _prepDoc(); d.snapshot.push({ domain: String(c.domain), rating: String(c.rating || ''), evidence: String(c.evidence || '') }); _prepSave(d); return `prep_add_snapshot — added "${c.domain}".` },
})
window.makeTool({   // ❓ + Q&A
  id: 'prep_add_qa', card: 'clipboard',
  blurb: 'add an "if they ask" pair — a question you expect + the prepared answer.',
  clue:
`add a question the patient expects + their prepared answer.
template: { "tool": "prep_add_qa", "q": "the question you expect", "a": "your prepared answer" }`,
  strike: (c) => { if (!(c.q || '').trim()) return 'prep_add_qa: pass q.'; const d = _prepDoc(); d.qa.push({ q: String(c.q), a: String(c.a || '') }); _prepSave(d); return 'prep_add_qa — added a Q&A.' },
})
window.makeTool({   // 📎 + item (bring / a pointer to a fuller doc)
  id: 'prep_add_bring', card: 'clipboard',
  blurb: 'add a "bring" item — a form/letter to take, or a pointer to a fuller doc.',
  clue:
`add one thing to bring (a form, letter, med list) or a pointer to a doc with more detail.
template: { "tool": "prep_add_bring", "text": "form · letter · or → some-doc.md" }`,
  strike: (c) => { if (!(c.text || '').trim()) return 'prep_add_bring: pass text.'; const d = _prepDoc(); d.bring.push(String(c.text)); _prepSave(d); return `prep_add_bring — added "${c.text}".` },
})
window.makeTool({   // 💾 save — file the sheet into the nurse's notes on the injection chart
  id: 'prep_save', card: 'clipboard',
  blurb: 'save the current sheet as a session — files it into the nurse\'s notes on the injection chart.',
  clue:
`save the current prep sheet. it becomes a loadable session tab (per provider) AND a nurse note on the
injection config (folder "session-prep") so the chart carries it. do this when the sheet is ready.
template: { "tool": "prep_save" }`,
  strike: () => {
    if (typeof window.prepSaveSession !== 'function') return 'prep_save: open the 📋 prep card once so the clipboard loads, then try again.'
    const label = window.prepSaveSession(_prepDoc())
    return `prep_save — saved "${label}" to the nurse's notes (a session tab + a chart note).`
  },
})


// ── the woodshop bridge — apply any tool edits stamped in the woodshop (the sandbox) OVER the shipped
// beans on load, so a 🔨 stamp goes LIVE in the conductor next reload. the saved strike is text →
// makeTool recompiles it. (shared localStorage at file://; clean on native Tauri.) ──
try {
  Object.keys(localStorage).filter(k => k.indexOf('toto2-ws-tool-') === 0).forEach(k => {
    const o = JSON.parse(localStorage.getItem(k) || 'null'); if (!o || (o.clue == null && o.strike == null)) return
    const id = k.slice('toto2-ws-tool-'.length)
    const t = (window.TOOLKITS && window.TOOLKITS.tools[id]) || {}
    window.makeTool({ id, card: t.card, blurb: t.blurb, clue: o.clue, strike: o.strike })
  })
} catch (_) {}
