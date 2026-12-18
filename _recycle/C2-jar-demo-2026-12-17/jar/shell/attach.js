// attach.js — the + on an agent bar opens a little menu:
//   📸 photo · 🖥️ screenshot · 📎 file · 🔗 link
// each lands in the sandbox, then ROUTES by what it is:
//   image → shows it (a vision model reads it; a blind one says it can't see it)
//   code  → opens 🏁 monaco + 👀 preview; the bot gets a copy inline
//   doc   → opens 📄 tiptap; copy inline
//   link  → cached; the bot gets the url (reading its contents needs a reader/browsing)
//   other → cached; the bot is told what kind of file it is
// build phase: the sandbox is an in-browser CACHE (the git/Pages floor). native copies
// the file into a real sandbox folder. vision routing (food photo → 🥗 food) is live-model.

;(function () {

  // the sandbox — in-browser cache for now. native: a real folder copy. (the git floor.)
  window.SANDBOX = window.SANDBOX || {}

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }

  // what kind of thing is this? drives WHICH card it opens in — its home surface.
  function kind(name, mime) {
    const n = (name || '').toLowerCase(), ext = (n.split('.').pop() || '')
    if ((mime || '').startsWith('image/')) return 'image'
    if (['ics','ical','vcs'].includes(ext)) return 'calendar'                                   // → 📅 calendar
    if (['mbox','eml'].includes(ext)) return 'email'                                             // → ✉️ email
    // a health export: a Samsung/Fit/Apple/Fitbit/Garmin dump — by name hint + a data extension. → 🧘 wellness
    if (/samsung|google.?fit|takeout|fitbit|garmin|apple.?health|\bhealth\b|\bsleep\b|\bsteps\b|heart.?rate/.test(n)
        && ['zip','json','csv','xml'].includes(ext)) return 'health'
    if (['html','htm','js','css','py','json','ts','jsx','tsx','c','cpp','java','rb','go','rs','sh','sql'].includes(ext)) return 'code'
    if (['md','txt','rtf','doc','docx','odt','pdf'].includes(ext)) return 'doc'
    return 'other'
  }

  // drop a message into an agent bar's convo (above the live input line), OR — for a CARD with
  // no convo (e.g. 📝 learn) — into its `.att-sink`. lets the + attach engine serve cards too.
  function say(bar, html) {
    const screen = bar.querySelector('.convo-screen')
    if (screen) {
      const msg = document.createElement('div')
      msg.className = 'msg msg-bot msg-attach'; msg.innerHTML = html
      screen.appendChild(msg); msg.scrollIntoView({ block: 'nearest' }); return
    }
    const sink = bar.querySelector('.att-sink')
    if (!sink) return
    const row = document.createElement('div'); row.className = 'att-row'; row.innerHTML = html
    sink.appendChild(row); row.scrollIntoView({ block: 'nearest' })
  }

  // open a route-target card. placeholder cards still open — they show the slot.
  function openCard(id) { if (window.toggleCard) window.toggleCard(id, true, {}) }

  // ── the menu dispatch — photo / screenshot / file / link ──────────────
  window.attachAction = function (bar, act) {
    const input = bar.querySelector('.ab-file')
    if (act === 'photo')      { input.accept = 'image/*'; input.setAttribute('capture', 'environment'); input.click() }
    else if (act === 'file')  { input.accept = ''; input.removeAttribute('capture'); input.click() }
    else if (act === 'link')   promptLink(bar)
    else if (act === 'screen') captureScreen(bar)
  }

  // 🔗 link — paste a url, cache it, hand the bot the link
  function promptLink(bar) {
    const url = window.prompt('paste a link')
    if (!url) return
    window.SANDBOX[url] = { kind: 'url', data: url }
    say(bar, `<div class="att-card"><div class="att-meta">🔗 <b>${esc(url)}</b><br><span class="att-dim">cached. the bot gets the link — reading its contents needs a reader endpoint or a browsing model.</span></div></div>`)
  }

  // 🖥️ screenshot — real on the web via screen-capture (https/Pages). native grabs direct.
  async function captureScreen(bar) {
    const md = navigator.mediaDevices
    if (!md || !md.getDisplayMedia) {
      say(bar, `<div class="att-card"><div class="att-meta">🖥️ <span class="att-dim">screenshot needs screen-capture — unavailable here. it needs https (works on Pages); native grabs it directly.</span></div></div>`)
      return
    }
    try {
      const stream = await md.getDisplayMedia({ video: true })
      const track = stream.getVideoTracks()[0]
      const video = document.createElement('video')
      video.srcObject = stream; await video.play()
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth; canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0)
      track.stop()
      canvas.toBlob(blob => window.attachFile(bar, new File([blob], `screenshot-${Date.now()}.png`, { type: 'image/png' })), 'image/png')
    } catch (e) {
      say(bar, `<div class="att-card"><div class="att-meta">🖥️ <span class="att-dim">screenshot canceled.</span></div></div>`)
    }
  }

  // ── a picked/shot file: cache it, then route it ───────────────────────
  window.attachFile = function (bar, file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    const k = kind(file.name, file.type)
    const reader = new FileReader()

    reader.onload = () => {
      window.SANDBOX[file.name] = { kind: k, ext, mime: file.type, data: reader.result }   // cached

      if (k === 'image') {
        say(bar, `<div class="att-card">
          <img class="att-img" src="${reader.result}" alt="${esc(file.name)}">
          <div class="att-meta"><b>${esc(file.name)}</b><br><span class="att-dim">cached. a model with vision reads it — one without will say it can't see it.</span></div>
        </div>`)
        // live: a vision model classifies + routes (e.g. food → 🥗 food, and asks).
      } else if (k === 'code') {
        openCard('monaco'); openCard('webview')
        say(bar, `<div class="att-card"><div class="att-meta"><b>${esc(file.name)}</b><br><span class="att-dim">opened in 🏁 monaco + 👀 preview. you've got a copy inline.</span></div></div>`)
      } else if (k === 'doc') {
        openCard('tiptap')
        say(bar, `<div class="att-card"><div class="att-meta"><b>${esc(file.name)}</b><br><span class="att-dim">opened in 📄 tiptap. you've got a copy inline.</span></div></div>`)
      } else if (k === 'calendar') {
        openCard('calendar')
        say(bar, `<div class="att-card"><div class="att-meta"><b>${esc(file.name)}</b><br><span class="att-dim">opened in 📅 calendar — cached. let's go over it together.</span></div></div>`)
      } else if (k === 'email') {
        openCard('email')
        say(bar, `<div class="att-card"><div class="att-meta"><b>${esc(file.name)}</b><br><span class="att-dim">opened in ✉️ email — cached. let's go over it together.</span></div></div>`)
      } else if (k === 'health') {
        openCard('spa')
        say(bar, `<div class="att-card"><div class="att-meta"><b>${esc(file.name)}</b><br><span class="att-dim">opened in 🧘 wellness — cached. let's read it together.</span></div></div>`)
      } else {
        say(bar, `<div class="att-card"><div class="att-meta"><b>${esc(file.name)}</b><br><span class="att-dim">a <b>.${esc(ext)}</b> file — cached. i've told the bot what it is.</span></div></div>`)
      }

      // FIRE ON UPLOAD (Sum, 2026-06-20): the drop IS a run. nudge the agent to react to the file it now
      // holds — per its own toolkit (wellness logs the plate · coder reads the code · PA files the doc).
      // echo off (the att-card already shows it). queues behind a live run via runTurn's FIFO.
      // tell the agent WHAT + WHERE it landed. it's ALWAYS shown (routing is by file-type, not the agent's
      // lane). so in-lane → act on it; out-of-lane → it's already open in its card, just say so and ask
      // what the user wants ("so what do you want me to do with this?") — never refuse, never fake-handle.
      const agentId = bar.dataset.agent
      if (agentId && window.runTurn && bar.querySelector('.ab-input')) {
        const noun = { image: 'a photo', code: 'a code file', doc: 'a document', calendar: 'a calendar',
          email: 'an email export', health: 'health data' }[k] || 'a file'
        const where = { code: '🏁 monaco + 👀 preview', doc: '📄 tiptap', calendar: '📅 calendar',
          email: '✉️ email', health: '🧘 wellness' }[k]
        window.runTurn(bar, agentId, `I just attached ${noun}: ${file.name}${where ? ` — it's open in ${where} now` : ''}.`, { echo: false })
      }
    }

    // images / unknowns / binary health ZIPs → data URL to show/store; everything text-y (code · docs ·
    // .ics · .mbox · fit/health json) → text, to hand inline.
    if (k === 'image' || k === 'other' || ext === 'zip') reader.readAsDataURL(file)
    else reader.readAsText(file)
  }

})()
