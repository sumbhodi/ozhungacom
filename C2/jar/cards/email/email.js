// email.js — ✉️ email card. phone/city purple family. mock-first (no OAuth on file://).
// PORT of homework/email-agent.html — parity restored: search, attachments, full label set, suggested-actions queue.

;(function () {

// ── helpers ───────────────────────────────────────────────────────────────────
function escHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
function shortSender(from) {
  const m = from && from.match(/^(.+?)\s*</)
  return m ? m[1].replace(/"/g, '') : from || ''
}
function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d)) return String(dateStr).slice(0, 16)
  const now = new Date()
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}
function threadBadge(labels) {
  if (labels.includes('SPAM'))                return '<span class="email-badge spam">spam</span>'
  if (labels.includes('CATEGORY_PROMOTIONS')) return '<span class="email-badge promo">promo</span>'
  if (labels.includes('CATEGORY_SOCIAL'))     return '<span class="email-badge social">social</span>'
  if (labels.includes('CATEGORY_PURCHASES'))  return '<span class="email-badge purchases">purchase</span>'
  return ''
}

// mock threads + sent seed → email-data.js (window.EMAIL_DATA)
const { THREADS, SENT_SEED } = window.EMAIL_DATA

// ── the ONE store — the card AND the AI tool-beans both read/write here (5 R's: pick one place). ──
// sent → toto_email_sent (SENT_SEED seeds it once). inbox triage → toto_email_overlay {trashed,read}.
// no live watcher: a write persists, the card honors it on next open (same as calendar). beans say so.

const SENT_KEY = 'toto_email_sent'
const OVERLAY_KEY = 'toto_email_overlay'

function readJSON(key, fallback) {
  try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v) } catch (_) { return fallback }
}
function writeJSON(key, val) { try { localStorage.setItem(key, JSON.stringify(val)) } catch (_) {} }

// sent — the store is the truth; SENT_SEED seeds it on first run.
function loadSent() { const s = readJSON(SENT_KEY, null); if (s) return s; writeJSON(SENT_KEY, SENT_SEED); return [...SENT_SEED] }
function saveSent(arr) { writeJSON(SENT_KEY, arr) }

// overlay — what the user/AI did to the seeded inbox (the THREADS const can't be mutated, so we layer over it).
function loadOverlay() { const o = readJSON(OVERLAY_KEY, null); return (o && o.trashed) ? o : { trashed: [], read: [] } }
function saveOverlay(o) { writeJSON(OVERLAY_KEY, o) }

// ── shared factories — window-level so a stateless tool-bean reaches them without opening the card. ──
// ONE send factory: the compose button and the AI's email_send both call this (the sleep-nights move, on email).

window.emailSend = function emailSend(draft) {
  const d = draft || {}
  const msg = {
    id: Date.now(), labels: ['SENT'], unread: false, count: 1,
    from: 'you <sum@ozhunga.com>',
    subject: (d.subject || '').trim() || '(no subject)',
    date: new Date().toISOString(),
    snippet: (d.body || '').slice(0, 60),
    body: d.body || '',
    ...(d.to ? { to: d.to } : {}),
    ...(d.cc ? { cc: d.cc } : {}),
    ...(d.attachments && d.attachments.length ? { attachments: d.attachments } : {}),
  }
  const arr = loadSent(); arr.unshift(msg); saveSent(arr)
  return msg
}
window.emailSent = function emailSent() { return loadSent() }
window.emailThreads = function emailThreads() {
  const o = loadOverlay(); const trashed = new Set(o.trashed); const read = new Set(o.read)
  return THREADS.filter(t => !trashed.has(t.id)).map(t => read.has(t.id) ? { ...t, unread: false } : { ...t })
}
window.emailMark = function emailMark(id) { const o = loadOverlay(); if (!o.read.includes(id)) o.read.push(id); saveOverlay(o); return true }
window.emailTrash = function emailTrash(id) { const o = loadOverlay(); if (!o.trashed.includes(id)) o.trashed.push(id); saveOverlay(o); return true }

// ── card builder ──────────────────────────────────────────────────────────────
window.CARD_BUILDERS = window.CARD_BUILDERS || {}
window.CARD_BUILDERS.email = function buildEmail() {
  let activeTab = 'all'
  let activeId = null
  let showCompose = false
  let searchQ = ''
  let queueCollapsed = false
  let attachedFiles = []
  let threads = window.emailThreads()      // inbox with the overlay (trashed/read) applied
  let sentMessages = window.emailSent()    // sent from the store (SENT_SEED seeds it once)

  const gearBtn = document.createElement('button')
  gearBtn.textContent = '⚙️'
  gearBtn.title = 'connect email'
  gearBtn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:20px;min-height:30px;padding:0 4px;'

  const card = window.makeCard({
    id: 'email', icon: '✉️', title: 'EMAIL',
    skin: 'p-email',
    topbar: gearBtn,
    body: '<div class="email-body"></div>',
    bottom: true,
  })

  const body = card.querySelector('.card-body')

  // ── setup / OAuth kafka dance ──
  const setup = document.createElement('div')
  setup.className = 'email-setup'
  setup.hidden = true
  setup.innerHTML = `
    <div class="email-setup-head">
      <span>✉️ connect email</span>
      <button class="email-setup-x" title="close">✕</button>
    </div>
    <p>toto2 runs on <b>file://</b> — no server, no OAuth redirect. to connect real email:</p>
    <ol>
      <li>open <code>gmail.com</code> in a tab</li>
      <li>connect the <b>oz gmail bridge</b> (chrome extension — coming soon)</li>
      <li>the bridge posts to <code>localhost:3033/api/email</code> — oz0.3 receives it</li>
      <li>toto2 reads from <code>window.OZ_EMAIL</code> — live data, your device only</li>
    </ol>
    <p>until then, the card runs on rich mock data — the same brands you'd expect in the inbox.</p>
    <button class="email-connect-btn">🔌 connect (coming soon)</button>
    <p class="email-setup-note">BYOK. your emails stay on your device. no server of ours reads them.</p>
  `
  body.appendChild(setup)
  setup.querySelector('.email-setup-x').addEventListener('click', () => { setup.hidden = true })
  gearBtn.addEventListener('click', () => { setup.hidden = !setup.hidden })

  // ── main layout ──
  const wrap = body.querySelector('.email-body')
  const listPanel = document.createElement('div')
  listPanel.className = 'email-list-panel'
  wrap.appendChild(listPanel)
  const readerPanel = document.createElement('div')
  readerPanel.className = 'email-reader-panel'
  wrap.appendChild(readerPanel)

  // ── tabs ──
  const tabBar = document.createElement('div')
  tabBar.className = 'email-tabs'
  ;['all', 'focused', 'purchases', 'junk', 'sent'].forEach((id, i) => {
    const b = document.createElement('button')
    b.className = 'email-tab' + (i === 0 ? ' em-active' : '')
    b.textContent = id.toUpperCase()
    b.addEventListener('click', () => {
      activeTab = id; activeId = null; showCompose = false; searchQ = ''
      searchInput.value = ''
      tabBar.querySelectorAll('.email-tab').forEach(t => t.classList.remove('em-active'))
      b.classList.add('em-active')
      renderList(); renderReader()
      if (id === 'junk') autoQueueJunk()
    })
    tabBar.appendChild(b)
  })
  listPanel.appendChild(tabBar)

  // ── search bar ──
  const searchBar = document.createElement('div')
  searchBar.className = 'email-search-bar'
  const searchInput = document.createElement('input')
  searchInput.className = 'email-search-input'
  searchInput.placeholder = 'search mail…'
  const searchGo = document.createElement('button')
  searchGo.className = 'email-search-go'
  searchGo.textContent = 'GO'
  searchBar.appendChild(searchInput)
  searchBar.appendChild(searchGo)
  listPanel.appendChild(searchBar)
  const doSearch = () => { searchQ = searchInput.value.trim(); renderList() }
  searchGo.addEventListener('click', doSearch)
  searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch() })

  // ── thread list ──
  const threadList = document.createElement('div')
  threadList.className = 'email-thread-list'
  listPanel.appendChild(threadList)

  // ── suggested actions queue (below thread list) ──
  const queuePanel = document.createElement('div')
  queuePanel.className = 'email-queue-panel'
  queuePanel.innerHTML = `
    <div class="email-queue-header">
      <span class="email-queue-label">Suggested Actions</span>
      <span class="email-queue-count" style="display:none">0</span>
      <button class="email-queue-execute" style="display:none">TRASH SELECTED</button>
    </div>
    <div class="email-queue-list"></div>
  `
  listPanel.appendChild(queuePanel)
  queuePanel.querySelector('.email-queue-header').addEventListener('click', e => {
    if (e.target.classList.contains('email-queue-execute')) return
    const list = queuePanel.querySelector('.email-queue-list')
    queueCollapsed = !queueCollapsed
    list.style.display = queueCollapsed ? 'none' : ''
  })
  queuePanel.querySelector('.email-queue-execute').addEventListener('click', executeQueue)

  // ── filter logic ──
  function getVisibleThreads() {
    let result
    if (activeTab === 'sent')      result = sentMessages
    else if (activeTab === 'all') result = threads.filter(t => !t.labels.includes('SPAM'))
    else if (activeTab === 'focused') result = threads.filter(t =>
      !t.labels.includes('SPAM') && !t.labels.includes('CATEGORY_PROMOTIONS') && !t.labels.includes('CATEGORY_PURCHASES'))
    else if (activeTab === 'purchases') result = threads.filter(t => t.labels.includes('CATEGORY_PURCHASES'))
    else if (activeTab === 'junk') result = threads.filter(t =>
      t.labels.includes('SPAM') || t.labels.includes('CATEGORY_PROMOTIONS'))
    else result = threads

    if (searchQ) {
      const q = searchQ.toLowerCase()
      result = result.filter(t =>
        t.from.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.snippet.toLowerCase().includes(q))
    }
    return result
  }

  function renderList() {
    threadList.innerHTML = ''
    const visible = getVisibleThreads()
    if (!visible.length) {
      threadList.innerHTML = '<div class="email-empty">no messages</div>'
      return
    }
    visible.forEach(thread => {
      const row = document.createElement('div')
      row.className = 'email-thread-row'
        + (thread.unread ? ' unread' : '')
        + (thread.id === activeId ? ' em-active' : '')
      const badge = threadBadge(thread.labels)
      row.innerHTML = `
        <div class="email-thread-top">
          ${thread.unread ? '<span class="email-unread-dot"></span>' : '<span class="email-unread-spacer"></span>'}
          <span class="email-from">${escHtml(shortSender(thread.from))}</span>
          ${badge}
          ${thread.count > 1 ? `<span class="email-count">${thread.count}</span>` : ''}
          <span class="email-date">${escHtml(formatDate(thread.date))}</span>
        </div>
        <div class="email-subject">${escHtml(thread.subject)}</div>
        <div class="email-snippet">${escHtml(thread.snippet)}</div>
      `
      row.addEventListener('click', () => {
        thread.unread = false; activeId = thread.id; showCompose = false
        window.emailMark(thread.id)   // persist the read state to the shared overlay
        renderList(); renderReader()
      })
      threadList.appendChild(row)
    })
  }

  function getActiveThread() {
    return [...threads, ...sentMessages].find(t => t.id === activeId) || null
  }

  // ── queue functions ──
  function renderQueue(items) {
    const list    = queuePanel.querySelector('.email-queue-list')
    const countEl = queuePanel.querySelector('.email-queue-count')
    const execBtn = queuePanel.querySelector('.email-queue-execute')
    list.innerHTML = ''
    items.forEach(item => {
      const row = document.createElement('div')
      row.className = 'email-q-item'
      row.innerHTML = `
        <input type="checkbox" class="email-q-cb" data-id="${item.id}" checked>
        <div class="email-q-info">
          <div class="email-q-subject">${escHtml(item.subject)}</div>
          <div class="email-q-from">${escHtml(shortSender(item.from))}</div>
          <div class="email-q-reason">${escHtml(item.reason)}</div>
        </div>
      `
      list.appendChild(row)
    })
    countEl.textContent = items.length
    countEl.style.display = items.length ? '' : 'none'
    execBtn.style.display = items.length ? '' : 'none'
    if (queueCollapsed) { list.style.display = ''; queueCollapsed = false }
  }

  function autoQueueJunk() {
    const junk = threads.filter(t => t.labels.includes('SPAM') || t.labels.includes('CATEGORY_PROMOTIONS'))
    renderQueue(junk.map(t => ({
      id: t.id, subject: t.subject, from: t.from,
      reason: t.labels.includes('SPAM') ? 'spam' : 'promotion',
    })))
  }

  function executeQueue() {
    const checked = [...queuePanel.querySelectorAll('.email-q-cb:checked')]
    const ids = new Set(checked.map(cb => Number(cb.dataset.id)))
    ids.forEach(id => {
      const idx = threads.findIndex(t => t.id === id)
      if (idx > -1) threads.splice(idx, 1)
      window.emailTrash(id)   // persist the trash to the shared overlay (survives reopen)
    })
    queuePanel.querySelector('.email-queue-list').innerHTML = ''
    queuePanel.querySelector('.email-queue-count').style.display = 'none'
    queuePanel.querySelector('.email-queue-execute').style.display = 'none'
    if (ids.has(activeId)) activeId = null
    renderList(); renderReader()
  }

  // ── reader pane ──
  function renderReader() {
    readerPanel.innerHTML = ''
    if (showCompose) { renderCompose(); return }

    const actions = document.createElement('div')
    actions.className = 'email-reader-actions'
    const compBtn = document.createElement('button')
    compBtn.className = 'email-compose-btn'
    compBtn.textContent = '＋ compose'
    compBtn.addEventListener('click', () => {
      showCompose = true; activeId = null; renderList(); renderReader()
    })
    actions.appendChild(compBtn)
    readerPanel.appendChild(actions)

    const thread = getActiveThread()
    if (!thread) {
      const ph = document.createElement('div')
      ph.className = 'email-reader-placeholder'
      ph.textContent = 'select a thread to read'
      readerPanel.appendChild(ph)
      return
    }

    const head = document.createElement('div')
    head.className = 'email-reader-head'
    const back = document.createElement('button')
    back.className = 'email-reader-back'
    back.textContent = '← back'
    back.addEventListener('click', () => { activeId = null; renderList(); renderReader() })
    head.appendChild(back)
    const subj = document.createElement('span')
    subj.className = 'email-reader-subject'
    subj.textContent = thread.subject
    head.appendChild(subj)
    readerPanel.appendChild(head)

    const rb = document.createElement('div')
    rb.className = 'email-reader-body'
    const attHtml = (thread.attachments && thread.attachments.length)
      ? `<div class="email-attach-row">${thread.attachments.map(a =>
          `<span class="email-attach-chip">📎 ${escHtml(a)}</span>`).join('')}</div>`
      : ''
    rb.innerHTML = `
      <div class="email-msg-block">
        <div class="email-msg-meta">
          <span class="email-msg-from">${escHtml(thread.from)}</span>
          <span class="email-msg-date">${escHtml(formatDate(thread.date))}</span>
        </div>
        ${attHtml}
        <div class="email-msg-body">${escHtml(thread.body)}</div>
      </div>
    `
    readerPanel.appendChild(rb)
  }

  // ── compose pane ──
  function renderCompose() {
    attachedFiles = []
    const compose = document.createElement('div')
    compose.className = 'email-compose'
    compose.innerHTML = `
      <div class="email-compose-header">
        <span class="email-compose-title">new message</span>
        <button class="email-compose-close" title="close">✕</button>
      </div>
      <div class="email-compose-field">
        <span class="email-compose-label">To</span>
        <input class="email-compose-input" data-field="to" type="email" placeholder="recipient@example.com">
      </div>
      <div class="email-compose-field">
        <span class="email-compose-label">CC</span>
        <input class="email-compose-input" data-field="cc" type="email" placeholder="">
      </div>
      <div class="email-compose-field">
        <span class="email-compose-label">Subject</span>
        <input class="email-compose-input" data-field="subj" type="text" placeholder="subject">
      </div>
      <div class="email-compose-attach-row">
        <button class="email-compose-attach-btn">+ Attach</button>
        <span class="email-compose-attach-list">no attachments</span>
        <input type="file" class="email-compose-file-input" multiple>
      </div>
      <textarea class="email-compose-textarea" placeholder="write your message…"></textarea>
      <button class="email-compose-send">send (demo — wires to OZ_EMAIL when connected)</button>
    `
    const fileInput = compose.querySelector('.email-compose-file-input')
    compose.querySelector('.email-compose-attach-btn').addEventListener('click', () => fileInput.click())
    fileInput.addEventListener('change', () => {
      attachedFiles = [...fileInput.files]
      compose.querySelector('.email-compose-attach-list').textContent =
        attachedFiles.length ? attachedFiles.map(f => f.name).join(', ') : 'no attachments'
    })
    compose.querySelector('.email-compose-close').addEventListener('click', () => {
      showCompose = false; attachedFiles = []; renderList(); renderReader()
    })
    compose.querySelector('.email-compose-send').addEventListener('click', () => {
      const to      = compose.querySelector('[data-field=to]').value.trim()
      const cc      = compose.querySelector('[data-field=cc]').value.trim()
      const subj    = compose.querySelector('[data-field=subj]').value.trim()
      const bodyTxt = compose.querySelector('.email-compose-textarea').value.trim()
      if (!subj && !bodyTxt) return
      // ONE send factory — the button and the AI's email_send both route here, both persist.
      const newMsg = window.emailSend({ to, cc, subject: subj, body: bodyTxt, attachments: attachedFiles.map(f => f.name) })
      sentMessages = window.emailSent()
      showCompose = false; attachedFiles = []
      activeTab = 'sent'; activeId = newMsg.id
      tabBar.querySelectorAll('.email-tab').forEach((t, i) => t.classList.toggle('em-active', i === 4))
      renderList(); renderReader()
    })
    readerPanel.appendChild(compose)
  }

  // ── init ──
  renderList()
  renderReader()

  // ⚙️ gear → the data-dance (settings OR content): the kafka of exporting your own inbox → PA.
  if (window.wireCardSettings && window.DATA_DANCE) {
    window.wireCardSettings(card, panel => window.DATA_DANCE.render(panel, 'email'),
      { content: card.querySelector('.card-body'), title: 'connect your inbox' })
  }
  return card
}

})()
