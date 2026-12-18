// webview.js — the 👀 PREVIEW card. SIMPLE: Clappy (the clapperboard) opens a file picker; the
// picked file caches in window.SANDBOX and opens as a BLACK TAB over the curtain (name + a curtain
// close icon). closing a tab draws the curtain — removes that file from the sandbox cache. a 🖨️
// printer on the RIGHT exports the open tab: html · original · print (the native dialog handles
// pdf too — print or save-as-pdf). html runs in a sandboxed iframe; images show; else a cached note.

;(function () {
  let card = null
  let tabs = []      // file names opened here (a subset of window.SANDBOX)
  let active = null
  let demoShown = false   // reveal the demo philo page once per session, the first time PREVIEW opens

  const esc  = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const escA = s => esc(s).replace(/"/g, '&quot;')

  function placeholder() {
    return `<!doctype html><body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font:15px/1.6 system-ui;color:#8a8a8a;background:#0d0d12">
      <div>👀 preview<br><br>tap the clapperboard ↑ and pick a file —<br>it runs in a sandboxed frame.</div></body>`
  }

  function renderActive() {
    const frame = card.querySelector('.wv-frame'); if (!frame) return
    const entry = active && (window.SANDBOX || {})[active]
    if (!entry || typeof entry.data !== 'string') { frame.removeAttribute('src'); frame.srcdoc = placeholder(); return }
    if (entry.kind === 'path') { frame.removeAttribute('srcdoc'); frame.src = entry.data; return }   // a real file → load via file:// (renders its own siblings/fonts accurately)
    frame.removeAttribute('src')
    if (/\.html?$/i.test(active)) frame.srcdoc = window.bundleSandbox ? window.bundleSandbox(entry.data) : entry.data   // inline siblings → multi-file renders
    else if (entry.kind === 'image' || /^data:image\//.test(entry.data))
      frame.srcdoc = `<!doctype html><body style="margin:0;height:100vh;display:grid;place-items:center;background:#111"><img src="${entry.data}" style="max-width:100%;max-height:100%;object-fit:contain"></body>`
    else
      frame.srcdoc = `<!doctype html><body style="margin:0;height:100vh;display:grid;place-items:center;font:14px system-ui;color:#9a9a9a;background:#0d0d12;text-align:center;padding:24px"><div>📄 ${esc(active)}<br><br>cached — not an html page to run.</div></body>`
  }

  function syncTabs() {
    const bar = card.querySelector('.wv-tabs'); if (!bar) return
    bar.innerHTML = tabs.map(n =>
      `<span class="wv-tab${n === active ? ' active' : ''}" data-n="${escA(n)}">
        <span class="wv-tab-name" title="${escA(n)}">${esc(n)}</span>
        <button class="wv-tab-x" data-n="${escA(n)}" title="close — draw the curtain, remove from the sandbox cache"></button>
      </span>`).join('')
  }

  function openFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    const isImg = (file.type || '').startsWith('image/')
    const reader = new FileReader()
    reader.onload = () => {
      window.SANDBOX = window.SANDBOX || {}
      window.SANDBOX[file.name] = { kind: isImg ? 'image' : 'file', ext, mime: file.type, data: reader.result }
      if (!tabs.includes(file.name)) tabs.push(file.name)
      active = file.name
      syncTabs(); renderActive()
    }
    isImg ? reader.readAsDataURL(file) : reader.readAsText(file)
  }

  function closeTab(name) {
    try { delete (window.SANDBOX || {})[name] } catch (_) {}   // out of the sandbox cache
    tabs = tabs.filter(n => n !== name)
    if (active === name) active = tabs[tabs.length - 1] || null
    syncTabs(); renderActive()
  }

  // render a file that's ALREADY in the sandbox, by name (Monaco's 🎭 "show in preview" calls this) →
  // returns false if the preview isn't built yet, so the caller knows to open it first.
  window.previewSandboxFile = function (name) {
    if (!card || !name || !(window.SANDBOX || {})[name]) return false
    if (!tabs.includes(name)) tabs.push(name)
    active = name
    syncTabs(); renderActive()
    return true
  }
  // a write/edit changed a file — if the user is watching it here, re-render it live (no new tab).
  window.previewRefreshFile = function (name) { if (card && active === name) renderActive() }

  // ── the printer — export the OPEN tab. html / original = instant download; print = the native
  //    dialog (print to paper, or save as pdf from there). no png (the sandbox can't be canvas'd). ──
  function download(filename, data, mime) {
    let url, made = false
    if (/^data:/.test(data)) url = data
    else { url = URL.createObjectURL(new Blob([data], { type: mime || 'text/plain' })); made = true }
    const a = document.createElement('a'); a.href = url; a.download = filename
    document.body.appendChild(a); a.click(); a.remove()
    if (made) setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  function printIt(entry) {
    const w = window.open('', '_blank')
    if (!w) return   // popup blocked — Sum's browser allows it on file://
    const isHtml = /\.html?$/i.test(active)
    w.document.open()
    w.document.write(isHtml ? entry.data
      : `<pre style="white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace;padding:20px">${esc(entry.data)}</pre>`)
    w.document.close(); w.focus()
    setTimeout(() => w.print(), 300)   // let it render first
  }
  function exportAs(x) {
    const entry = active && (window.SANDBOX || {})[active]
    if (!entry || typeof entry.data !== 'string') return
    if (x === 'orig')       download(active, entry.data, entry.mime)
    else if (x === 'html')  download(active.replace(/\.[^.]+$/, '') + '.html', entry.data, 'text/html')
    else if (x === 'print') printIt(entry)
  }

  window.CARD_BUILDERS = window.CARD_BUILDERS || {}
  window.CARD_BUILDERS.webview = function buildWebview() {
    tabs = []; active = null
    const open  = htmlNode('<button class="wv-open" title="open a file to preview"></button>')   // Clappy
    const tbar  = htmlNode('<span class="wv-tabs"></span>')
    const print = htmlNode(`<div class="wv-print-wrap">
        <button class="wv-print" title="save / print">🖨️</button>
        <div class="wv-print-menu">
          <button data-x="html">html</button>
          <button data-x="orig">original</button>
          <button data-x="print">print / pdf</button>
        </div>
      </div>`)
    const refresh = htmlNode('<button class="wv-refresh" title="refresh — re-render from the latest code">🔄</button>')
    const file  = htmlNode('<input type="file" class="wv-file" hidden>')
    const frame = htmlNode('<iframe class="wv-frame" sandbox="allow-scripts allow-forms allow-modals" referrerpolicy="no-referrer"></iframe>')
    card = window.makeCard({ id: 'webview', icon: '👀', title: 'PREVIEW', skin: 'p-webview', topbar: [open, tbar, refresh, print], body: frame, jewels: false, stop: false, bottom: 'cards/webview/assets/preview-bottom.png' })
    card.appendChild(file)

    // controls stopPropagation so they don't start a card reorder-drag. NOT tbar — its empty curtain
    // space must reach the card head (click = collapse · drag = reorder); only real .wv-tabs are NODRAG.
    ;[open, refresh, print].forEach(el => el.addEventListener('mousedown', e => e.stopPropagation()))
    open.addEventListener('click', e => { e.stopPropagation(); file.click() })
    refresh.addEventListener('click', e => { e.stopPropagation(); renderActive() })   // re-render the active file from the sandbox
    file.addEventListener('change', () => { if (file.files[0]) openFile(file.files[0]); file.value = '' })
    tbar.addEventListener('click', e => {
      const x = e.target.closest('.wv-tab-x'); if (x) { e.stopPropagation(); closeTab(x.dataset.n); return }
      const t = e.target.closest('.wv-tab');   if (t) { e.stopPropagation(); active = t.dataset.n; syncTabs(); renderActive(); return }
      // empty curtain space → let the click bubble to the head → collapse the card
    })
    const pMenu = print.querySelector('.wv-print-menu')
    print.querySelector('.wv-print').addEventListener('click', e => { e.stopPropagation(); pMenu.classList.toggle('open') })
    pMenu.addEventListener('click', e => {
      e.stopPropagation()
      const b = e.target.closest('button[data-x]'); if (!b) return
      pMenu.classList.remove('open'); exportAs(b.dataset.x)
    })
    document.addEventListener('click', e => { if (!e.target.closest('.wv-print-wrap')) pMenu.classList.remove('open') })

    renderActive()
    autoOpenDemo()
    return card
  }

  // when the PREVIEW card opens empty (first time this session): reveal the demo philo page (duality —
  // a real file → file://). NOTHING auto-opens on page load; you open the card first. seeds lazily.
  function autoOpenDemo() {
    if (tabs.length || demoShown) return
    demoShown = true
    window.SANDBOX = window.SANDBOX || {}
    if (!window.SANDBOX['duality.html']) window.SANDBOX['duality.html'] = { kind: 'path', ext: 'html', mime: 'text/html', data: 'cards/webview/duality.html' }
    if (window.previewSandboxFile) window.previewSandboxFile('duality.html')
  }
})()
