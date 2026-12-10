// conductor.js — THE RUNTIME. CHAT → READ → QUE → RUN → CHECK.
//
// the split IS the point: generation (hard) is separated from execution (mechanical), so weak models
// stop looping and start landing. five phases, each a focused job:
//
// ① CHAT  — the main bot (full history). responds to the user, ALWAYS. if the ask needs a tool, it also
//           names which CARDS it'll need (the card step, up top) AND — its call — which existing file(s)
//           to READ first (a ```read block). just chatting → done here.
// ② READ  — OPTIONAL, the main bot's choice: pure JS, no API call. snapshot the file(s) CHAT named, WITH
//           LINE NUMBERS, into the que's context. you can't append at line 78 without having seen line 78.
//           the bot skips it for a file it already has in front of it (same one as last turn) or a NEW file
//           (it just creates that — new_file is the first step in the que). retries also re-read what RUN
//           just wrote. one read, here; no runner re-reads it in a throwaway.
// ③ QUE   — the main bot, handed those cards' tool LISTS + any numbered file(s) from READ. it lays out the
//           plan: the DATA (a file / add block, new_file as a step) + steps "<card> <tool> <what>" — the
//           tool just NAMED. it never formats a call.
// ④ RUN   — walk the que. plain placement (write/add/preview/read) → JS builds the call (no model can
//           fumble a pre-known shape). anything that needs judgment → a FRESH clone, no history, one job:
//           the tool's tutorial + the data → format the call → fire.
// ⑤ CHECK — the main bot (full context) reads the real result vs. the ask. DONE → tell the user; RETRY →
//           notes back to QUE. three tries, then out, said honestly.
//
// surface: conduct(agentId, userText, ui, signal). ui = { turn(role)→{push,seal}, note(text,kind), openCard(id) }.
// depends on: engineRaw (engine.js) · AGENT_DATA (bean) · TOOLKITS + TOOL_USE (toolkits.js · tools.js).


const MAX_ATTEMPTS = 3      // QUE→RUN→CHECK tries; 3 strikes → out
const HARD_CAP     = 100    // absolute call backstop
const QUE_MAX      = 40     // steps in one que
const DELEGATORS   = ['toto', 'pa']   // agents that DELEGATE (route · queue · confer) instead of owning card work

function newCount() { return { calls: 0, attempts: 0 } }
function underCap(c) { return c.calls < HARD_CAP }


// ── parsers — ```cards (the surfaces) · ```file <name> (the data) · ```que (the steps) ──
function parseFence(text, tag) {
  const m = text.match(new RegExp('```' + tag + '\\s*([\\s\\S]*?)```', 'i'))
  return m ? m[1].trim() : null
}
function parseQue(text) {
  const block = parseFence(text, 'que')
  if (!block) return []
  return block.split('\n')
    .map(l => l.replace(/^\s*[-*•\d.)\]]+\s*/, '').trim()).filter(Boolean).slice(0, QUE_MAX)
    .map(line => { const p = line.split(/\s+/); return { card: p[0], tool: p[1], ref: p.slice(2).join(' ') } })
}
// the ADDS — ```add <filename> <where> blocks: a snippet the main bot composed in the que, placed by JS.
//   where = beginning | end | a line number. INSERT, never splice — so a weak model can't miss.
function parseAdds(text) {
  const adds = []; let m
  const re = /```add[ \t]+([^\n`]+)\r?\n([\s\S]*?)```/gi
  while ((m = re.exec(text))) {
    const head = m[1].trim().split(/\s+/)
    adds.push({ tool: 'add', filename: head[0], where: head.slice(1).join(' ') || 'end', content: m[2].replace(/\s+$/, '') })
  }
  return adds
}
// the REPLACES — ```replace <file> <from> <to> blocks with <<OLD>> / <<NEW>> markers. a surgical swap the
//   main bot lays out after reading; JS fires it. the range pins the match so a weak model can't miss.
function parseReplaces(text) {
  const out = []; let m
  const re = /```replace[ \t]+([^\n`]+)\r?\n([\s\S]*?)```/gi
  while ((m = re.exec(text))) {
    const head = m[1].trim().split(/\s+/)
    const oi = m[2].indexOf('<<OLD>>'), ni = m[2].indexOf('<<NEW>>')
    if (oi < 0 || ni < 0 || ni < oi) continue
    const oldText = m[2].slice(oi + 7, ni).replace(/^\r?\n/, '').replace(/\r?\n[ \t]*$/, '')
    const newText = m[2].slice(ni + 7).replace(/^\r?\n/, '').replace(/\s+$/, '')
    out.push({ tool: 'find_replace', filename: head[0], from: head[1], to: head[2], old: oldText, new: newText })
  }
  return out
}
// the DATA — robust to ```file <name> OR a plain ```html/```js block named from the do-steps.
function parseFiles(text, stepNames) {
  const files = {}; let m
  const fre = /```file[ \t]+([^\n`]+)\r?\n([\s\S]*?)```/gi
  while ((m = fre.exec(text))) files[m[1].trim()] = m[2].replace(/\s+$/, '')
  if (Object.keys(files).length) return files
  const cre = /```([a-zA-Z0-9]*)[ \t]*\r?\n?([\s\S]*?)```/g; let i = 0
  while ((m = cre.exec(text))) {
    const lang = (m[1] || '').toLowerCase(); if (lang === 'que' || lang === 'file' || lang === 'cards' || lang === 'add' || lang === 'replace') continue
    const c = m[2].replace(/\s+$/, ''); if (c.trim().length < 40) continue
    const ext = /<!doctype|<html|<body|<canvas/i.test(c) ? 'html' : (/[.#][\w-]+\s*\{/.test(c) && !/function|=>/.test(c)) ? 'css' : 'js'
    files[(stepNames && stepNames[i]) || `app.${ext}`] = c; i++
  }
  return files
}


// ── the toolbox ──
function botData(id) { try { return (window.AGENT_DATA && window.AGENT_DATA[id]) || {} } catch (_) { return {} } }
function cardsFor(agentId) {
  const a = botData(agentId); const all = (window.TOOLKITS && window.TOOLKITS.cards) || {}
  const ids = a.also === 'all' ? Object.keys(all) : [...new Set([...(a.nav || []), ...(Array.isArray(a.also) ? a.also : [])])]
  return ids.filter(id => all[id]).map(id => ({ id, blurb: all[id] }))
}
function toolLines(agentId, cards) {
  const tools = (window.TOOLKITS && window.TOOLKITS.tools) || {}
  const granted = botData(agentId).tools || []
  return cards.flatMap(card => granted.filter(t => tools[t] && tools[t].card === card && !(window.WS_BURNED && window.WS_BURNED.is(agentId, t))).map(t => `${card} ${t} — ${tools[t].blurb}`))
}

function streamSink(bubble, hideAt) {
  let full = '', quiet = false
  return { chunk(c) { full += c; if (!quiet && full.includes(hideAt || '```')) quiet = true; if (!quiet) bubble.push(c) }, get text() { return full } }
}


// ── the parts override — the woodshop edits a PHASE's rules (the words that drive it) and stamps the
//    new source to the sandbox (toto2-ws-part-<key>). on each call we recompile that source and run it;
//    if there's no edit (or it won't compile / returns nothing), the shipped rules stand. same trick as a
//    tool's strike: the rules function round-trips as text, so a human (or an 8b) can retune a phase with
//    no IDE. the recompiled fn runs in the shell's scope, so it still sees cardsFor / toolLines. ──
function partRules(key, fallback, ...args) {
  try {
    const o = JSON.parse(localStorage.getItem('toto2-ws-part-' + key) || 'null')
    if (o && o.strike) {
      const fn = new Function('return (' + o.strike + ')')()
      const out = fn(...args)
      if (typeof out === 'string' && out.trim()) return out
    }
  } catch (_) {}
  return fallback(...args)
}

// ── ① CHAT — respond to the user, always. if it needs tools, name the cards. ──
function chatRules(agentId) {
  const cards = cardsFor(agentId)
  const list = cards.length ? cards.map(c => `- ${c.id} — ${c.blurb}`).join('\n') : '(none)'
  const confer = DELEGATORS.includes(agentId) ? `
you can also CONFER with another agent — consult a specialist and get their answer back to YOU (it does NOT
go to the user). chat specs before a build. END your reply with a confer block, one per line "<agent> <ask>":
\`\`\`confer
coder how would you structure a one-page résumé in html?
\`\`\`
their reply returns to YOU; then relay it to the user or ask ONE follow-up. CONFER asks a bot · a cards block
does the work · plain reply for chat.
` : ''
  return `respond to the user — warm, natural, ALWAYS. one or two lines is plenty.
never paste code or file contents in your reply — the tools write those; just TALK to the user.
if their ask needs a TOOL (write/edit a file, preview it, read code, …), tell them you're on it, and END
your reply with a fenced cards block naming ONLY the cards you'll need:
\`\`\`cards
monaco webview
\`\`\`
your cards:
${list}
if you'll EDIT a file that already exists and you don't already have its current contents in front of you,
add a read block naming it — it comes back numbered so you can place changes by line:
\`\`\`read
styles.css
\`\`\`
SKIP the read when: you just worked on that same file this conversation (it's already above) — or it's a
NEW file (don't read it, just create it; new_file is the first step in the que).
if words alone answer it (a question, a chat), just reply — no blocks.`
}
async function chatPhase(agentId, messages, ui, signal, count) {
  count.calls++
  const bubble = ui.turn('bot'); const sink = streamSink(bubble, '```')   // hide ANY trailing fence (cards · read · confer)
  const res = await window.engineRaw({ agentId, extra: partRules('chat', chatRules, agentId), messages, onChunk: sink.chunk, signal, nopace: true })
  if (res.error) { bubble.seal('error'); return { error: res.error } }
  const block = parseFence(sink.text, 'cards')
  const readBlock = parseFence(sink.text, 'read')
  const reads = readBlock ? readBlock.split(/[\s,]+/).map(s => s.trim()).filter(Boolean) : []
  // a CONFER block (delegators only) — "<agent> <brief>" per line: consult a bot, don't hand the user off
  const conferBlock = parseFence(sink.text, 'confer')
  const confers = conferBlock ? conferBlock.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(' '); return i < 0 ? null : { agent: l.slice(0, i).trim().toLowerCase(), brief: l.slice(i + 1).trim() } }).filter(c => c && c.agent && c.brief) : []
  const text = sink.text.replace(/```cards[\s\S]*?```/i, '').replace(/```read[\s\S]*?```/i, '').replace(/```confer[\s\S]*?```/i, '').trim()
  bubble.seal((block || confers.length) ? 'act' : 'done')
  if (confers.length) return { confers, text }
  if (!block) return { respond: true, text: sink.text }
  const all = cardsFor(agentId).map(c => c.id.toLowerCase())
  const cards = block.split(/[\s,]+/).map(s => s.trim().toLowerCase()).filter(Boolean)
    .map(c => all.find(a => a === c) || all.find(a => c.includes(a))).filter(Boolean)
  return { cards: [...new Set(cards)], reads, text }
}


// ── ② READ — pure JS (no API call): loop the NAMED file(s) through read_file (THE one reader) so the que
//    sees them WITH LINE NUMBERS and can place an add at the right line. OPTIONAL — only the files CHAT
//    asked for (+ what RUN just wrote, on a retry). one reader, one tutorial — no drift with the monaco
//    read_file tool, because it IS that tool. returns { text, names } | null. ──
function readSnapshot(agentId, fileNames) {
  if (!(botData(agentId).tools || []).includes('read_file')) return null
  if (!fileNames || !fileNames.length) return null
  const sb = window.SANDBOX || {}
  const names = [...new Set(fileNames)].filter(n => sb[n] && typeof sb[n].data === 'string')
  if (!names.length) return null
  const reader = window.TOOL_USE && window.TOOL_USE.read_file
  if (!reader || !reader.run) return null
  const out = names.map(n => reader.run({ filename: n }))   // ← the one reader: the read_file tool, numbered
  return { text: out.join('\n\n'), names }
}


// ── ③ QUE — given the chosen cards' tools + the numbered file(s) from READ, lay out the data + the steps. ──
function queRules(agentId, cards, snapshot) {
  const lines = toolLines(agentId, cards)
  const tools = botData(agentId).tools || []
  const hasAdd = tools.includes('add'), hasFR = tools.includes('find_replace')
  const filesNow = snapshot ? `

the file(s) already in the sandbox, WITH LINE NUMBERS — read them before you plan. use the numbers to place
an add ("after line 78") or to decide a rewrite. this is the live state; trust it over memory:
${snapshot.text}
` : ''
  const addBlock = hasAdd ? `

to ADD to a file without rewriting it — grow it in place — use an add block: name the file + WHERE
(beginning · end · a line number), then the lines. it INSERTS, it never matches-and-replaces, so it can't
miss. match the surrounding indentation:
\`\`\`add page.html end
  <p>the new lines</p>
\`\`\`` : ''
  const replaceBlock = hasFR ? `

to CHANGE an existing snippet (surgical — only that bit moves), READ the file first, then use a replace
block: name the file + the LINE RANGE the old text sits in (from the numbered read), the exact OLD snippet,
the NEW text. the range pins the match so it can't miss:
\`\`\`replace page.html 40 44
<<OLD>>
  <h1>old title</h1>
<<NEW>>
  <h1>new title</h1>
\`\`\`` : ''
  return `you told the user you're on it. now lay out the plan — you do NOT fire the tools, a focused runner does.
${filesNow}
① write each whole file's FULL content in a file block (the runner saves it; you never re-type it into a call):
\`\`\`file snake.html
<!DOCTYPE html> … the entire file, complete …
\`\`\`
${addBlock}${replaceBlock}
② the steps — one per line, "<card> <tool> <what>" — in a que block:
\`\`\`que
monaco write_file snake.html
webview preview snake.html
\`\`\`
"<what>" = a filename (write/preview/read) or a short instruction (an edit). just NAME the tool — a note
to yourself. your tools on the chosen cards:
${lines.map(l => '- ' + l).join('\n')}
write each file ONCE in a file block; don't repeat a step.
editing a file the user already has: ${hasAdd ? 'ADD to grow it, ' : ''}${hasFR ? 'a REPLACE block to change a snippet (surgical, it can\'t miss), ' : ''}and rewrite THAT one file whole (a file block + write_file) only as a last resort — never the others.
then preview again so they see it. NEVER tell the user to edit or paste it themselves; doing it IS the job.`
}
async function quePhase(agentId, cards, messages, ui, signal, count, snapshot) {
  count.calls++
  const bubble = ui.turn('bot'); let full = '', milling = false
  const res = await window.engineRaw({
    agentId, extra: partRules('que', queRules, agentId, cards, snapshot), messages,
    onChunk(c) { full += c; if (!milling && full.includes('```')) { milling = true; bubble.push('🪵 planning…') } if (!milling) bubble.push(c) },
    signal, nopace: true,   // the second framing call — fire right after chat, no delay
  })
  if (res.error) { bubble.seal('error'); return { error: res.error } }
  const steps = parseQue(full)
  const adds = parseAdds(full)
  const replaces = parseReplaces(full)
  const files = (steps.length || /```file[ \t]/i.test(full)) ? parseFiles(full, steps.map(s => s.ref)) : {}
  bubble.seal('plan'); return { steps, files, adds, replaces }
}


// ── ④ RUN — place the data (JS), then carry out the do-steps (JS, or the no-context runner bot). ──
function directCall(tool, ref, files) {
  if (tool === 'write_file') return { tool, filename: ref, content: (files && files[ref]) || '' }
  if (tool === 'preview' || tool === 'read_file' || tool === 'unload' || tool === 'new_file') return { tool, filename: ref }
  if (tool === 'open_template') return { tool, key: ref }
  return null
}
async function runnerBot(agentId, card, tool, instruction, data, ui, signal, count) {
  count.calls++
  const use = (window.TOOL_USE && window.TOOL_USE[tool]) || null
  const how = (use && use.clue) || `(${tool})`
  const bubble = ui.turn('use'); const sink = streamSink(bubble)
  const res = await window.engineRaw({
    agentId, slim: true,                                   // no persona, no history — just the one job
    extra:
`ONE JOB — format a ${tool} call (on the ${card} card) and nothing else.
how it works:
${how}

the data / instruction to place:
${data || instruction}

output ONLY:
\`\`\`call
{ "tool": "${tool}", … }
\`\`\``,
    messages: [{ role: 'user', content: `format the ${tool} call for: ${instruction}` }],
    onChunk: sink.chunk, signal,
  })
  bubble.seal('call')
  if (res.error) return `${tool}: ${res.error}`
  const raw = parseFence(sink.text, 'call'); let call = null; try { call = raw ? JSON.parse(raw) : null } catch (_) {}
  if (call && use && use.run) { try { const r = use.run(call); ui.note(`ran ${tool}`, 'call'); return r } catch (e) { return `${tool} errored: ${(e && e.message) || e}` } }
  return `${tool}: couldn't format the call`
}
async function runStep(agentId, step, files, ui, signal, count) {
  const { card, tool, ref } = step
  const use = (window.TOOL_USE && window.TOOL_USE[tool]) || null
  if (ui.openCard && card && card !== 'webview') ui.openCard(card)
  const direct = directCall(tool, ref, files)
  if (direct && use && use.run) {
    const b = ui.turn('use'); b.push(`${tool} ${ref}…`); b.seal('run')
    try { const r = use.run(direct); ui.note(r, 'ran'); return r } catch (e) { return `${tool} errored: ${(e && e.message) || e}` }
  }
  return runnerBot(agentId, card, tool, ref, files[ref], ui, signal, count)
}
async function runPhase(agentId, plan, ui, signal, count) {
  const obs = [], written = new Set()
  const fileNames = Object.keys(plan.files || {})
  const adds = plan.adds || [], replaces = plan.replaces || []
  if ((fileNames.length || adds.length || replaces.length) && ui.openCard) ui.openCard('monaco')   // open monaco so the change REVEALS visibly
  for (const name of fileNames) {
    const b = ui.turn('use'); b.push(`writing ${name} (${plan.files[name].split('\n').length} lines)…`); b.seal('write')
    const r = (window.TOOL_USE && window.TOOL_USE.write_file) ? window.TOOL_USE.write_file.run({ filename: name, content: plan.files[name], kind: 'code' }) : '(no write_file executor)'
    ui.note(r, 'wrote'); obs.push(r); written.add(String(name).toLowerCase())
  }
  // the adds — the main bot already composed each snippet in the que; JS just slots it in (no model loop).
  for (const a of adds) {
    if (!underCap(count)) break
    const b = ui.turn('use'); b.push(`add → ${a.filename} (${a.where})…`); b.seal('add')
    const r = (window.TOOL_USE && window.TOOL_USE.add) ? window.TOOL_USE.add.run(a) : '(no add executor)'
    ui.note(r, 'added'); obs.push(r)
  }
  // the replaces — likewise composed in the que (old snippet + range + new); JS fires the surgical swap.
  for (const rp of replaces) {
    if (!underCap(count)) break
    const b = ui.turn('use'); b.push(`replace → ${rp.filename} (lines ${rp.from}–${rp.to})…`); b.seal('replace')
    const r = (window.TOOL_USE && window.TOOL_USE.find_replace) ? window.TOOL_USE.find_replace.run(rp) : '(no find_replace executor)'
    ui.note(r, 'replaced'); obs.push(r)
  }
  for (const step of (plan.steps || [])) {
    if (!underCap(count)) break
    if (step.tool === 'write_file' && written.has(String(step.ref || '').toLowerCase())) continue
    if (step.tool === 'add' || step.tool === 'find_replace') continue   // run from their blocks (above), not as runner steps
    obs.push(await runStep(agentId, step, plan.files, ui, signal, count))
  }
  return obs
}


// ── ⑤ CHECK — the main bot reviews the real result vs. the ask. ──
async function checkPhase(agentId, messages, results, ui, signal, count) {
  count.calls++
  const bubble = ui.turn('bot'); let full = ''
  const res = await window.engineRaw({
    agentId,
    extra:
`a runner just carried out your plan for the user. here is what it did:
${results.join('\n')}

CHECK it against what the user actually asked. begin your reply with DONE or RETRY:
• DONE  — then a short, friendly line or two TO THE USER (what you made, how to use it). do NOT paste the
  code or file back — it's already written and showing on screen; just talk to them.
• RETRY — then EXACTLY what's wrong and what to change; that becomes the runner's next try.
only RETRY for something real (broken, missing, wrong) — not for polish.`,
    messages,
    onChunk(c) { full += c; bubble.push(c) }, signal,
  })
  if (res.error) { bubble.seal('error'); return { error: res.error } }
  bubble.seal('check')
  const retry = /^\s*retry\b/i.test(full.trim())
  const text = full.replace(/^\s*(done|retry)\b[:\-\s]*/i, '').trim()
  return { done: !retry, text, notes: text || full }
}


// ── conduct — CHAT → (QUE → RUN → CHECK)×≤3 → out. ──
window.conduct = async function (agentId, userText, ui, signal, src) {
  ui = ui || consoleUI()
  const count = newCount()
  try {
    const hist = (window.engineHist && window.engineHist.load(agentId)) || []
    const base = [...hist, { role: 'user', content: userText }]
    // climate — the tail that lives AFTER the convo: stamp this prompt (src = 'human' typed, or 'ai' when a
    // bot confers) with the clock's time · weather · location. scrubbed → federated weather twin. never blocks.
    try { if (window.OZ_CLIMATE && !(window.WS_BURNED && window.WS_BURNED.is(agentId, 'climate'))) window.OZ_CLIMATE.log(src || 'human') } catch (_) {}
    // save the reply to history — UNFILTERED: keep the edit record (the change log) appended, so next turn
    // the bot sees WHAT IT CHANGED, not just the friendly line. the change log is just history we didn't strip.
    const save = (text, changes) => {
      if (!window.engineHist) return
      const log = (changes && changes.length) ? '\n\n(changed this turn:\n' + changes.join('\n') + ')' : ''
      window.engineHist.save(agentId, [...base, { role: 'assistant', content: text + log }])
    }
    // ① CHAT — respond first, always
    const chat = await chatPhase(agentId, base.slice(), ui, signal, count)
    const p = window.__engineProv
    if (p && window.enginePace) { const ms = window.enginePace(p.id); ui.note(ms < 1000 ? `⚡ ${p.model} · full speed` : `⏱ ${p.model} · ~${Math.round(ms / 1000)}s/call (first two free)`, 'pace') }
    if (chat.error) { ui.note('⚠️ ' + chat.error, 'out'); return { error: chat.error, count } }
    // agent-to-agent: a delegator may CONFER — consult another agent, fold the reply back, then re-chat to the
    // user. bot-vs-HIL: the consult is bot→bot (confer, framed + captured); this relay is bot→user. one engine.
    if (chat.confers && chat.confers.length) {
      const replies = []
      for (const cf of chat.confers) {
        if (!underCap(count)) break
        count.calls++   // a confer runs a whole sub-agent — budget it against this turn's cascade
        const r = await window.confer(agentId, cf.agent, cf.brief, ui, signal)
        replies.push(`${cf.agent}: ${(r && (r.text || r.error)) || '(no reply)'}`)
      }
      const relayMsgs = base.concat([{ role: 'user', content: `(you conferred with another agent — their reply:\n${replies.join('\n\n')}\n\nnow respond to the USER: relay what you learned and/or ask ONE follow-up. do not confer again this turn.)` }])
      const relay = await chatPhase(agentId, relayMsgs, ui, signal, count)
      if (relay.error) { ui.note('⚠️ ' + relay.error, 'out'); return { error: relay.error, count } }
      save(relay.text || ''); return { ok: true, text: relay.text || '', count }
    }
    if (chat.respond || !chat.cards || !chat.cards.length) { save(chat.text); return { ok: true, text: chat.text, count } }   // just chat — done
    // it needs tools — QUE → RUN → CHECK, up to three tries
    let notes = '', touched = []
    const reads = chat.reads || []   // the file(s) the main bot chose to read (its call, in CHAT)
    for (let attempt = 1; attempt <= MAX_ATTEMPTS && underCap(count); attempt++) {
      const messages = notes ? base.concat([{ role: 'user', content: `(your last attempt needs fixing — ${notes})` }]) : base.slice()
      // ② READ — OPTIONAL: only the file(s) CHAT named (+ what the last RUN wrote, on a retry). pure JS, free.
      const snap = readSnapshot(agentId, [...reads, ...touched])
      if (snap) { const rb = ui.turn('use'); rb.push('📖 read ' + snap.names.join(', ') + ' (numbered)'); rb.seal('read') }
      const plan = await quePhase(agentId, chat.cards, messages, ui, signal, count, snap)
      if (plan.error) { ui.note('⚠️ ' + plan.error, 'out'); return { error: plan.error, count } }
      if (!plan.steps.length && !Object.keys(plan.files).length && !(plan.adds && plan.adds.length) && !(plan.replaces && plan.replaces.length)) { save(chat.text); return { ok: true, text: chat.text, count } }   // nothing to do
      count.attempts = attempt
      touched = [...Object.keys(plan.files || {}), ...((plan.adds || []).map(a => a.filename)), ...((plan.replaces || []).map(r => r.filename))]   // a retry re-reads these
      const results = await runPhase(agentId, plan, ui, signal, count)
      const check = await checkPhase(agentId, messages, results, ui, signal, count)
      if (check.error) { ui.note('⚠️ ' + check.error, 'out'); return { error: check.error, count } }
      if (check.done) { save(check.text, results.filter(r => /^(write_file|add|find_replace) /.test(String(r)))); return { ok: true, text: check.text, count } }
      notes = check.notes
      ui.note(`strike ${attempt} of ${MAX_ATTEMPTS} — ${notes}`, 'strike')
    }
    ui.note(`three tries and it's not landing — stopping here.`, 'out')
    return { struckOut: true, wrapped: true, count }
  } catch (e) {
    ui.note('⚠️ conductor hiccup: ' + ((e && e.message) || e), 'out')
    return { error: (e && e.message) || String(e), count }
  }
}


// ── confer — a BOT consults another agent and gets the reply BACK (bot→bot), instead of handing the user
//    off. it's the SAME conduct() as a user turn — the requester is just a bot, so: the brief is framed
//    bot-to-bot, the sub-agent's work shows nested + quiet in the caller's stream (glass box), and the reply
//    RETURNS to the caller. THIS is "report back is the same with a bot or a user" — one engine; the path
//    knows which end it's reporting to (bot vs HIL). returns { ok, from, text, error }. ──
window.confer = async function (fromId, toId, brief, ui, signal) {
  if (!toId || !brief) return { error: 'confer needs an agent + a brief' }
  if (!window.conduct) return { error: 'no conductor' }
  ui = ui || consoleUI()
  if (ui.note) ui.note(`🤝 ${fromId} → ${toId}…`, 'confer')
  // a RELAY sink — surface the sub-agent's turns nested in the CALLER's stream, tagged 'confer' (glass box)
  const relay = {
    turn() { const b = ui.turn ? ui.turn('use') : { push() {}, seal() {} }; return { push: c => b.push(c), seal: () => b.seal('confer') } },
    note: (t) => { if (ui.note) ui.note(t, 'confer') },
    openCard: (id) => { if (ui.openCard) ui.openCard(id) },
  }
  const framed = `🤝 You are being consulted by ${fromId} — another agent, NOT the user. Answer concisely and concretely for ${fromId} to use (the spec, the decision, the file — whatever was asked). This is a bot-to-bot consult.\n\n${brief}`
  const res = await window.conduct(toId, framed, relay, signal, 'ai')   // bot-to-bot consult → this prompt is ai-sourced
  return { ok: !(res && res.error), from: toId, text: (res && res.text) || '', error: res && res.error }
}

// ── a console UI — runs the runtime in isolation (IC: prototype → port). ──
window.consoleUI = function () {
  return {
    turn(role) { let buf = ''; return { push(c) { buf += c }, seal(meta) { console.log(`[${role}${meta ? ':' + meta : ''}]`, buf) } } },
    note(t, kind) { console.log(`· ${kind || 'note'}: ${t}`) },
    openCard(id) { console.log('· openCard', id) },
  }
}
function consoleUI() { return window.consoleUI() }


// ── the parts registry — the PHASE rules, by key, so the woodshop can read each phase's live source
//    (chatRules.toString()) into its strike box and stamp an edit back. the override above (partRules)
//    is what makes that stamp live. a phase here is the conductor analog of a tool's strike. ──
window.CONDUCTOR_PARTS = { chat: chatRules, que: queRules, read: readSnapshot }
