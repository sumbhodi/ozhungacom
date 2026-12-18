// registry.js — THE MASTER LISTS. one source for providers · models · skins · agents.
// every picker READS from here; every ＋ add button PUSHES here; the registry fires a change
// and open pickers re-render. the data twin of the builders: makeCard/makeAgent build the
// chrome, REG holds the lists they choose from. loaded FIRST so settings · injection · topbar
// all share it. browser-only (localStorage), no server of ours.

window.REG = (function () {
  // ── providers — a saved key unlocks a provider; its models become pickable. ──
  // rpm · tpm = the free-tier (or entry-tier) requests/min + tokens/min. the conductor reads these to
  // PACE its calls under the limit (engine.js provPace) — a 429 is a burst, not heavy use, so we space.
  const providers = [
    { id: 'anthropic',  name: 'Anthropic',     tag: 'recommended', url: 'https://console.anthropic.com/settings/keys', ph: 'sk-ant-…', rpm: 50, tpm: 40000,  limits: 'paid · ~50 req/min (climbs as you add credit)' },
    { id: 'groq',       name: 'Groq',          tag: 'free',        url: 'https://console.groq.com/keys',                ph: 'gsk_…',    rpm: 30, tpm: 12000,  limits: 'free · ~30 req/min · 12k tok/min — the tight one (paces ~12s/call)' },
    { id: 'gemini',     name: 'Google Gemini', tag: 'free',        url: 'https://aistudio.google.com/apikey',           ph: 'AIza…',    rpm: 15, tpm: 250000, limits: 'free · ~15 req/min · big token budget — best free fit (paces ~4s/call)' },
    { id: 'openai',     name: 'OpenAI',        tag: '',            url: 'https://platform.openai.com/api-keys',          ph: 'sk-…',     rpm: 60, tpm: 60000,  limits: 'paid · generous' },
    { id: 'openrouter', name: 'OpenRouter',    tag: '',            url: 'https://openrouter.ai/keys',                    ph: 'sk-or-…',  rpm: 20, tpm: 40000,  limits: 'varies by model' },
  ]
  // a curated model per provider (a live model-list fetch is a later wire).
  const modelsByProvider = {
    anthropic:  ['claude-opus-4-8', 'claude-sonnet-4-6', 'claude-haiku-4-5'],
    groq:       ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'],
    gemini:     ['gemini-2.5-pro', 'gemini-2.5-flash'],
    openai:     ['gpt-4o', 'gpt-4o-mini', 'o3-mini'],
    openrouter: ['anthropic/claude-opus-4-8', 'meta-llama/llama-3.3-70b'],
  }
  const hasKey = id => !!localStorage.getItem('toto_' + id + '_key')
  // the models you can ACTUALLY run — grouped by the providers you've saved a key for. this is
  // what fixes "i never entered an Anthropic key but could pick opus": no key, no opus, anywhere.
  function availableModels() {
    return providers.filter(p => hasKey(p.id)).map(p => ({ id: p.id, name: p.name, models: modelsByProvider[p.id] || [] }))
  }

  // ── skins — the 4 GLOBAL app-skins lead (oz · unicorn · clinical · corporate); the rest are
  //    the convo-skin "hats" a per-agent picker can apply. (oz = renamed from black, the house skin.) ──
  const skins = ['oz', 'unicorn', 'clinical', 'corporate', 'analog', 'beach', 'desert', 'historian', 'monaco', 'neo', 'phone']

  // ── the agent roster — built-ins + customs forged in the woodshop (toto_custom_agents). ──
  // each carries its picker ICON (img · cssRef → a window svg · emoji); the bar's full config
  // (skin, convo, edge) lives in workspace.js AGENT_BARS.
  const agents = [
    { id: 'pa',         label: 'PA',         emoji: '☎️' },
    { id: 'coder',      label: 'coder',      emoji: '🤖' },
    { id: 'writer',     label: 'writer',     emoji: '🪶' },
    { id: 'wellness',   label: 'wellness',   emoji: '🧬' },
    { id: 'tutor',      label: 'tutor',      emoji: '👓' },
  ]
  const readCustom = () => { try { return JSON.parse(localStorage.getItem('toto_custom_agents') || '[]') } catch (_) { return [] } }
  const writeCustom = list => { try { localStorage.setItem('toto_custom_agents', JSON.stringify(list)) } catch (_) {} }
  readCustom().forEach(a => { if (a.id && !agents.find(b => b.id === a.id)) agents.push({ id: a.id, label: a.label, emoji: '🧩' }) })

  // ── pub/sub — pickers subscribe; an add/remove emits so every OPEN list re-renders live. ──
  const subs = new Set()
  function emit() { subs.forEach(fn => { try { fn() } catch (_) {} }) }
  function onChange(fn) { subs.add(fn); return () => subs.delete(fn) }

  // ── the add buttons push here (and persist) → emit → pickers refresh. ──
  function addAgent(id, label) {
    if (!id || agents.find(a => a.id === id)) return
    agents.push({ id, label: label || id, emoji: '🧩' })
    const custom = readCustom(); if (!custom.find(a => a.id === id)) { custom.push({ id, label: label || id }); writeCustom(custom) }
    emit()
  }
  function removeAgent(id) {
    const i = agents.findIndex(a => a.id === id); if (i >= 0) agents.splice(i, 1)
    writeCustom(readCustom().filter(a => a.id !== id))
    emit()
  }
  function addSkin(name) { if (name && !skins.includes(name)) { skins.push(name); emit() } }
  function addModel(provider, model) {
    const l = modelsByProvider[provider] || (modelsByProvider[provider] = [])
    if (model && !l.includes(model)) { l.push(model); emit() }
  }

  return { providers, modelsByProvider, skins, agents, hasKey, availableModels, addAgent, removeAgent, addSkin, addModel, onChange, emit }
})()

// back-compat alias — the injection config + woodshop already read window.AGENTS_ROSTER.
window.AGENTS_ROSTER = window.REG.agents
