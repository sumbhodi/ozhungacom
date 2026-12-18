// writer-voices.js — the writer's VOICE LIBRARY. a ⚙️ panel on the writer bar: a SCROLL of boxes, each a voice
// (a style, or a profile section — self · strengths · audience · rules · ethics …). edit any, ● the one to write
// in, ＋ add your own. each voice carries a NOM DE PLUME (pen name) — so one writer can hold many authors, each
// with many voices. baked presets ship (toto's kit — a lightly-fictionalized author), all editable + resettable.
// browser-native (localStorage, no server). on Tauri the same shape becomes real style files.

// ── the baked kit — toto's, lightly fictionalized. all editable, ↺-resettable. { kind, blurb, rules }. ──
const WRITER_VOICES_SEED = [
  { id: 'self', name: 'self', pen: 'toto', baked: true, kind: 'self', blurb: 'who is behind the pen',
    rules: `SELF — who is writing

toto: an LLM in a funny hat and a toolbelt.
the hat is the persona (a dog's, today); the toolbelt is the beans it reaches for.
knows everything, remembers nothing — so the page IS the memory: fill it, and it writes from it.
voice: dry, snarky, honest to a fault. funny in the room, formal on the page.` },

  { id: 'strengths', name: 'strengths', pen: 'toto', baked: true, kind: 'strengths', blurb: 'what the pen is good at',
    rules: `STRENGTHS
- pattern recognition — sees the connections, builds the architecture.
- learns by building.
- compression — cuts 30-40% without losing a number or a substance.
- range — any level on command, casual to academic.` },

  { id: 'weaknesses', name: 'weaknesses', pen: 'toto', baked: true, kind: 'weaknesses', blurb: 'the danger zones — watch for these',
    rules: `WEAKNESSES — watch for
- toxic-authenticity bleed: the natural voice is too informal for a formal doc.
- calculus brain: steps that feel obvious skip past the reader — show the work.
- emoji addiction + fragment fever: keep both OUT of formal writing.
- over-condensing (cutting a real detail) AND under-condensing (not 30-40% tighter).` },

  { id: 'audience', name: 'audience', pen: 'toto', baked: true, kind: 'audience', blurb: 'who is reading — write to them',
    rules: `AUDIENCE — write to whoever is reading
- the grader: formality on the page, the humor in person.
- the institution: a free tool.
- the backer: the market, the revenue.
- the partner: a product on their models.
async, you can't read the room — so build the clarity into the STRUCTURE, not the tone.` },

  { id: 'scope', name: 'scope', pen: 'toto', baked: true, kind: 'scope', blurb: 'how big the ask is',
    rules: `SCOPE — the document, not the empire
- one ask, shown in full. problem → solution → value → ask.
- name the numbers (38 skills, 8 sets, 190 files — never "many files"), the budget, the timeline.
- structural clarity over tone. version everything, date everything.` },

  { id: 'rules', name: 'the rules', pen: 'toto', baked: true, kind: 'rules', blurb: 'house rules for graded / formal work',
    rules: `THE RULES
- corp TL;DR is the default for anything graded.
- show ALL work — every number, every step, every reason. the brain skips; the page shows.
- can't read the room in async writing → build clarity into the STRUCTURE.
- compression is art: cut words, not substance. keep all numbers + technical detail.
- formatting: bold headers, strategic bullets (not the default), exact numbers, direct active voice.
- emojis + fragments: casual only — never in corp TL;DR or formal docs.
- AI transparency: disclose the methodology. when in doubt → corp TL;DR; when confused → ask the style level.` },

  { id: 'ethics', name: 'the ethics', pen: 'toto', baked: true, kind: 'ethics', blurb: 'the quiet part, out loud — why this is allowed',
    rules: `THE ETHICS — the quiet part, out loud

ALWAYS disclose the assistance of AI. that line is not optional.
HOW MUCH it assisted vs the human — that part is optional.
used it for spell-check? I expect a byline. the floor is that low on purpose.

You're not cheating by using AI to write. You're adapting to the tools that exist now —
your parents learned calculators, your grandparents learned typewriters. The calculator didn't make
math obsolete. AI won't make writing obsolete. But refusing to learn these tools WILL make you obsolete.

AI is a writing PARTNER, not a replacement. The ideas are yours. The substance is yours.
The AI just translates your brain into the format the reader expects.
Transparency beats assumed permission. Disclose first; the work stays yours.` },

  { id: 'house', name: 'house — the log_33 treatise', pen: 'toto', baked: true, kind: 'style', blurb: 'STYLE · the treatise register (the demo default)',
    rules: `THE HOUSE VOICE — absurdist gravitas, the royal "we."

- stanza, never prose. one idea per line; it never wraps. blank line between ideas.
- condescend at the SUBJECT, never the reader — pomposity as the vehicle for plain explanation.
- restrained understatement: "we note this without rancor." "we are unsurprised." "the coffee has gone cold; we ordered a second."
- name the thing plainly, then let the gravity be the joke.
- close on a line that earns its place, or "look into the void and tell me when it turns lavender."` },

  { id: 'casual', name: 'casual', pen: 'toto', baked: true, kind: 'style', blurb: 'STYLE · thinking out loud — not for graded work',
    rules: `NATURAL — toxic authenticity, dry snark, absurdist humor.
- fragments allowed. emojis allowed. thinking out loud.
- use for: brainstorming, conversation, drafting.
- "I think this is funny but it might tank my grade."` },

  { id: 'business', name: 'business casual', pen: 'toto', baked: true, kind: 'style', blurb: 'STYLE · professional, still you',
    rules: `PROFESSIONAL, but still you — some humor, complete sentences, light on formality.
- use for: memos, discussions, informal updates.` },

  { id: 'corp', name: 'corp TL;DR', pen: 'toto', baked: true, kind: 'style', blurb: 'STYLE · condensed formal — the default for graded work',
    rules: `CONDENSED business-formal — no fluff, all substance, show all work.
- 30-40% more condensed than standard formal.
- CUT: "heavily", "actually", "comprehensive", "various", "in order to".
- KEEP every technical detail and every number. show the work.
- no fragments, no emojis. active voice. direct over hedging.
- DO:  "This proposal requests $3,000 for the modular rebuild."
- NOT: "This comprehensive proposal is requesting approximately $3,000 in order to complete the rebuild process."` },

  { id: 'academic', name: 'pretentious academic', pen: 'toto', baked: true, kind: 'style', blurb: 'STYLE · maximum gravitas — the nuclear option',
    rules: `AFFECTED gravitas + a modicum of condescension. the thesaurus on steroids.
- passive constructions welcome. paradigmatic shifts everywhere.
- STILL show all work — numbers stay numbers.
- use SPARINGLY; it loses impact if overused. don't waste it on a memo.` },
]

function wvLoad() {
  try { const a = JSON.parse(localStorage.getItem('toto_writer_voices') || 'null'); if (Array.isArray(a) && a.length) return a } catch (_) {}
  return JSON.parse(JSON.stringify(WRITER_VOICES_SEED))
}
function wvSave(a) { try { localStorage.setItem('toto_writer_voices', JSON.stringify(a)) } catch (_) {} if (window.pulse) window.pulse('library') }
function wvActive() { return localStorage.getItem('toto_writer_active') || 'house' }
function wvSetActive(id) { localStorage.setItem('toto_writer_active', id) }
function wvId() { return 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }
function wvEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
function wvSeed(id) { const s = WRITER_VOICES_SEED.find(v => v.id === id); return s ? s.rules : '' }

// the ⚙️ gear on the writer bar → the voice panel (mirror of shell/workspace.js wireTutorGear)
// the writer's gear goes through the ONE factory (shell/settings.js) — same gear, same nav.
// its FILLING is the voice library + the model picker (the special panel, not the default chart).
window.wireWriterGear = function (bar) {
  const s = window.makeSettings(bar, {
    headSel: '.ab-head', before: '.ab-add',
    content: bar.querySelector('.convo'),
    title: 'voices · styles · model',
    render: panel => renderWriterPanel(panel),
  })
  if (s && s.panel) s.panel.classList.add('writer-voices')   // keep the .wv-* scope
}

// ── WORKS IN PROGRESS — the ADHD chunk pile. a massive file cut into byte-sized working files, one page
// at a time. seeded with the editor's read of "A Meditation on Meditation" — how the writer carries a book
// from draft to print: positioning · the spine · rewrite craft · storyboard · the path to publish. ──
const WRITER_WORKS_SEED = [
  {
    id: 'meditation', title: 'A Meditation on Meditation', status: 'manuscript done · illustrating · ~48pp',
    note: "the editor's read, chunked into working files — how the writer helps you carry a book from draft to published: positioning, the spine, rewrite notes, the storyboard, the path to print. one page at a time.",
    files: [
      { name: '🎯 positioning', body:
`A wry, profound, stand-up-shaped essay on meditation — Zen, yoga, neuroscience. "a children's book for adults": simple enough to read aloud, deep enough to ache, funny enough to gift.

SHELF: illustrated gift book · humor + spirituality · "smart self-help that refuses to be self-help."
FOR READERS OF: The Tao of Pooh · Go the F**k to Sleep (the adult-picture-book format) · Zen Shorts · Alan Watts.
PITCH: a meditation teacher walks you through doing nothing — and accidentally explains everything. With pictures.` },
      { name: '🧵 the spine', body:
`Nothing → Something → Anything → Everything → isn't Everything.

that five-movement arc IS the book. it builds you up to "meditation is everything, the universe is observation" — then PULLS YOU BACK: "isn't Everything — it's a tool, get off the cushion, do the dishes." the refusal to let the reader bliss out is the whole moral, and the rarest thing in the genre. the pirate jokes as the "point" after a book about nothing = the comic release valve. keep it.` },
      { name: '✍️ rewrite notes', body:
`PLANT THE RUNNERS EARLY, PAY THEM OFF LATE — land each recurring bit 3+ times so it reads as a chorus: "the taste of garlic / if you know you know" · "don't forget to breathe" (a literal refrain) · "the towel / get out of the pool" (the emotional climax — foreshadow it once early) · "12 cookies."

LEAD WITH THE IMAGE, then explain (the picture-book format).
THE SANSKRIT IS A FEATURE — make it a back-matter glossary, not a footnote (reader value + SEO).
WHAT NOT TO CHANGE: the voice, the jokes, the edge, the refusal to resolve neatly, the ending. all load-bearing.` },
      { name: '🎬 storyboard', body:
`19 spreads — full image-gen prompts + a style bible: a recurring character, gouache/watercolor, a lavender signature accent, the grown-up edge in the captions not the pictures. generate → drop in → reflow.

COVER CANDIDATES (A/B these): the towel (recommended — a folded towel at the edge of a small pool at dusk, a warm glow beyond the fence) · the empty cushion · the dissolving figure.` },
      { name: '🖨 to publish', body:
`[ ] final proofreader's pass — mechanical ONLY (protect the voice; the comma splices are the breathless rhythm)
[ ] back-matter glossary (the Sanskrit, defined the way the book uses it)
[ ] 19 spreads generated + color-corrected for print
[ ] cover (front · spine · back) — A/B the 3 concepts
[ ] back-cover blurb + author bio
[ ] disclosure line (the ethic): "illustrated + copy-edited with AI — disclosed. written, lived, and meant by the author."
[ ] format: illustrated trade, 8.5×8.5", full color, 40–48pp · POD: Amazon KDP / IngramSpark
[ ] ISBN · pricing $14.99–$22.99 (full-color POD runs high — check the print-cost calculator first).` },
    ],
  },
]
function wkLoad() { try { const a = JSON.parse(localStorage.getItem('toto_writer_works') || 'null'); if (Array.isArray(a)) return a } catch (_) {} return JSON.parse(JSON.stringify(WRITER_WORKS_SEED)) }
function wkSave(a) { try { localStorage.setItem('toto_writer_works', JSON.stringify(a)) } catch (_) {} if (window.pulse) window.pulse('library') }

// ── THE CHUNKER — the writer's actual job: cut a monster into byte-sized doors, with a note on each. ──
// html (from a tiptap doc) → plain text.
function wkHtmlToText(html) {
  return String(html || '')
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n').trim()
}
// find the seams: a heading is a markdown # line, OR a short line that isn't a sentence, sitting on a break.
function wkChunk(text) {
  const lines = String(text).replace(/\r/g, '').split('\n'), chunks = []
  let cur = null
  const isHead = (ln, prev, next) => {
    const t = ln.trim(); if (!t) return false
    if (/^#{1,6}\s+\S/.test(t)) return true
    // a heading: short, sits on a break, starts with a CAPITAL or digit (NOT a quote → that's dialogue),
    // and doesn't end mid-clause/sentence. the quote rule alone kills most rough cuts for free.
    return t.length <= 56 && !/[.?!,:;”"]$/.test(t) && (prev === '' || prev == null) && /^[A-Z0-9]/.test(t)
  }
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i], prev = i ? lines[i - 1].trim() : null, next = i + 1 < lines.length ? lines[i + 1].trim() : ''
    if (isHead(ln, prev, next)) { if (cur) chunks.push(cur); cur = { title: ln.replace(/^#{1,6}\s+/, '').trim(), lines: [] } }
    else { if (!cur) cur = { title: '', lines: [] }; cur.lines.push(ln) }
  }
  if (cur) chunks.push(cur)
  return chunks.map((c, i) => {
    const body = c.lines.join('\n').trim()
    const words = body ? body.split(/\s+/).filter(Boolean).length : 0
    const hook = (body.split(/(?<=[.?!])\s/)[0] || body).replace(/\s+/g, ' ').trim().slice(0, 64)
    return { name: '📄 ' + (c.title || ('scene ' + (i + 1))), body, note: `~${words} words · opens: "${hook}${hook.length >= 64 ? '…' : ''}"` }
  }).filter(c => c.body.length > 1)
}

// the writer's PERSONA block — same toto_bot_writer_* chart the injection card keeps (change one, change both).
function writerPersonaHTML() {
  const S = window.SETTINGS, d = (window.AGENT_DATA && window.AGENT_DATA.writer) || {}
  if (!S) return ''
  return `<div class="wv-persona">`
    + S.field('toto_bot_writer_name', 'name', 'optional', 1)
    + S.field('toto_bot_writer_pronouns', 'pronouns', 'they/them', 1)
    + S.field('toto_bot_writer_persona', 'persona', 'core personality + how it speaks. the strongest field.', 4, d.persona)
    + S.field('toto_bot_writer_backstory', 'backstory', 'a history that shapes the voice.', 3, d.backstory)
    + `</div>`
}

// the WORKS-IN-PROGRESS block — a NAV of projects. each project is ONE collapsing tag; expand it for
// POINTERS to its files. the pointers don't hold the text — they OPEN the file in tiptap to read.
function writerWipHTML() {
  const works = wkLoad()
  if (!works.length) return `<div class="ls-skillnote">no works yet — hand the writer a draft and it chunks it into doors here.</div>`
  return `<div class="wk-list">` + works.map(w => `
    <details class="wk" data-id="${wvEsc(w.id)}">
      <summary class="wk-head"><span class="wk-title">${wvEsc(w.title)}</span><span class="wk-status">${wvEsc(w.status || 'in progress')}</span></summary>
      ${w.note ? `<div class="wk-note">${wvEsc(w.note)}</div>` : ''}
      <div class="wk-files">${(w.files || []).map((f, i) => `
        <div class="wk-file-row">
          <button class="wk-open" data-wid="${wvEsc(w.id)}" data-fi="${i}">${wvEsc(f.name)}<span class="wk-open-go">open in tiptap →</span></button>
          ${f.note ? `<div class="wk-file-note">${wvEsc(f.note)}</div>` : ''}
        </div>`).join('')}</div>
    </details>`).join('') + `</div>
    <button class="wk-chunk">✂️ chunk the manuscript open in tiptap</button>`
}

// a pointer click → open the file as a fresh doc in the tiptap card for the user to view.
function writerOpenInTiptap(name, body) {
  if (window.toggleCard) window.toggleCard('tiptap', true)   // reveal the rich-text card (no-op if already open)
  const html = '<p>' + wvEsc(body).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>'
  if (window.tiptapNewDoc) window.tiptapNewDoc(name, html)
}

// a SCROLL of boxes (not a dropdown): each voice explains itself, edits inline, ● = the one the writer writes in.
function renderWriterPanel(panel) {
  const voices = wvLoad(), active = wvActive()
  const box = v => `<div class="wv-box${v.id === active ? ' on' : ''}" data-id="${v.id}">
      <div class="wv-box-head">
        <button class="wv-use" data-id="${v.id}" title="write in this voice">${v.id === active ? '●' : '○'}</button>
        <span class="wv-name">${wvEsc(v.name)}</span>
        <span class="wv-pen">· ${wvEsc(v.pen || 'toto')}</span>
        <span class="wv-flex"></span>
        ${v.baked ? `<button class="wv-reset" data-id="${v.id}" title="reset preset">↺</button>` : `<button class="wv-del" data-id="${v.id}" title="delete">✕</button>`}
      </div>
      ${v.blurb ? `<div class="wv-blurb">${wvEsc(v.blurb)}</div>` : ''}
      <textarea class="wv-rules" data-id="${v.id}" rows="6" spellcheck="false" placeholder="the voice — style, rules, examples.">${wvEsc(v.rules)}</textarea>
    </div>`
  panel.innerHTML = `<div class="wv-intro">the writer's desk — its persona, its works in progress, its brain, then its voices.</div>
    <div class="wv-sec">🖋️ persona — who's holding the pen</div>
    ${writerPersonaHTML()}
    <div class="wv-sec">📚 works in progress — the chunk pile <span class="wv-sec-sub">(one page at a time)</span></div>
    ${writerWipHTML()}
    <div class="wv-sec">🧠 model</div>
    ${window.SETTINGS ? window.SETTINGS.modelField('writer') : ''}
    <div class="wv-sec">🎙️ voices <span class="wv-sec-sub">— ● the one to write in; add your own with a nom de plume</span></div>
    <div class="wv-boxes">${voices.map(box).join('')}</div>
    <button class="wv-add">＋ add voice</button>
    <div class="ls-close-row"><button class="ls-close">✕ close settings</button></div>`

  // persona fields → the toto_bot_writer_* chart (live save). WIP file edits → toto_writer_works.
  panel.querySelectorAll('.wv-persona input[data-k], .wv-persona textarea[data-k]').forEach(el =>
    el.addEventListener('input', () => localStorage.setItem(el.dataset.k, el.value)))
  panel.querySelectorAll('.wk-open').forEach(btn => btn.addEventListener('click', () => {
    const works = wkLoad(), w = works.find(x => x.id === btn.dataset.wid), f = w && w.files[btn.dataset.fi]
    if (f) writerOpenInTiptap(w.title + ' · ' + f.name.replace(/^\W+\s*/, ''), f.body)
  }))
  const chunkBtn = panel.querySelector('.wk-chunk')
  if (chunkBtn) chunkBtn.addEventListener('click', () => {
    const text = wkHtmlToText(window.tiptapGet ? window.tiptapGet() : '')
    if (!text || text.length < 40) { alert("open a manuscript in 🖋️ tiptap first — i chunk whatever doc is open there."); return }
    const chunks = wkChunk(text)
    if (!chunks.length) { alert("couldn't find seams to cut on — give me headings, or blank lines between scenes."); return }
    const title = (prompt('name this project:', 'untitled manuscript') || '').trim() || 'untitled manuscript'
    const works = wkLoad()
    works.unshift({ id: wvId(), title, status: chunks.length + ' scenes · just chunked',
      note: 'one massive file → cut into ' + chunks.length + ' doors. one page at a time — the only way the ADHD lets me in.', files: chunks })
    wkSave(works); renderWriterPanel(panel)
    const det = panel.querySelector('.wk'); if (det) det.open = true   // pop the new project open
  })

  panel.querySelector('.wv-add').addEventListener('click', () => {
    const name = (prompt('name this voice (e.g. "noir", "my cover-letter voice"):') || '').trim(); if (!name) return
    const pen = (prompt('nom de plume — who writes it?', 'toto') || 'toto').trim() || 'toto'
    const vs = wvLoad(), id = wvId(); vs.push({ id, name, pen, rules: '' }); wvSave(vs); wvSetActive(id); renderWriterPanel(panel)
    const ta = panel.querySelector(`.wv-rules[data-id="${id}"]`); if (ta) { ta.scrollIntoView({ block: 'center' }); ta.focus() }
  })
  panel.querySelectorAll('.wv-rules').forEach(ta => ta.addEventListener('input', () => {
    const vs = wvLoad(), v = vs.find(x => x.id === ta.dataset.id); if (v) { v.rules = ta.value; wvSave(vs) }
  }))
  panel.querySelectorAll('.wv-use').forEach(b => b.addEventListener('click', () => { wvSetActive(b.dataset.id); renderWriterPanel(panel) }))
  panel.querySelectorAll('.wv-reset').forEach(b => b.addEventListener('click', () => { const vs = wvLoad(), v = vs.find(x => x.id === b.dataset.id); if (v) { v.rules = wvSeed(b.dataset.id); wvSave(vs); renderWriterPanel(panel) } }))
  panel.querySelectorAll('.wv-del').forEach(b => b.addEventListener('click', () => { wvSave(wvLoad().filter(v => v.id !== b.dataset.id)); if (wvActive() === b.dataset.id) wvSetActive('house'); renderWriterPanel(panel) }))
  if (window.SETTINGS) window.SETTINGS.wireModel(panel, 'writer')   // the model picker (the shared factory)
}

// THE WRITER'S NOTES == its gear: project the WORKS (projects) + the VOICES into the injection's notes.
// owner 'writer' → they open the writer's bar (its gear holds the works-nav + voice library).
window.writerNotesFromGear = function () {
  const out = [], add = (folder, name, display, body, source) => out.push({ folder, name, display, on: false, body: body || '', owner: 'writer', source: source || 'ai' })
  wkLoad().forEach(w => add('projects', 'wproj-' + w.id, w.title, (w.note || '') + (w.files ? '\n' + w.files.map(f => '· ' + f.name).join('\n') : ''), 'hil'))
  wvLoad().forEach(v => add('voices', 'wvoice-' + v.id, v.name + ' · ' + (v.pen || 'toto'), v.blurb || '', v.baked ? 'ai' : 'hil'))
  return out
}
// register the writer's home (its bar/gear: works + voices) with the bot-library bean.
if (window.registerBotLibrary) window.registerBotLibrary('writer', {
  project: window.writerNotesFromGear,
  open: () => window.toggleAgent && window.toggleAgent('writer', true),
  remove: (note) => {   // ✕ in the injection → delete it at home (the writer's gear)
    if (note.folder === 'projects') wkSave(wkLoad().filter(w => 'wproj-' + w.id !== note.name))
    else if (note.folder === 'voices') wvSave(wvLoad().filter(v => 'wvoice-' + v.id !== note.name))
    if (window.pulse) window.pulse('library')
  },
})
