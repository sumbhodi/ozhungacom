// context-bar.js — a color-coded context-window meter under each agent's input. shows how full the model's
// context is (the injection head + the chat history, ~4 chars/token, vs the model's window).
//   TRIM mode    → the full window as a green→amber→red bar; [✂️ trim now] asks WHERE (middle/beginning)
//                  and HOW MANY pairs to drop — a real edit to the SAVED history.
//   COMPACT mode → the same bar plus a marker at the compact threshold (the %); [🪗 compact now] folds the
//                  older middle into one AI summary, keeping the recent tail.
// per-agent: reads toto_inj_histmode/turns/histpct_<id> (the 💉 injection Conversation block).

;(function () {
  // rough context windows by model family (tokens). a default covers the rest.
  function ctxWindow(model) {
    const m = (model || '').toLowerCase()
    if (m.includes('gemini')) return 1000000
    if (m.startsWith('claude')) return 200000
    if (m.startsWith('o1') || m.startsWith('o3')) return 200000
    if (m.includes('gpt')) return 128000
    return 128000
  }
  const ig = (k, id) => { try { return localStorage.getItem('toto_inj_' + k + '_' + id) || '' } catch (_) { return '' } }
  function snapshot(id) {
    let h = []; try { h = JSON.parse(localStorage.getItem('toto_hist_' + id) || '[]') } catch (_) {}
    const histChars = h.reduce((a, m) => a + ('' + (m.content || '')).length, 0)
    let sysChars = 0; try { sysChars = window.compileChart ? window.compileChart(id).length : 0 } catch (_) {}
    return { tok: Math.ceil((histChars + sysChars) / 4), pairs: Math.floor(h.length / 2), h }
  }
  const kt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : '' + n
  const norm = msgs => {   // collapse consecutive same-role + open on a user turn (Anthropic-valid)
    const out = []
    msgs.forEach(m => { if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += '\n\n' + m.content; else out.push({ role: m.role, content: m.content }) })
    while (out.length && out[0].role === 'assistant') out.shift()
    return out
  }

  window.mkContextBar = function (bar, id) {
    const convo = bar.querySelector('.convo'); if (!convo) return () => {}
    const wrap = document.createElement('div'); wrap.className = 'ctx-bar'
    wrap.innerHTML = `<div class="ctx-track"><div class="ctx-fill"></div><div class="ctx-mark" hidden></div></div>
      <div class="ctx-row"><span class="ctx-label"></span><button class="ctx-act" type="button"></button></div>`
    convo.appendChild(wrap)   // below the input, at the bottom of the bot's convo
    const fill = wrap.querySelector('.ctx-fill'), mark = wrap.querySelector('.ctx-mark')
    const label = wrap.querySelector('.ctx-label'), act = wrap.querySelector('.ctx-act')

    function update() {
      const win = ctxWindow(localStorage.getItem('toto_bot_' + id + '_model') || '')
      const { tok, pairs } = snapshot(id)
      const pct = Math.min(100, Math.round(tok / win * 100))
      fill.style.width = pct + '%'
      fill.dataset.level = pct < 50 ? 'ok' : pct < 80 ? 'warn' : 'hot'
      const compact = ig('histmode', id) === 'compact'
      const thr = Math.max(10, Math.min(95, parseInt(ig('histpct', id) || '70', 10) || 70))
      mark.hidden = !compact; if (compact) mark.style.left = thr + '%'
      label.textContent = `${kt(tok)} / ${kt(win)} · ${pct}%${compact ? ` · compacts at ${thr}%` : ''} · ${pairs} pairs`
      act.textContent = compact ? '🪗 compact now' : '✂️ trim now'
      act.dataset.mode = compact ? 'compact' : 'trim'
    }
    act.addEventListener('click', () => act.dataset.mode === 'compact' ? compactNow(bar, id, act, update) : trimNow(id, update))
    if (window.onPulse) window.onPulse('ctx', () => { if (document.body.contains(wrap)) update() })   // mode/turn/% change → refresh
    update()
    return update
  }

  function trimNow(id, update) {
    let h = []; try { h = JSON.parse(localStorage.getItem('toto_hist_' + id) || '[]') } catch (_) {}
    const pairs = Math.floor(h.length / 2)
    if (pairs < 2) { alert('not enough history to trim yet.'); return }
    const where = (prompt('trim from the (m)iddle or the (b)eginning?', 'm') || '').trim().toLowerCase()[0]
    if (where !== 'm' && where !== 'b') return
    const n = Math.max(1, Math.min(pairs - 1, parseInt(prompt('how many pairs to drop?', '5') || '0', 10) || 0))
    if (!n) return
    const drop = 2 * n
    let out
    if (where === 'b') out = h.slice(drop)
    else { const mid = Math.floor((h.length - drop) / 2); out = h.slice(0, mid).concat(h.slice(mid + drop)) }
    try { localStorage.setItem('toto_hist_' + id, JSON.stringify(norm(out))) } catch (_) {}
    if (window.pulse) window.pulse('ctx')
    update()
  }

  // write/replace the agent's durable "session memory" note → it lives in the injection (survives), and
  // shows in the agent's tray in the 💉 injection card. this is the "update notes before compact" step.
  function saveSessionMemory(agentId, body) {
    let notes = []; try { const a = JSON.parse(localStorage.getItem('toto_notes') || '[]'); if (Array.isArray(a)) notes = a } catch (_) {}
    const name = 'session-mem-' + agentId, ex = notes.find(n => n.name === name)
    if (ex) { ex.body = body; ex.on = true }
    else notes.push({ folder: 'session-memory', name, display: '📌 session memory', body, on: true, owner: agentId, source: 'ai' })
    try { localStorage.setItem('toto_notes', JSON.stringify(notes)) } catch (_) {}
  }

  async function compactNow(bar, id, act, update) {
    let h = []; try { h = JSON.parse(localStorage.getItem('toto_hist_' + id) || '[]') } catch (_) {}
    if (h.length < 6) { alert('not enough to compact yet — keep chatting.'); return }
    const keep = 4, head = h.slice(0, h.length - keep), tail = h.slice(-keep)
    const transcript = head.map(m => (m.role === 'user' ? 'User' : 'Assistant') + ': ' + m.content).join('\n')
    const orig = act.textContent; act.textContent = '… folding'; act.disabled = true
    let out = ''
    try {
      // NOT slim — the agent's FULL injection is the system context, so it knows what already survives + writes
      // with its OWN model. it returns the memory note THEN a CHECK line: an "only-we-would-know" question/joke
      // from THIS convo so the user can verify the memory landed. (the seed of authenticated persistence —
      // the shared-secret is encryption baked into the demo, same lineage as the neurotwin.)
      const res = window.engineRaw ? await window.engineRaw({ agentId: id, nopace: true,
        extra: 'The system context above is your STANDING chart — persona, notes, files, prior session memory — and it SURVIVES this compaction. Read the conversation below and do TWO things:\n1) Write a tight memory note of ONLY what is NOT already in your chart: new facts, decisions, names, numbers, preferences, open threads. Fold in any prior "session memory" so this one note replaces it.\n2) On a FINAL line beginning exactly with "CHECK:" write ONE short, playful question or inside-joke drawn from THIS conversation — something only the two of you would know — that lets the user confirm the memory landed right. One sentence. No preamble anywhere.',
        messages: [{ role: 'user', content: transcript }] }) : null
      out = (res && res.text || '').trim()
    } catch (_) {}
    act.disabled = false; act.textContent = orig
    if (!out) { alert('compact failed — try again.'); return }
    // split the durable note from the CHECK challenge
    const ci = out.search(/\n?\s*CHECK:/i)
    const summary = (ci >= 0 ? out.slice(0, ci) : out).trim()
    const check = ci >= 0 ? out.slice(ci).replace(/^[\s\S]*?CHECK:\s*/i, '').trim() : ''
    saveSessionMemory(id, summary)                 // the durable memory lives in the injection now…
    // the bot says what happened + asks the user to check its work (transparency + the shared-secret verify)
    const verify = '📌 I just folded our earlier conversation into a memory note — it lives in my 💉 injection tray, yours to edit or ✕ anytime. The recent turns stay as-is.' +
      (check ? '\n\nGut-check that I kept the right thread — ' + check : '\n\nGive it a look and tell me if I dropped anything that mattered.')
    if (window.botSay) window.botSay(bar, verify)
    try { localStorage.setItem('toto_hist_' + id, JSON.stringify(norm(tail.concat({ role: 'assistant', content: verify })))) } catch (_) {}   // tail + the note (norm merges if it lands beside an assistant turn → stays Anthropic-valid)
    if (window.pulse) { window.pulse('library'); window.pulse('ctx') }   // refresh the injection notes + the meter
    update()
  }
})()
