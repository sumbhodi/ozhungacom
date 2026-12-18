// search.js — the web-search crayon box. ONE seam: searchWeb(engine, query) → clean text the model can read.
// the model picks the crayon that fits the task (the 2x4 lists when to use each). engines verified browser-direct
// via live Origin:null probes: tavily (CORS *), jina (null-echo), duckduckgo (*), wikipedia (*). this is the
// Layer-2 engine room — the conductor's search fence (next) calls it; native Anthropic/OpenRouter search is separate.
//
// keys live in ⚙️ settings (BYOK, localStorage) — tavily + jina need a free key; duckduckgo + wikipedia are keyless,
// so search NEVER hard-fails even with nothing configured. on Tauri the SAME call routes through Rust (no CORS) → any engine.

;(function () {
  const key = k => { try { return localStorage.getItem(k) || '' } catch (_) { return '' } }
  const enc = encodeURIComponent
  const strip = s => String(s || '').replace(/<[^>]+>/g, '').trim()

  // TAVILY — best general web for a non-native model. LLM-native; optional one-shot synthesized answer.
  async function tavily(q) {
    const k = key('toto_tavily_key'); if (!k) throw new Error('no Tavily key — add one in ⚙️ settings (free at tavily.com).')
    const r = await fetch('https://api.tavily.com/search', {
      method: 'POST', headers: { 'Authorization': 'Bearer ' + k, 'content-type': 'application/json' },
      body: JSON.stringify({ query: q, max_results: 5, include_answer: true }),
    })
    if (!r.ok) throw new Error('Tavily ' + r.status + ' — ' + (await r.text()).slice(0, 120))
    const j = await r.json()
    const lines = (j.results || []).map(x => `• ${x.title} — ${x.url}\n  ${strip(x.content).slice(0, 300)}`)
    return (j.answer ? `answer: ${j.answer}\n\n` : '') + (lines.length ? 'sources:\n' + lines.join('\n') : 'no results.')
  }

  // JINA — cleanest markdown of all; reads pages into tidy text. best for a SMALL model (less noise to parse). Sum's hunch — right.
  async function jina(q) {
    const k = key('toto_jina_key'); if (!k) throw new Error('no Jina key — add one in ⚙️ settings (free at jina.ai).')
    const r = await fetch('https://s.jina.ai/?q=' + enc(q), { headers: { 'Authorization': 'Bearer ' + k, 'Accept': 'application/json', 'X-Respond-With': 'no-content' } })
    if (!r.ok) throw new Error('Jina ' + r.status)
    const j = await r.json(); const data = j.data || j
    if (Array.isArray(data)) return data.slice(0, 5).map(x => `• ${x.title} — ${x.url}\n  ${strip(x.description || x.content).slice(0, 300)}`).join('\n')
    return strip(JSON.stringify(data)).slice(0, 1500)
  }

  // DUCKDUCKGO — privacy-first, no profiling, no result-filtering. instant answers only (not a deep SERP) — well-known topics shine.
  async function duckduckgo(q) {
    const r = await fetch('https://api.duckduckgo.com/?q=' + enc(q) + '&format=json&no_html=1&skip_disambig=1')
    if (!r.ok) throw new Error('DuckDuckGo ' + r.status)
    const j = await r.json(); const out = []
    if (j.AbstractText) out.push(j.AbstractText + (j.AbstractURL ? ' (' + j.AbstractURL + ')' : ''))
    ;(j.RelatedTopics || []).slice(0, 6).forEach(t => { if (t.Text) out.push('• ' + t.Text + (t.FirstURL ? ' — ' + t.FirstURL : '')) })
    return out.length ? out.join('\n') : 'DuckDuckGo had no instant answer (it only covers well-known topics — try wikipedia or tavily for a full search).'
  }

  // WIKIPEDIA — the gold encyclopedic source. facts, history, definitions. keyless, neutral, citeable.
  async function wikipedia(q) {
    const r = await fetch('https://en.wikipedia.org/w/rest.php/v1/search/page?q=' + enc(q) + '&limit=5')
    if (!r.ok) throw new Error('Wikipedia ' + r.status)
    const j = await r.json(); const pages = j.pages || []
    if (!pages.length) return 'Wikipedia: no matching articles.'
    return pages.map(p => `• ${p.title} — https://en.wikipedia.org/wiki/${enc(p.key || p.title)}\n  ${strip(p.excerpt)}`).join('\n')
  }

  const ENGINES = { tavily, jina, duckduckgo, wikipedia }

  // the one seam. on Tauri the same call goes through Rust (no browser CORS) → any engine works there too.
  window.searchWeb = async function (engine, query) {
    if (!query) throw new Error('searchWeb: pass a query.')
    if (window.__TAURI__ && window.__TAURI__.invoke) { try { return await window.__TAURI__.invoke('web_search', { engine, query }) } catch (_) {} }
    const fn = ENGINES[String(engine || 'wikipedia').toLowerCase()]
    if (!fn) throw new Error('searchWeb: unknown engine "' + engine + '" — use tavily · jina · duckduckgo · wikipedia.')
    return fn(query)
  }
  window.SEARCH_ENGINES = Object.keys(ENGINES)
})()
