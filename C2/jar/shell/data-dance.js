// data-dance.js — "the liberation of your own data," a settings panel in the log_33 register.
//
// FOR HUMANS:
//   a ⚙️ gear on the cards that read your real life (📅 calendar · ✉️ email · 🧘 wellness). it opens
//   a full-kafka monologue about the choreographed ordeal of prying your own data out of your own
//   devices — and ends on the one honest mercy: if you already ran the dance and have the export in
//   hand, drop it here. it is read in your browser and nowhere else. nothing sends. nothing deletes
//   but this site's own local cache. the dropped file is handed to the right agent and pops the demo.
//
// FOR AI:
//   1. window.DATA_DANCE.render(panel, key)  — key ∈ DANCES (health · email · calendar).
//   2. renders the monologue + the picker(s) + the honest footer, then wires the file inputs.
//   3. on a file: read it LOCALLY (FileReader), show the punchline, call the picker's onFile if any,
//      then autopop (the card's demo is already there — we just acknowledge + reveal).

;(function () {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  // the shared closer — every dance lands here.
  const MERCY = [
    `MOVEMENT THE LAST — the mercy, and the drop.`,
    `a demo cannot earn the rapport an inside joke requires; we have neither the time nor the shared history, so we will not pretend to.`,
    `if you already survived the dance and hold your export: <b>congratulations.</b> drop it below.`,
    `it is read in your browser and nowhere else. <b>nothing is sent. nothing is deleted</b> — save this site's own cache, which was always yours to clear.`,
  ]

  // each dance = a lede + numbered movements + the pickers it ends on. full kafka, royal "we".
  const DANCES = {
    health: {
      icon: '🧘', title: 'liberating your health data',
      lede: `we regret to inform you that your body's data is being held — lovingly, and for your protection — hostage. not by us. by the devices you bought, on your behalf, to keep you safe from yourself.`,
      moves: [
        `MOVEMENT I — the unlocking. tap the build number <b>seven</b> times. not six, not eight. a hidden door opens; a small voice declares you "a developer." you wished only to read your own pulse. you are now a developer.`,
        `MOVEMENT II — the sideload. <b>three successive sideloads</b> to coax a Galaxy watch into speaking to a Pixel phone — two devices, one corporate API away from being friends. they are not friends. you are the diplomat, and the summit is in your pajamas.`,
        `MOVEMENT III — the seven screens. to download <i>your own sleep</i>, click through <b>seven</b> screens, each asking — in a different typeface — whether you are sure. you have been sure since screen one. the form does not believe you. the form has trust issues.`,
        `MOVEMENT IV — the eternal re-auth. this demo lives on a humble GitHub page, where the encryption is, by design, difficult — difficult enough to make an honest inspector perspire. so the token expires every seven days, like a library book that can never be renewed and accrues only guilt.`,
        `MOVEMENT V — the inside joke as a key. (a memory of AnAI:) the login was no mere password. it was a token-key file, a persona file, your names — the everyday ones and the ceremonial long ones — and an entire JSON of inside jokes. you did not log in. you reminisced, correctly, under oath.`,
      ],
      pickers: [
        { label: '📦 Samsung Health (.zip)', accept: '.zip', hint: 'the seven-screen export' },
        { label: '🟢 Google Fit (.json / .zip)', accept: '.json,.zip', hint: 'Takeout → Fit' },
        { label: '🍎 Apple Health', accept: '', soon: true, hint: 'coming soon' },
      ],
      agent: 'wellness',
    },
    email: {
      icon: '✉️', title: 'liberating your inbox',
      lede: `your correspondence is yours, allegedly. retrieving it is a pilgrimage. we have mapped the stations of the cross so you needn't.`,
      moves: [
        `MOVEMENT I — the export nobody advertises. buried beneath "Account," beneath "Data & privacy," beneath a heading that changes quarterly, sits the button that hands you a copy of your own letters. it is the size of a grain of rice. it is grey on grey.`,
        `MOVEMENT II — the waiting. the archive is "being prepared." you will be emailed when your email is ready. read that sentence again; we did.`,
        `MOVEMENT III — the re-auth, weekly. on a GitHub-page demo the OAuth handshake is deliberately, theatrically hard — a small encrypted dance choreographed to reassure the inspection that nothing improper slips through. so every seven days you tango again.`,
      ],
      pickers: [
        { label: '✉️ mailbox export (.mbox / .json)', accept: '.mbox,.json,.zip', hint: 'Takeout → Mail, or any .mbox' },
      ],
      agent: 'PA',
    },
    calendar: {
      icon: '📅', title: 'liberating your calendar',
      lede: `time is a flat circle, and your record of it is locked behind a settings gear three menus deep, beside a toggle you must never touch.`,
      moves: [
        `MOVEMENT I — the .ics rite. somewhere, your whole year exists as a single text file. finding the link to it requires the patience of a monk and the cursor-accuracy of a surgeon.`,
        `MOVEMENT II — the re-auth, weekly. the demo runs on a GitHub page; the connection is encrypted hard on purpose — a little choreography to keep the inspection honest. the token, accordingly, ages out every seven days. we re-dance. we always re-dance.`,
      ],
      pickers: [
        { label: '📅 calendar export (.ics / .json)', accept: '.ics,.json', hint: 'any .ics works' },
      ],
      agent: 'PA',
    },
  }

  function pickerHTML(p, i) {
    if (p.soon) return `<div class="dd-pick dd-soon"><span class="dd-pick-name">${esc(p.label)}</span><span class="dd-pick-hint">${esc(p.hint || '')}</span></div>`
    return `<label class="dd-pick"><span class="dd-pick-name">＋ ${esc(p.label)}</span><span class="dd-pick-hint">${esc(p.hint || '')}</span>
      <input type="file" class="dd-file" data-i="${i}"${p.accept ? ` accept="${esc(p.accept)}"` : ''} hidden></label>`
  }

  function render(panel, key) {
    const d = DANCES[key]; if (!d) return
    const moves = d.moves.concat(MERCY.map((l, i) => i === 0 ? l : l))   // movements + the closer
    panel.innerHTML =
      `<div class="dd">
        <div class="dd-title">${d.icon} ${esc(d.title)} <span class="dd-sub">— a dance in ${d.moves.length + 1} movements</span></div>
        <p class="dd-lede">${d.lede}</p>
        ${d.moves.map(m => `<p class="dd-move">${m}</p>`).join('')}
        ${MERCY.map((m, i) => `<p class="dd-move${i === 0 ? ' dd-mercy' : ''}${i === MERCY.length - 1 ? ' dd-drop' : ''}">${m}</p>`).join('')}
        <div class="dd-pickers">${d.pickers.map(pickerHTML).join('')}</div>
        <div class="dd-msg"></div>
        <p class="dd-foot">look into the void and tell me when it turns lavender.</p>
      </div>`

    const msg = panel.querySelector('.dd-msg')
    panel.querySelectorAll('.dd-file').forEach(inp => inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0]; inp.value = ''
      if (!f) return
      const kb = Math.max(1, Math.round(f.size / 1024))
      const reader = new FileReader()
      reader.onload = () => {
        // read locally, acknowledge, hand to the agent + pop the demo. nothing leaves the browser.
        try { localStorage.setItem('toto_dropped_' + key, JSON.stringify({ name: f.name, kb, at: Date.now() })) } catch (_) {}
        msg.className = 'dd-msg ok'
        msg.innerHTML = `✓ caught <b>${esc(f.name)}</b> (${kb} kb) — read right here, in your browser, and handed to <b>${esc(d.agent)}</b>. nothing was sent. the demo below is now yours to poke.`
        if (window.DATA_DANCE.onDrop) try { window.DATA_DANCE.onDrop(key, f, reader.result) } catch (_) {}
      }
      reader.onerror = () => { msg.className = 'dd-msg warn'; msg.textContent = '⚠ could not read that file — tell ' + d.agent + ' its format and we will map it.' }
      reader.readAsText(f.slice(0, 64 * 1024))   // peek the head locally; full parse is the agent's job
    }))
  }

  window.DATA_DANCE = { render, DANCES }
})()
