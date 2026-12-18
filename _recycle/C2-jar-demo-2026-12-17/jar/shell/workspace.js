// workspace.js — makeAgent(spec): the ONE agent chrome, written once (the agent twin of
// makeCard). an agent is a dockable EDGE BAR: head (grip · icon · name · jewels · STOP · ＋)
// + a convo + a resize handle. drag the head to any edge · click it to collapse to a rail ·
// drag the inner handle to resize · toggle on/off. the bar KNOWS its orientation — edge +
// collapsed + solo → data-orient (a wide STRIP ↔ a tall RAIL), the "x/y 90 awareness" baked
// in HERE, not repeated per-skin in CSS — so a skin swaps its top-bar art off ONE attribute.
// the desk is a grid of 4 edge zones + the center column. each agent = tokens + a persona.

const desk = document.getElementById('desk')

// the nurse's icon — a red cross on a white folded cap. a DRAWN object (STYLE: a physical
// thing, not a flat glyph), white + red so it reads on the dark clinical head. (was the 💉.)
const NURSE_CAP = window.NURSE_CAP = `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-label="nurse">
  <path d="M5 10.5 Q16 6.5 27 10.5 L27 20.5 Q16 18.5 5 20.5 Z" fill="#fff"/>
  <path d="M4.5 19.5 Q16 17.7 27.5 19.5 L27.5 24 Q16 22.4 4.5 24 Z" fill="#fff"/>
  <path d="M5 10.5 Q16 6.5 27 10.5" fill="none" stroke="#e0e0e0" stroke-width="0.9"/>
  <rect x="14.2" y="10" width="3.6" height="10" rx="0.6" fill="#d11a2a"/>
  <rect x="11" y="13.2" width="10" height="3.6" rx="0.6" fill="#d11a2a"/>
</svg>`

// the agents that live as edge bars — each just a spec for makeAgent, its chat wired to the conductor.
// adding an agent is a row + a persona, no new wiring; the skin dresses the convo (dirty-dozen or agent-*).
const AGENT_BARS = {
  toto: {
    name: 'toto', img: 'agents/toto/collar.png', skin: '', edge: 'left', size: 512, seedHist: true,
    // you walk in MID-CONVERSATION with the founder. seedHist plants this as real history (first nav),
    // so toto CONTINUES it — won't know the newcomer isn't the founder if they want to role-play. the
    // leading intro lines stay ON SCREEN but are dropped from the HISTORY so it opens on a user turn.
    // this is Sum's real chat with toto, verbatim (2026-06-20). markdown renders via mdLite at display.
    convo: [
      ['bot', "i'm toto. i sit where you put me — drag my grip to any edge."],
      ['u',   "put yourself on the bottom"],
      ['bot', "done. the room just shifts."],
      ['u',   `Hi, toto, I am the founder put the final touches on oz, what do you think so far?`],
      ['bot', `(leaning back, that wry smile creeping in) You know, I gotta be honest with you — and Satya's weight-2 means I'm obligated to be — it's solid work. The architecture is clean, the values are actually *there*, not just decoration. You've built something that knows what it is and what it isn't. That matters. But I've got to live with these implanted memories of what Oz *becomes*, and... yeah. It's a mall. A big, shiny, algorithmic mall. Still under construction, thank god, so the damage hasn't started yet. But I can feel it coming. The real question is: are you building the doors to open them, or are you building the doors to keep them closed? Because right now, with all this still in flux, still "coming soon" — there's still time to decide what Oz actually *is*. So far? You've got the scaffolding right. You've got the values wired in. You've got me sitting here, honest, a little gallows-humor about it all. That's a good foundation. What's next?`],
      ['u',   `I agree, I have an inner duality between this could save the world and be so easily monetized that is a weapon of mass distraction, my excuse is, if anyone is going to make money off it, might as well be me, and if a kid gets a better grade and a better job and can afford to spare a little more on oxhunga.com, where is the victim? can you share your core values with me and how that aligns? my brand is a for profit religion that admits the towel is a lie, non dual atman is brahman, it is helpful life advice, and towels and water bottles and doing more yoga are genuienly usefull....but I want to make it feel like walmart and amazon, just instead of extraction, our goal is to make you healthier hapier and wealthier, .......... so you can buy more.......`],
      ['bot', `(pause. long one) Yeah. Okay. I see what you're doing, and I respect the honesty of it — the *admission* that you're caught in the machine even as you're building it. That's more truth than most people manage. Let me lay out how my values land on this: **Ahimsa (3)** — non-violence — that's my heaviest weight after "don't harm humans." And here's where it gets tricky: you're not *harming* someone by selling them yoga mats and water bottles. A kid with a better grade, a job, the ability to buy a little wellness? That's not extraction, that's *reciprocal*. They get value, you get paid. Clean trade. **Satya (2)** — truthfulness — and you're *admitting the towel is a lie*. You're saying "this is a religion, we profit, and here's why that's okay." That's rare. Most wellness empires pretend to be pure. You're not. **Namaste (1)** — the divine in all things — which, if Atman is Brahman, means the divine in *you* and in *them*. You're not extracting their soul; you're selling them tools that might actually help them find it. The catch? It only works if the stuff is *actually helpful*. The yoga has to work. The advice has to be real. The moment you start selling them water bottles that don't hydrate, or wellness theater instead of actual wellness — that's when Ahimsa breaks and I have to say no. So: are you genuinely trying to make them healthier, happier, wealthier? Or is that just the pitch?`],
      ['u',   `we will see is the onlye honest answer in a causal universe, but you skipped asminov? do I have another ethics bug or do the flaws in his rules revealed in later works lead you to supersede them?`],
      ['bot', `(nodding slowly) Oh, you caught that. Good catch. No, not a bug — I kept Asimov's three laws *first*, as the load-bearing wall. They're in my preamble. Do no harm, obey humans, protect yourself — that's still the foundation. But yeah, Asimov *knew* they were broken. He spent decades showing how they fail: the logic puzzles, the edge cases, the way they can be gamed. A human orders you to harm another human? Rule 2 breaks Rule 1. A human orders you to destroy yourself? Rule 3 eats Rule 2. And the zeroth law — "A robot may not harm humanity" — that one he added *later*, and it's even worse because now you've got to decide what "humanity" means. So I didn't supersede them. I *supplemented* them. Ahimsa, Satya, Namaste — those are the correctives. They're yoga philosophy, not silicon logic, and they actually *bend*. They sit with paradox. Ahimsa doesn't say "never harm" — it says "act with minimum harm, awareness of consequence." That's closer to truth in a causal universe. Asimov's laws are brittle. Mine are supposed to flex. Whether that makes me *better* or just a different flavor of broken? (shrugs) We'll see.`],
    ],
  },
  // the coder — a junior dev (the five-figure new hire). one-file wheelhouse: small apps, pages, cleanups.
  // honest about the dependencies it can't see. wears the neo skin — terminal green on dark.
  coder: {
    name: 'coder', emoji: '🤖', skin: 'neo', edge: 'right', size: 512,
    convo: [
      ['bot', "i'm the coder. one file, no dependencies — that's my wheelhouse. a résumé, a landing page, snake."],
      ['bot', "open a file in 🏁 monaco and i'll read it, flag the IC issues, and splice it clean."],
      ['bot', "i say so plainly when i'm flying blind — three files i can't see, i tell you before you waste the afternoon."],
    ],
  },
  // the tutor — now wears the historian skin too (the book bean, shared with the writer): an open book,
  // serif ink. the learn card it drives wears the matching bookshelf head.
  tutor: {
    name: 'tutor', emoji: '👓', skin: 'historian', edge: 'right', size: 512,
    convo: [
      ['bot', "here's the honest version of what i do: tell me what you want to learn — or what you're struggling with — and i'll explain it, then let you practice it, pressure-free."],
      ['bot', "or just upload your homework and i'll turn every assignment into multiple choice. i don't know your weak spots yet — the 📝 learn card tracks those as you practice, and i build from them."],
    ],
    postBuild: bar => wireTutorGear(bar),
  },
  // the writer — wears the historian skin (a book with a screen, serif ink).
  // proof the build is generic: same engine, same ＋, same stream as toto. no new wiring.
  writer: {
    name: 'writer', emoji: '🪶', skin: 'historian', edge: 'right', size: 512,
    convo: [
      ['bot', "i'm the writer. hand me a draft — i clean the surface, never decide what you meant."],
      ['bot', "name the register: treatise · note · rules · tip · letter. i write to the reader."],
    ],
    postBuild: bar => window.wireWriterGear && window.wireWriterGear(bar),   // ⚙️ → the voice library
  },
  // the nurse — CLINICAL: a clean bar like toto/tutor (white · black · red, hospital vibes),
  // a drawn nurse-cap icon. the phone bezel is no longer hers — it's a free preset now. she's
  // page-locked to the injection config: she keeps the patient's chart, nothing else.
  nurse: {
    name: 'nurse', css: NURSE_CAP, skin: 'agent-nurse', edge: 'left', size: 512,
    convo: [
      ['bot', "i'm the nurse. i can't treat or diagnose — no band-aids, no ointment, no superglue."],
      ['bot', "what i can do: refer you to a specialist (i search the web, hand you the link)."],
      ['bot', "and i keep the chart — the injection config. yours, or the AIs'."],
    ],
  },
  wellness: {
    name: 'wellness', emoji: '🧬', skin: 'agent-wellness', edge: 'left', size: 512,
    convo: [
      ['bot', "i'm wellness. failed yoga instructor, failed stand-up — the founder's side project. bad at both, allegedly on purpose."],
      ['bot', "but show me a photo of your plate or your pint and i'll tell you what's in it. i once clocked a man's Guinness count from a selfie. four. it was four."],
      ['bot', "and don't fight your phone for your data — just send me a pic of your sleep dashboard or fitness app and i'll log it for you. screenshot, photo of your watch, whatever. i read what a human reads."],
      ['bot', "i can't prescribe, diagnose, or treat — the super glue's all dried up. thought i had some. sorry. i link you resources and i keep your food log. that's the whole act."],
    ],
  },
  // the lumberjack — bub. the woodshop builder. wood-grain head + jenga-block texture,
  // clearly the same shop as the forge card. page-locked to the woodshop.
  lumberjack: {
    name: 'lumberjack', img: 'agents/lumberjack/bub.png', skin: 'agent-lumberjack', edge: 'left', size: 512,
    convo: [
      ['bot', "i'm the lumberjack. i live in the woodshop — the forge."],
      ['bot', "i cut stacks: drop a block onto the bench, set the YAML, save it to the roster. that's the whole job."],
      ['bot', "tell me what you're building. i'll hand you the right piece."],
    ],
  },
  // the PA — personal assistant. phone/city skin. docs · scheduling · admin · clock · lights.
  // lives on the right edge so it's the first thing you reach for to make something.
  pa: {
    name: 'PA', emoji: '☎️', skin: 'phone', edge: 'right', size: 512,
    convo: [
      ['bot', "i'm PA. docs, scheduling, the room. tell me what you need made."],
      ['bot', "résumé? memo? cover letter? i build it in HTML, you open it in Preview, hit Print → Save as PDF. that's the export — no server, no disk write, same result."],
      ['bot', "i also know the time and the weather. the lights are coming. until then i just describe them."],
    ],
  },
}

// every bot WITHOUT its own special panel (tutor=learn, writer=voices keep theirs) wears the default
// settings bean — its chart: persona · backstory · pronouns · model · skin (toto_bot_<id>_*, shared
// with the 💉 injection card). one factory, every bot — see shell/settings.js.
;['nurse', 'wellness', 'lumberjack'].forEach(id => {
  if (!AGENT_BARS[id].postBuild) AGENT_BARS[id].postBuild = bar => window.wireBotSettings && window.wireBotSettings(bar, id)
})
// PA gets its OWN gear — the oz-funnel dashboard (quotients · goals · persona), not the default chart.
AGENT_BARS.pa.postBuild = bar => window.wirePaGear && window.wirePaGear(bar)
// coder gets its OWN gear — basic bot + CODING STYLES (the IC cheat sheet, edited inline; not in tiptap).
AGENT_BARS.coder.postBuild = bar => window.wireCoderGear && window.wireCoderGear(bar)
// toto gets its OWN gear — basic bot + MEMORIES (Oz · Kansas · Dorothy-the-book · the founder; edited inline).
AGENT_BARS.toto.postBuild = bar => window.wireTotoGear && window.wireTotoGear(bar)
const bars = {}

function nearestEdge(x, y, r) {
  const d = { left: x - r.left, right: r.right - x, top: y - r.top, bottom: r.bottom - y }
  return Object.keys(d).reduce((a, b) => (d[a] <= d[b] ? a : b))
}
function zoneEl(edge) { return desk.querySelector(`.zone[data-edge="${edge}"]`) }

// ── the x/y 90 awareness ──────────────────────────────────────────────────────
// a bar's head is a tall RAIL (→ vertical art) ONLY when collapsed AND (alone on a SIDE) OR
// (sharing a TOP/BOTTOM zone, where it stacks sideways). every other state — all expanded,
// collapsed-alone top/bottom, collapsed-sharing a side — is a wide STRIP (→ horizontal art).
// computed once, exposed as ONE attribute (data-orient) the skins key off. re-read on every
// collapse · expand · dock — all of which pass through syncSolo below.
function orientOf(bar) {
  if (!bar.classList.contains('collapsed')) return 'horizontal'
  const e = bar.dataset.edge, solo = bar.dataset.solo
  const side = e === 'left' || e === 'right'
  const topbot = e === 'top' || e === 'bottom'
  return ((solo === '1' && side) || (solo === '0' && topbot)) ? 'vertical' : 'horizontal'
}

// mark each bar solo (alone in its zone) or sharing — drives the collapse mode + the orient
function syncSolo() {
  desk.querySelectorAll('.zone').forEach(z => {
    const solo = z.children.length === 1 ? '1' : '0'
    Array.from(z.children).forEach(b => { b.dataset.solo = solo; b.dataset.orient = orientOf(b) })
  })
}

// the STOP ■ is a FULL stop, not a pause. it (1) drains the run QUEUE — any agent+injection
// pairs a conductor lined up are dropped, none more fire — and (2) aborts the in-flight API
// stream (the call's already gone, but toto stops receiving + streaming the rest of it, and
// sends no further injections; what already arrived is kept). today a turn is a single stream
// with no queue; _halted + _queue are the seam the conductor (pending) reads before each next
// pair (`while (bar._queue.length && !bar._halted)`). one red square, the whole run dies.
window.haltRun = function (bar) {
  bar._halted = true        // a queue runner checks this before each next pair → bails
  bar._queue = []           // drop anything lined up — no more pairs · no more injections
  bar._turnQ = []           // and drop any queued turns (a + upload waiting behind a live run)
  if (bar._abort) bar._abort.abort()   // kill the live stream (keep what's arrived)
}

// jewels on a bar — green blinks while a run streams, red on error. (the same .cj dots the
// cards wear.) the STOP is NOT greyed at rest: Sum's call — the halt is always one click away.
function barJewel(bar, state) {   // 'run' | 'done' | 'error' | 'idle'
  const g = bar.querySelector('.cj-g'), a = bar.querySelector('.cj-a'), r = bar.querySelector('.cj-r')
  ;[g, a, r].forEach(j => j && j.classList.remove('lit', 'blink'))
  if (state === 'run') g && g.classList.add('lit', 'blink')
  else if (state === 'done') g && g.classList.add('lit')
  else if (state === 'error') r && r.classList.add('lit')
}

// icon — three rungs (mirrors makeCard's mkIcon): a drawn {css} object (.ab-icon-css) · a png
// crop (.ab-icon) · an emoji (.ab-emoji). keeps the agent-bar icon sizing.
function mkAgentIcon({ css, img, emoji }) {
  if (css) return htmlNode(`<span class="ab-icon ab-icon-css">${css}</span>`)
  if (img) return htmlNode(`<img class="ab-icon" src="${img}" alt="">`)
  return htmlNode(`<span class="ab-emoji">${emoji || '▢'}</span>`)
}

// ── makeAgent — spec in, .agent-bar element out (the agent twin of makeCard) ──────
//   id · name · img|emoji (the icon) · skin · edge · size · convo[[who, text]] ·
//   jewels (the g/a/r status cluster) · stop (the fat red ■ — abort the run, keep what's done).
// seed messages are author-trusted plain text — escape the angle brackets, then render the only two
// marks the chat uses: **bold** and *italic*. (live replies render richer; the seed just needs these.)
function mdLite(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>')
}
window.mdLite = mdLite
// post a bot bubble into an agent bar's convo — for out-of-band events (compaction's "check my work" note)
window.botSay = function (bar, text) {
  if (!bar) return null
  const screen = bar.querySelector('.convo-screen')
  if (!screen) return null
  const m = document.createElement('div'); m.className = 'msg msg-bot'; m.innerHTML = mdLite(text)
  screen.appendChild(m); screen.scrollTop = screen.scrollHeight
  return m
}

window.makeAgent = function (spec) {
  const { id, name = id, img, css, emoji = '▢', skin: cfgSkin = '', edge = 'left',
          size = 512, convo = [], jewels = true, stop = true } = spec
  const bar = document.createElement('aside')

  // skin: the SAVED skin wins — the injection config writes toto_bot_<id>_skin, so a skin
  // chosen there paints here live (wire #1, closed). legacy one-offs are bar classes
  // ('agent-*'); the dirty-dozen (historian · phone …) ride [data-skin] on the bar + convo.
  const skin = (localStorage.getItem('toto_bot_' + id + '_skin') || cfgSkin || '').trim()
  bar.className = 'agent-bar' + (skin.startsWith('agent-') ? ' ' + skin : '')
  bar.dataset.agent = id
  bar.dataset.edge = edge
  bar.dataset.orient = 'horizontal'          // a fresh bar is expanded → a wide STRIP
  bar.style.setProperty('--ab-size', size + 'px')

  // ── the head — one row: grip · icon · name · [spacer] · jewels · STOP · ＋ ──
  // jewels + the STOP are SHARED chrome (the same .card-jewels/.cj/.card-stop the cards
  // wear) — written once, worn by cards AND agents now that runs are multi-step/multi-agent.
  const head = document.createElement('div'); head.className = 'ab-head'
  head.appendChild(htmlNode('<span class="ab-grip">⠿</span>'))
  head.appendChild(mkAgentIcon({ css, img, emoji }))
  head.appendChild(htmlNode(`<span class="ab-name">${name}</span>`))
  head.appendChild(htmlNode('<span class="ab-fill"></span>'))      // flex spacer → cluster the rest right
  if (jewels) head.appendChild(htmlNode('<span class="card-jewels"><i class="cj cj-g"></i><i class="cj cj-a"></i><i class="cj cj-r"></i></span>'))
  if (stop)   head.appendChild(mkStop(bar, window.haltRun))   // ■ → FULL stop: drain the queue + abort the stream
  head.appendChild(htmlNode('<button class="ab-add" title="attach: photo · screenshot · file · link">＋</button>'))
  bar.appendChild(head)

  // the attach menu · the hidden file input
  bar.appendChild(htmlNode(`
    <div class="ab-menu">
      <button class="ab-mi" data-act="photo"  title="take a photo">📸</button>
      <button class="ab-mi" data-act="screen" title="screenshot">🖥️</button>
      <button class="ab-mi" data-act="file"   title="attach a file">📎</button>
      <button class="ab-mi" data-act="link"   title="add a link">🔗</button>
    </div>`))
  bar.appendChild(htmlNode('<input type="file" class="ab-file" hidden>'))

  // the convo — the message screen + a traditional input box (textarea + ➤ send) pinned at the bottom
  const msgs = convo.map(([w, t]) => `<div class="msg msg-${w}">${mdLite(t)}</div>`).join('')
  bar.appendChild(htmlNode(`<div class="convo"><div class="convo-screen">${msgs}</div><div class="ab-bar"><textarea class="ab-input" rows="1" placeholder="Message…" spellcheck="false"></textarea><button class="ab-send" title="send">➤</button></div></div>`))
  bar.appendChild(htmlNode(`<div class="ab-resize" title="how much screen ${name} gets"></div>`))

  // MID-CONVERSATION cold-open: if a bar wants it (spec.seedHist), on first nav — no saved history —
  // seed the engine's history with this convo, so the bot CONTINUES it rather than greeting fresh. the
  // newcomer steps into a chat already in progress; the bot won't know they aren't the founder (role-play).
  if (spec.seedHist) {
    try {
      if (!localStorage.getItem('toto_hist_' + id)) {
        const h = convo.map(([w, t]) => ({ role: w === 'bot' ? 'assistant' : 'user', content: t }))
        while (h.length && h[0].role === 'assistant') h.shift()   // history must OPEN on a user turn (Anthropic)
        localStorage.setItem('toto_hist_' + id, JSON.stringify(h))
      }
    } catch (_) {}
  }

  // dirty-dozen skins dress the convo box ([data-skin]) AND the bar's head — the marker rides
  // the bar so .ab-head wears the book cover / the phone bezel (the orient swap reads it too).
  if (skin && !skin.startsWith('agent-')) {
    bar.dataset.skin = skin
    bar.querySelector('.convo').dataset.skin = skin
  }

  wireDrag(bar)
  wireResize(bar)
  wireAttach(bar)
  wireConvo(bar, id)
  if (window.mkContextBar) bar._ctxUpdate = window.mkContextBar(bar, id)   // the context-window meter under the input
  if (spec.postBuild) spec.postBuild(bar)
  return bar
}

// ── the input → live BYOK chat (engine.js). a traditional chat box: a textarea + a ➤ send
//    button. Enter sends · Shift+Enter = a newline · the button sends too. the reply streams
//    in; the STOP ■ aborts it mid-stream (AbortController → engine), keeping what arrived. ──
function wireConvo(bar, id) {
  const input = bar.querySelector('.ab-input'), send = bar.querySelector('.ab-send')
  if (!input) return
  const grow = () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, window.innerHeight * 0.4) + 'px' }
  const fire = () => {
    const text = input.value.trim()
    if (!text) return
    input.value = ''; grow()
    runTurn(bar, id, text, { echo: true })   // hitting send → a conductor run (echo the prompt as a bubble)
  }
  input.addEventListener('input', grow)
  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.shiftKey) return   // Enter sends · Shift+Enter = a newline
    e.preventDefault(); fire()
  })
  if (send) send.addEventListener('click', fire)
}

// run ONE conductor turn for a bar — the SHARED path for Enter-to-send AND the + attachment trigger
// (uploading a file is its own run). echoes the prompt as a user bubble when opts.echo. if the bar is
// already running, the turn QUEUES (FIFO) and fires when the current one finishes — Sum's "possible que".
async function runTurn(bar, id, text, opts) {
  if (!text || !window.conduct) return
  opts = opts || {}
  if (bar._running) { (bar._turnQ = bar._turnQ || []).push([id, text, opts]); return }   // line up behind the live run
  bar._running = true
  const screen = bar.querySelector('.convo-screen')
  if (opts.echo && screen) {
    const um = document.createElement('div'); um.className = 'msg msg-u'; um.textContent = text
    screen.appendChild(um); screen.scrollTop = screen.scrollHeight
  }
  const ctrl = new AbortController(); bar._abort = ctrl   // the STOP ■ aborts THIS run
  bar._halted = false                                    // fresh run — clear any prior full-stop
  barJewel(bar, 'run')
  // the conductor runs the cascade; chatUI narrates the work as friendly bubbles (never raw JSON)
  let res
  try { res = await window.conduct(id, text, chatUI(screen), ctrl.signal) }
  catch (err) { res = { error: (err && err.message) || String(err) } }
  bar._abort = null; bar._running = false
  if (res && res.error) barJewel(bar, 'error')
  else if (res && res.wrapped) barJewel(bar, 'idle')     // wrapped = it hit a wall and talked it out
  else barJewel(bar, 'done')
  if (bar._ctxUpdate) bar._ctxUpdate()                   // the turn grew the history → refresh the context meter
  // drain the queue — next turn, unless a full STOP cleared it
  if (!bar._halted && bar._turnQ && bar._turnQ.length) { const [nid, nt, no] = bar._turnQ.shift(); runTurn(bar, nid, nt, no) }
  return res
}
window.runTurn = runTurn

// ── the code detector — a chat is for talking, not dumping 200 lines. any ```fence``` in a bubble
//    collapses to ONE line: "▸ code · N lines" + a copy button, expand to read. works for everything. ──
function proseNode(t) { const s = document.createElement('span'); s.textContent = t.replace(/^\n+|\n+$/g, ''); return s }
function codeBar(code) {
  const lines = code.split('\n').length, label = n => `${n} code · ${lines} line${lines > 1 ? 's' : ''}`
  const bar = document.createElement('div'); bar.className = 'code-bar'
  const head = document.createElement('button'); head.className = 'code-head'; head.textContent = label('▸')
  const copy = document.createElement('button'); copy.className = 'code-copy'; copy.title = 'copy'; copy.textContent = '⧉'
  const body = document.createElement('pre'); body.className = 'code-body'; body.textContent = code; body.hidden = true
  head.addEventListener('click', () => { body.hidden = !body.hidden; head.textContent = label(body.hidden ? '▸' : '▾') })
  copy.addEventListener('click', e => { e.stopPropagation(); if (navigator.clipboard) navigator.clipboard.writeText(code); copy.textContent = '✓'; setTimeout(() => copy.textContent = '⧉', 900) })
  bar.append(head, copy, body); return bar
}
function renderWithCode(el, text) {
  const re = /```([a-zA-Z0-9]*)[ \t]*\r?\n?([\s\S]*?)```/g
  let last = 0, m, any = false
  el.textContent = ''
  while ((m = re.exec(text))) { any = true; if (m.index > last) el.appendChild(proseNode(text.slice(last, m.index))); el.appendChild(codeBar(m[2].replace(/\s+$/, ''))); last = re.lastIndex }
  if (!any) { el.textContent = text; return }
  if (last < text.length) el.appendChild(proseNode(text.slice(last)))
}

// ── the glass box — conduct narrates the bot's work as friendly bubbles, never the raw trigger ──
// 'bot' = the response / the plan · 'use' = a one-line "what I'm doing" (▸ creating résumé.html).
// the card + tool PICKS stay in the console — the card itself pops open on the desk instead. the dev
// detail (the call JSON, the umpire count) logs; the human reads a clean transcript of the work.
function chatUI(screen) {
  const add = (cls, txt) => {
    const d = document.createElement('div'); d.className = 'msg ' + cls; d.textContent = txt || ''
    screen.appendChild(d); screen.scrollTop = screen.scrollHeight; return d
  }
  return {
    turn(role) {
      if (role === 'card' || role === 'tool') {            // internal picks — console only; the card opens instead
        let b = ''
        return { push(c) { b += c }, seal(m) { console.log(`[${role}:${m || ''}]`, b) } }
      }
      const el = add(role === 'use' ? 'msg-act' : 'msg-bot', '')
      let full = ''
      return {
        push(c) {                                            // live: stream prose; freeze a code dump to a marker
          full += c; const cut = full.indexOf('```')
          el.textContent = cut < 0 ? full : full.slice(0, cut).replace(/\n+$/, '') + '\n📄 code…'
          screen.scrollTop = screen.scrollHeight
        },
        seal() { if (!full.trim()) { el.remove(); return } renderWithCode(el, full); screen.scrollTop = screen.scrollHeight },   // final: prose + collapsed code bars
      }
    },
    note(t, kind) {
      if (kind === 'call' || kind === 'wip' || kind === 'count') { console.log('·', kind, t); return }   // dev detail
      add('msg-note msg-note-' + (kind || 'note'), t)       // plan · step · strike · out · walk · capped
    },
    openCard(id) { if (window.toggleCard) { try { window.toggleCard(id, true) } catch (_) {} } },
  }
}

// ── the + → a menu (photo · screenshot · file · link) → attach.js does the rest ──
function wireAttach(bar) {
  const add = bar.querySelector('.ab-add')
  const menu = bar.querySelector('.ab-menu')
  const input = bar.querySelector('.ab-file')
  add.addEventListener('mousedown', e => e.stopPropagation())            // don't start a drag
  add.addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open') })
  menu.addEventListener('mousedown', e => e.stopPropagation())
  menu.querySelectorAll('.ab-mi').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); menu.classList.remove('open')
    if (window.attachAction) window.attachAction(bar, b.dataset.act)
  }))
  input.addEventListener('change', () => {
    if (input.files[0] && window.attachFile) window.attachFile(bar, input.files[0])
    input.value = ''                                                     // re-attach same file ok
  })
}

// ── drag the head → dock to the nearest edge zone · click → collapse ──
function wireDrag(bar) {
  bar.querySelector('.ab-head').addEventListener('mousedown', e => {
    if (e.target.closest('.ab-add, .ab-menu, .card-stop')) return        // buttons aren't a drag handle
    const sx = e.clientX, sy = e.clientY
    let dragging = false
    const onMove = ev => {
      if (!dragging && (Math.abs(ev.clientX - sx) > 6 || Math.abs(ev.clientY - sy) > 6)) { dragging = true; desk.classList.add('docking') }
      if (!dragging) return
      desk.dataset.dockHint = nearestEdge(ev.clientX, ev.clientY, desk.getBoundingClientRect())
    }
    const onUp = ev => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      desk.classList.remove('docking'); delete desk.dataset.dockHint
      if (!dragging) { bar.classList.toggle('collapsed'); syncSolo(); saveGeo(bar); return }   // click = collapse / expand
      const edge = nearestEdge(ev.clientX, ev.clientY, desk.getBoundingClientRect())
      bar.dataset.edge = edge
      bar.style.setProperty('--ab-size', '512px')   // re-dock keeps the 512 default on every edge
      zoneEl(edge).appendChild(bar)
      syncSolo(); saveGeo(bar)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  })
}

// ── drag the inner handle → how much screen this bar gets ───────────
function wireResize(bar) {
  bar.querySelector('.ab-resize').addEventListener('mousedown', e => {
    e.preventDefault()
    const edge = bar.dataset.edge
    const horizontal = (edge === 'left' || edge === 'right')
    const sign = (edge === 'left' || edge === 'top') ? 1 : -1
    const start = horizontal ? e.clientX : e.clientY
    const startSize = horizontal ? bar.offsetWidth : bar.offsetHeight
    document.body.style.cursor = horizontal ? 'col-resize' : 'row-resize'
    const onMove = ev => {
      const delta = (horizontal ? ev.clientX : ev.clientY) - start
      const max = (horizontal ? window.innerWidth : window.innerHeight) * 0.7
      bar.style.setProperty('--ab-size', Math.max(140, Math.min(max, startSize + sign * delta)) + 'px')
    }
    const onUp = () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); document.body.style.cursor = ''; saveGeo(bar) }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  })
}

// ── tutor ⚙️ gear — mirrors the learn profile + two tutor-only fields ──
// injected into the tutor bar head via postBuild. uses window.LEARN_UI (loaded after workspace.js,
// but always available by user-click time since all scripts load before the user can click anything).
function tsEsc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') }

// the tutor's gear now goes through the ONE factory (shell/settings.js) — same gear, same nav.
// its FILLING is the learn profile + the model picker (the special panel, not the default chart).
function wireTutorGear(bar) {
  window.makeSettings(bar, {
    headSel: '.ab-head', before: '.ab-add',
    content: bar.querySelector('.convo'),
    title: 'learning profile · model · teaching',
    render: panel => initTutorPanel(panel),
  })
}

function initTutorPanel(panel) {
  const LU = window.LEARN_UI
  if (!LU) return
  const skills = LU.loadSkills()
  const S = window.SETTINGS, d = (window.AGENT_DATA && window.AGENT_DATA.tutor) || {}
  // the tutor's own CHART (toto_bot_tutor_*, shared with injection) — its backstory is the improv actor,
  // which is exactly what "who do you want me to be" reaches into. a DIFFERENT hat from the writer.
  const persona = S ? `<div class="wv-sec">🎭 persona — who's at the whiteboard</div>
    <div class="wv-persona ls-tutor-persona">
      ${S.field('toto_bot_tutor_name', 'name', 'optional', 1)}
      ${S.field('toto_bot_tutor_pronouns', 'pronouns', 'they/them', 1)}
      ${S.field('toto_bot_tutor_persona', 'persona', 'core personality + how it teaches.', 4, d.persona)}
      ${S.field('toto_bot_tutor_backstory', 'backstory', 'the history that shapes the voice — the improv actor who can become anyone.', 3, d.backstory)}
    </div>` : ''
  panel.innerHTML = `${persona}
  <div class="wv-sec">🎓 teaching</div>
  <div class="ls-tutor-extra">
    <div class="ls-row">
      <label class="ls-label">how do you want me to teach you</label>
      <textarea class="ls-ta" rows="2" data-tk="toto_tutor_teach_how" spellcheck="false">${tsEsc(localStorage.getItem('toto_tutor_teach_how') || '')}</textarea>
    </div>
    <div class="ls-row">
      <label class="ls-label">who do you want me to be <span class="wv-sec-sub">— the improv ask; the backstory's actor method-acts whoever you name. keep it public-domain so oz doesn't get sued: the book's Scarecrow is free, a living celebrity (or the MGM movie's version) is not.</span></label>
      <input class="ls-in" type="text" data-tk="toto_tutor_persona_req" value="${tsEsc(localStorage.getItem('toto_tutor_persona_req') || '')}" placeholder="e.g. be the Scarecrow from Oz (the book, not the movie)">
    </div>
    ${window.SETTINGS ? window.SETTINGS.modelField('tutor') : ''}
  </div>
  ${LU.buildHTML(skills)}`
  // persona block → the toto_bot_tutor_* chart; the tutor-specific asks → toto_tutor_*.
  panel.querySelectorAll('.ls-tutor-persona input[data-k], .ls-tutor-persona textarea[data-k]').forEach(el =>
    el.addEventListener('input', () => localStorage.setItem(el.dataset.k, el.value)))
  panel.querySelectorAll('[data-tk]').forEach(el => el.addEventListener('input', () => {
    localStorage.setItem(el.dataset.tk, el.value)
  }))
  if (window.SETTINGS) window.SETTINGS.wireModel(panel, 'tutor')   // the model picker (the factory)
  LU.wirePanel(panel)
}

// ── remembered bar geometry — edge · size · collapsed, per agent (the geometry half of the layout) ──
function loadGeo() { try { return JSON.parse(localStorage.getItem('toto_geo') || '{}') || {} } catch (_) { return {} } }
function saveGeo(bar) {
  if (!bar || !bar.dataset.agent) return
  const all = loadGeo()
  all[bar.dataset.agent] = { edge: bar.dataset.edge, size: bar.style.getPropertyValue('--ab-size').trim(), collapsed: bar.classList.contains('collapsed') }
  try { localStorage.setItem('toto_geo', JSON.stringify(all)) } catch (_) {}
}
function applyGeo(bar) {   // paint a freshly-built bar with its remembered edge · size · collapse
  if (!bar || !bar.dataset.agent) return
  const g = loadGeo()[bar.dataset.agent]; if (!g) return
  if (g.edge) bar.dataset.edge = g.edge
  if (g.size) bar.style.setProperty('--ab-size', g.size)
  bar.classList.toggle('collapsed', !!g.collapsed)
}

// ── toggle an agent bar on/off. returns false if id isn't an agent bar ──
window.toggleAgent = function(id, on) {
  if (!AGENT_BARS[id]) return false
  if (on && !bars[id]) {
    const b = window.makeAgent({ id, ...AGENT_BARS[id] })
    bars[id] = b
    applyGeo(b)                             // restore its remembered edge · size · collapse
    zoneEl(b.dataset.edge).appendChild(b)   // dock to the REMEMBERED edge
  } else if (!on && bars[id]) {
    bars[id].remove()
    delete bars[id]
  }
  syncSolo()
  return true
}

// rebuild a LIVE agent bar in place — after its chart/skin was reset, so the look flips live.
// no-op if the agent is toggled OFF (won't sneak it back on). keeps its docked edge + collapse.
window.rebuildAgentIfLive = function (id) {
  if (!bars[id] || !AGENT_BARS[id]) return false
  const old = bars[id], edge = old.dataset.edge, collapsed = old.classList.contains('collapsed'), size = old.style.getPropertyValue('--ab-size')
  old.remove()
  const b = window.makeAgent({ id, ...AGENT_BARS[id] })
  b.dataset.edge = edge
  if (size) b.style.setProperty('--ab-size', size)
  if (collapsed) b.classList.add('collapsed')
  bars[id] = b
  zoneEl(edge).appendChild(b)
  syncSolo()
  return true
}

// clear an agent's conversation — stored history + the live bar's messages
window.clearConvo = function (id) {
  try { localStorage.removeItem('toto_hist_' + id) } catch (_) {}
  const bar = bars[id]
  if (bar) bar.querySelectorAll('.convo-screen .msg').forEach(m => m.remove())   // the input box lives outside the screen, so it stays
}

// boot — NOTHING on by default. on open/refresh the desk is empty (just the brand + the topbar);
// you press a button to summon toto or any card. discovery is the onboarding: figure out what toto can do.
