// topbar.js — the nav. the two drawers EXPAND into a sub-bar below the top bar
// (not dropdowns): 🂠 widgets = cards · 🎭 drama-mask = agents.
// folder + axe stand alone; gear pinned right. a toggle flips .active.
// icons = full-color emoji + pngs (deck, collar). never tint them — that washes color out.

const NAV = []   // JAR: no injection-config, no woodshop — the harness is hidden (the $19.99 unlock restores them)
const CARDS = [
  { id: 'clock',    emoji: '🕐', label: 'clock' },
  { id: 'spa',      emoji: '🧘', label: 'wellness' },   // 1 bar → food · sleep · exercise nested as stations (id 'spa': 'wellness' is an agent)
  { id: 'clipboard', emoji: '📋', label: 'chart' },    // the nurse's chart — overview · complaints · prep — sits by wellness
  { id: 'learn',    emoji: '📝', label: 'learn' },
  { id: 'monaco',   emoji: '🏁', label: 'monaco' },
  { id: 'webview',  emoji: '👀', label: 'preview' },
  { id: 'tiptap',    emoji: '📄', label: 'tiptap' },
  { id: 'email',     emoji: '✉️', label: 'email' },
  { id: 'calendar',  emoji: '📅', label: 'calendar' },
  { id: 'sponsors',  emoji: '💵', label: 'sponsors' },   // the green-$ self-sponsorship → church + store doors (new-tab)
]
// ── the SUITES — one-click launchers in the top bar: open an agent (or two) + its working cards together. ──
const SUITES = [
  { emoji: '🧬', label: 'wellness suite — wellness + 🧘 spa',  agents: ['wellness'],        cards: ['spa'] },
  { emoji: '🤖', label: 'coder stack — coder + 🏁 monaco + 👀 preview',                 agents: ['coder'],           cards: ['monaco', 'webview'] },
  { emoji: '📚', label: 'study suite — writer + tutor + 📝 learn + 📄 tiptap',          agents: ['writer', 'tutor'], cards: ['learn', 'tiptap'] },
  { emoji: '☎️', label: 'PA suite — PA + ✉️ email + 📅 calendar',        agents: ['pa'],              cards: ['email', 'calendar'] },
]
// the agents drawer reads the MASTER roster (window.REG.agents) at open-time — so customs forged
// in the woodshop / the injection ＋ show up here too. each carries its icon (img · cssRef · emoji).

// an icon's html — a drawn {css} object (cssRef → a window global, resolved at build/click
// time so workspace.js's NURSE_CAP is ready) · a png crop · an emoji. never tint (washes color).
function iconHTML(item) {
  const css = item.css || (item.cssRef && window[item.cssRef])
  if (css)      return `<span class="tb-css">${css}</span>`
  if (item.img) return `<img class="tb-png" src="${item.img}" alt="">`
  return `<span class="tb-emoji">${item.emoji}</span>`
}

// toggle state persists across drawer open/close. toto on by default.
const activeIds = new Set()   // nothing active on load — the desk starts empty; press a button to open it

// ── lanes — color-code the nav so each agent + its working cards read as one group. super simple. ──
const LANE = {
  tutor: 'study', writer: 'study', learn: 'study', tiptap: 'study',   // study · write
  pa: 'pa', email: 'pa', calendar: 'pa', clipboard: 'pa',             // PA · admin · notes
  coder: 'code', monaco: 'code', webview: 'code',                     // build
  wellness: 'well', spa: 'well', clock: 'well',                       // wellness
}

// ── a toggle — flips .active (the card/agent on or off) ────────────
function makeToggle(item) {
  const b = document.createElement('button')
  b.className = 'tb-btn'
  b.dataset.card = item.id
  if (LANE[item.id]) b.dataset.lane = LANE[item.id]
  b.setAttribute('aria-label', item.label)
  b.title = item.label
  b.innerHTML = iconHTML(item)
  if (activeIds.has(item.id)) b.classList.add('active')
  b.addEventListener('click', () => {
    b.classList.toggle('active')
    const on = b.classList.contains('active')
    on ? activeIds.add(item.id) : activeIds.delete(item.id)
    saveLayout()
    if (item.agent) {   // a NAV card paired with an agent (🗂️ injection → nurse · 🪓 woodshop → lumberjack)
      if (window.toggleAgent) window.toggleAgent(item.agent, on)
      if (window.markActive) window.markActive(item.agent, on)
    }
    if (window.toggleAgent && window.toggleAgent(item.id, on)) return   // the item IS an agent → edge bar
    if (window.toggleCard) window.toggleCard(item.id, on, { icon: item.emoji, label: item.label, img: item.img })
  })
  return b
}

// ── the sub-bar — each open drawer is its own STACKED ROW. cards + agents STACK (sub-sub-toolbar),
//    they do NOT replace each other. open both, you see both; toggle one off, the other stays. ──
const subbar = document.getElementById('subbar')
const openDrawers = new Map()   // drawer id → its items-source (kept so a REG change can refresh it live)

// ── remembered layout — which drawers are open + which agents/cards are active, persisted to localStorage so
//    a reload restores YOUR last view (falls back to the default first-nav only on a truly fresh start). ──
let restoring = false
function saveLayout() {
  if (restoring) return
  try { localStorage.setItem('toto_layout', JSON.stringify({ drawers: [...openDrawers.keys()], active: [...activeIds] })) } catch (_) {}
}

// build one drawer ROW — a horizontal strip of toggles. a function source is resolved NOW (live master list)
function drawerRow(id, items) {
  const row = document.createElement('div')
  row.className = 'subbar-row'; row.dataset.drawer = id
  ;(typeof items === 'function' ? items() : items).forEach(it => row.appendChild(makeToggle(it)))
  return row
}

function makeTrigger(trigger, items) {
  const b = document.createElement('button')
  b.className = 'tb-btn tb-trigger'
  b.dataset.trigger = trigger.id
  b.setAttribute('aria-label', trigger.label)
  b.title = trigger.label
  b.innerHTML = iconHTML(trigger)
  b.addEventListener('click', () => {
    const row = subbar.querySelector(`.subbar-row[data-drawer="${trigger.id}"]`)
    if (row) { row.remove(); openDrawers.delete(trigger.id); b.classList.remove('open') }   // toggle THIS row off; the other stays
    else { subbar.appendChild(drawerRow(trigger.id, items)); openDrawers.set(trigger.id, items); b.classList.add('open') }
    saveLayout()
  })
  return b
}

// the master list changed (an agent added / removed elsewhere) → refresh any OPEN drawer rows live.
if (window.REG) window.REG.onChange(() => openDrawers.forEach((items, id) => {
  const old = subbar.querySelector(`.subbar-row[data-drawer="${id}"]`); if (old) old.replaceWith(drawerRow(id, items))
}))

// JS opened/closed a card itself (the conductor's openCard) — sync the drawer so the icon LIGHTS UP,
// so the human can find it and click it back off. updates the persisted set + any live button.
window.markActive = function (id, on) {
  on ? activeIds.add(id) : activeIds.delete(id)
  document.querySelectorAll(`.tb-btn[data-card="${id}"]`).forEach(b => b.classList.toggle('active', !!on))
  saveLayout()   // a JS-opened card (the conductor) counts toward your remembered layout too
}

// ── a suite launcher — opens its agent(s) + card(s) at once. markActive lights the drawer icons + folds it
//    into the remembered layout (toggleCard already marks cards; toggleAgent doesn't, so we mark agents too). ──
// open/close one thing whether it's an agent (edge bar) or a card — markActive lights its drawer icon + saves
function setThing(id, on) {
  if (window.toggleAgent && window.toggleAgent(id, on)) { if (window.markActive) window.markActive(id, on); return }
  if (window.toggleCard) { try { window.toggleCard(id, on) } catch (_) {} }
}
const suiteIds = s => [...(s.agents || []), ...(s.cards || [])]
const suiteOpen = s => suiteIds(s).some(id => activeIds.has(id))
// a suite TOGGLES: any of its pieces open → close them all; else open them all (agent + its cards together)
function toggleSuite(s) { const open = suiteOpen(s); suiteIds(s).forEach(id => setThing(id, !open)) }
function makeSuite(s) {
  const b = document.createElement('button')
  b.className = 'tb-btn tb-suite'
  if (s.agents && LANE[s.agents[0]]) b.dataset.lane = LANE[s.agents[0]]
  b.title = s.label
  b._suite = s
  b.innerHTML = iconHTML(s)   // emoji · png crop (PA phone · wellness crystal) · css (nurse cap)
  if (suiteOpen(s)) b.classList.add('active')
  b.addEventListener('click', () => { toggleSuite(s); b.classList.toggle('active', suiteOpen(s)) })
  return b
}

// ── the GLOBAL skins — the dropdown (left of the zoom buttons) re-dresses the whole app by
//    setting [data-skin] on <html>. oz = the house default; unicorn · clinical · corporate ride
//    on top as deltas. (the per-agent "hat" picker in settings is a SEPARATE, finer control.) ──
const SKINS = [
  { id: 'clinical',  label: 'clinical' },   // max-contrast clean tool — JAR default
  { id: 'corporate', label: 'corporate' },  // peak-SaaS dark mode
  // oz · unicorn (the fantasy tier) ship in the $19.99 expansion — not in JAR's picker.
]
// the eat-me/drink-me buttons re-icon per skin: oz = berries · unicorn = Alice's cake+vial · else +/−
const ZOOM_ICONS = { oz: ['🍇', '🫐'], unicorn: ['🍰', '🧪'], _: ['＋', '－'] }

// the two zoom buttons, kept module-wide so a skin change can re-icon them
let _zoomGrow, _zoomShrink
function applyZoomIcons(skin) {
  const [big, little] = ZOOM_ICONS[skin] || ZOOM_ICONS._
  if (_zoomGrow)   _zoomGrow.querySelector('.tb-emoji').textContent   = big
  if (_zoomShrink) _zoomShrink.querySelector('.tb-emoji').textContent = little
}

// ── the two TIERS — fantasy (oz · unicorn) carries the full Ozhunga personality; clean
//    (clinical · corporate) is SFW + shippable. content gates on [data-tier] / window.isFantasy(). ──
const FANTASY_SKINS = new Set(['oz', 'unicorn'])
window.skinTier  = name => FANTASY_SKINS.has(name || document.documentElement.dataset.skin) ? 'fantasy' : 'clean'
window.isFantasy = () => window.skinTier() === 'fantasy'

// actually dress the app — no gate logic here (setSkin owns the gate)
function applySkin(name) {
  document.documentElement.dataset.skin = name
  document.documentElement.dataset.tier = window.skinTier(name)
  try { localStorage.setItem('toto_skin', name) } catch (_) {}
  applyZoomIcons(name)
  const sel = document.querySelector('.tb-skin'); if (sel && sel.value !== name) sel.value = name
  window.dispatchEvent(new CustomEvent('skinchange', { detail: { skin: name, tier: window.skinTier(name) } }))
}

// set the global skin (oz ↔ unicorn). the 18+/clean-tier gate ships with the clean product later.
window.setSkin = function (name) { if (!SKINS.some(s => s.id === name)) name = 'clinical'; applySkin(name) }   // a stale oz/unicorn → clinical
function makeSkinPicker() {
  const cur = localStorage.getItem('toto_skin') || document.documentElement.dataset.skin || 'oz'
  const sel = document.createElement('select')
  sel.className = 'tb-skin'; sel.title = 'skin — re-dress the whole app'
  sel.innerHTML = SKINS.map(s => `<option value="${s.id}"${s.id === cur ? ' selected' : ''}>${s.label}</option>`).join('')
  sel.addEventListener('change', () => window.setSkin(sel.value))
  return sel
}

// ── mount — brand · folder · axe · cards-drawer · agents-drawer · suites · skins · zoom · gear ─
function mountTopbar() {
  const bar = document.getElementById('topbar')

  const brand = document.createElement('div')
  brand.className = 'tb-brand'
  brand.innerHTML = '🫙 jar'
  bar.appendChild(brand)

  NAV.forEach(item => bar.appendChild(makeToggle(item)))
  bar.appendChild(makeTrigger({ id: 'widgets', label: 'cards', css: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 30"><rect width="24" height="30" rx="3" fill="#fff"/><path d="M12 6C8.5 10.5 5 12.5 5 16C5 18.8 7.5 19.8 9.6 18.3C9 20.6 8 22 6.8 23H17.2C16 22 15 20.6 14.4 18.3C16.5 19.8 19 18.8 19 16C19 12.5 15.5 10.5 12 6Z" fill="#111"/></svg>' }, CARDS))
  bar.appendChild(makeTrigger({ id: 'masks', emoji: '🎭', label: 'agents' }, () => window.REG.agents))

  // the suites — preset launchers (agent + its cards), one tap opens the whole working set
  SUITES.forEach(s => bar.appendChild(makeSuite(s)))

  const spacer = document.createElement('div')
  spacer.className = 'tb-spacer'
  bar.appendChild(spacer)

  // the weigh — join-gate adopts this slot (username in tier color from Lemon); no loose pill
  const weigh = document.createElement('span')
  weigh.setAttribute('data-oz-badge', '')
  weigh.style.cssText = 'display:inline-flex;flex-direction:column;justify-content:center;font-size:.66rem;line-height:1.15;cursor:pointer;padding:0 .6rem;white-space:nowrap;color:inherit'
  bar.appendChild(weigh)

  // the skins dropdown — JUST LEFT of eat-me/drink-me. re-dresses the whole app.
  bar.appendChild(makeSkinPicker())

  // 🍰 eat me / 🧪 drink me — grow + shrink the whole UI (Alice, public domain).
  // icons are skin-aware (set by applyZoomIcons): berries in oz, cake+vial in unicorn, +/− else.
  const zoomBtn = (title, step) => {
    const b = document.createElement('button')
    b.className = 'tb-btn'; b.title = title
    b.innerHTML = `<span class="tb-emoji"></span>`
    b.addEventListener('click', () => window.zoomBy && window.zoomBy(step))
    return b
  }
  _zoomGrow   = zoomBtn('eat me — bigger', 0.1)
  _zoomShrink = zoomBtn('drink me — smaller', -0.1)
  bar.appendChild(_zoomGrow)
  bar.appendChild(_zoomShrink)

  bar.appendChild(makeToggle({ id: 'gear', emoji: '⚙️', label: 'settings' }))
}

mountTopbar()

// dress the app in the remembered skin on boot — DEFAULT = oz (the house skin). also sets the zoom icons.
window.setSkin(localStorage.getItem('toto_skin') || document.documentElement.dataset.skin || 'clinical')

// ── the default first nav — open BOTH drawers (agents over cards) + toto bar + 📋 chart card. runs once on
//    load (toggleAgent/toggleCard live in scripts that load after this one, so wait for DOMContentLoaded). ──
function ensureDrawerOpen(trigId, items) {
  if (subbar.querySelector(`.subbar-row[data-drawer="${trigId}"]`)) return
  subbar.appendChild(drawerRow(trigId, items)); openDrawers.set(trigId, items)
  const trig = document.querySelector(`.tb-trigger[data-trigger="${trigId}"]`); if (trig) trig.classList.add('open')
}
function defaultView() {
  ensureDrawerOpen('masks', () => window.REG.agents)   // agents row on top
  ensureDrawerOpen('widgets', CARDS)                   // cards row below
  // click the toto + chart toggles (faithful to a user press → opens the bar / card AND lights the button)
  const lead  = subbar.querySelector('.subbar-row[data-drawer="masks"] .tb-btn[data-card="pa"]')   // JAR: PA leads (no toto)
  const chart = subbar.querySelector('.subbar-row[data-drawer="widgets"] .tb-btn[data-card="clipboard"]')
  if (lead  && !lead.classList.contains('active'))  lead.click()
  if (chart && !chart.classList.contains('active')) chart.click()
}
// open one agent/card without a button (restore path) — agents → toggleAgent, else toggleCard (meta from CARDS)
function activate(id) {
  activeIds.add(id)
  if (window.toggleAgent && window.toggleAgent(id, true)) { /* agent bar */ }
  else if (window.toggleCard) { const it = CARDS.find(c => c.id === id); window.toggleCard(id, true, it ? { icon: it.emoji, label: it.label, img: it.img } : {}) }
  document.querySelectorAll(`.tb-btn[data-card="${id}"]`).forEach(b => b.classList.add('active'))
}
function restoreLayout(saved) {
  restoring = true
  ;(saved.drawers || []).forEach(d => ensureDrawerOpen(d, d === 'masks' ? () => window.REG.agents : CARDS))
  ;(saved.active || []).forEach(activate)
  restoring = false
  saveLayout()   // re-pin the restored state (drops any id that no longer exists)
}
function bootLayout() {
  let saved = null
  try { saved = JSON.parse(localStorage.getItem('toto_layout') || 'null') } catch (_) {}
  if (saved && ((saved.drawers && saved.drawers.length) || (saved.active && saved.active.length))) restoreLayout(saved)
  else defaultView()   // truly fresh start → the default first nav
  // workspace.js (NURSE_CAP) has loaded now → re-resolve any css-icon suites + reflect which are open
  document.querySelectorAll('.tb-suite').forEach(b => { if (b._suite) { b.innerHTML = iconHTML(b._suite); b.classList.toggle('active', suiteOpen(b._suite)) } })
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootLayout)
else bootLayout()
