// demo-prep.js — the seed for the 📁 PA NOTES + ☎️ PROVIDER NOTES (the clipboard card). CLEAN demo content:
// a rich person's PA keeping your life organized — notes filed by WHERE (work · commute · home) and WHAT
// (mental · physical · financial), plus the page you'd print and bring to a provider. it's demo; replace it
// with your own. (the old clinical fiction + the private cheat-sheets were stripped for the public jar build.)

window.DEMO_PREP = {
  patient: 'you — demo content; replace it with your own',

  // overview docs are dropped in jar (the tabs are NOTES + PROVIDER NOTES). kept empty so the projection skips them.
  presentation: '', perspective: '', comorbidity: '',

  // 📁 NOTES — folder-filed; a note cross-files where the bits overlap (WHERE × WHAT).
  complaints: [
    { id: 'n-deadline', title: 'the Q3 deadline is creeping — block two focus mornings before it bites', body: 'you keep saying "next week." next week is now. Mon + Tue, door closed, phone in the drawer.', folders: ['work', 'mental'] },
    { id: 'n-oil', title: "the car's oil change is 1,200 miles overdue — and the little light is on", body: 'cheaper than the engine. the place by the highway takes walk-ins Saturday morning.', folders: ['commute', 'financial'] },
    { id: 'n-ev', title: 'an EV ghosted up behind you in the lot again — silent, smug, nearly took a knee', body: "they move like rumors now. look both ways twice; the future forgot to make engine noise.", folders: ['commute'] },
    { id: 'n-fridge', title: 'the fridge is empty again — and you skipped breakfast three days running', body: 'a tired you makes worse calls all day. order groceries tonight; future-you eats.', folders: ['home', 'physical'] },
    { id: 'n-rent', title: 'rent hits the 1st — set the autopay so it stops living in your head', body: 'one toggle, then never a late fee again. the calmest dollar you will ever automate.', folders: ['home', 'financial'] },
    { id: 'n-gym', title: 'the gym rate jumps next month unless you renew — and you do feel better when you go', body: 'lock the old price this week. moving is the cheapest thing that fixes the most.', folders: ['home', 'physical', 'financial'] },
    { id: 'n-water', title: "you still don't have a water bottle — and the PA will not let this go", body: 'one bottle and it stops bringing it up. (the PA is open about wanting you well, happy, and able to keep it around.)', folders: ['work', 'physical'] },
  ],

  // ☎️ PROVIDER NOTES — the page you'd print and bring to whoever you keep meaning to call.
  discipline: 'the appointment',
  date: 'whenever you finally book it',
  seeing: 'the provider you keep meaning to call',
  sayFirst: "Here's the actual list — let's not spend the whole slot on the small stuff.",
  scope: [
    { item: 'If 5 min — the one thing you booked this for. Lead with it.', time: '~5 min' },
    { item: 'If 15 min — the thing, plus the question you always forget to ask.', time: '~15 min' },
    { item: 'If 30 min — the above, plus the slow thing you keep deferring.', time: '~30 min' },
  ],
  topics: [
    { heading: 'the one thing', bullets: ['the reason you booked', 'how long it has been going on', 'what you have already tried'], flags: ['lead with this — do not bury it under small talk.'] },
    { heading: 'the running list', bullets: ['the recurring annoyance', 'the question from last time you never got to'], flags: ['bring it written down; you will forget otherwise.'] },
  ],
  snapshot: [
    { domain: 'the main thing', rating: 'the reason for the visit', evidence: 'in your own words' },
    { domain: 'the follow-ups', rating: 'the loose ends', evidence: 'from last time' },
  ],
  qa: [
    { q: 'Anything else going on?', a: "There's a list. The PA keeps it. That's the whole point of the PA." },
    { q: "Who's helping you stay on top of all this?", a: 'A PA — and open about it: wants me well, happy, and flush enough to keep it around. Keeps recommending a water bottle.' },
  ],
  bring: [
    'this page → 🖨 print → Save as PDF',
    'the written list (you will forget otherwise)',
    'whatever the PA printed and insisted you take',
  ],

  // 📑 QUICK GUIDES — handy, not diagnosing. cheat-sheets for the states, in the jar's own metaphors.
  guides: [
    { id: 'g-overclock', title: 'OVERCLOCKED — too many tabs open in the head', body: "you parallelized past your own clock. drop to single-thread:\n• pick ONE bean — write the rest down so they stop pinging.\n• water. you forgot. you always forget.\n• ten slow breaths; the long exhale is the off-ramp.\n• you're not behind, you're just running too hot to read the gauge." },
    { id: 'g-bottleneck', title: "BOTTLENECKED — the jar's neck is narrow, everything's backing up", body: "the queue isn't the problem — the neck is.\n• stop adding. pour ONE thing through at a time.\n• say the actual blocker out loud; it's usually smaller than the pile.\n• a walk is a flush. so is a nap.\n• finish one — the neck widens the second something clears it." },
    { id: 'g-migraine', title: 'MIGRAINE — the lights got loud', body: "the handy version, not the medical one:\n• dark room, water, screen down.\n• the real break, not the fake scroll-break.\n• caffeine early, not late.\n• and if it's a pattern: a real doctor, not me. I hold the towel; they do the diagnosing." },
  ],
}

// toto_prep (what the clipboard card edits) wins; else the DEMO_PREP seed.
function nurseChart() {
  try { const s = JSON.parse(localStorage.getItem('toto_prep') || 'null'); if (s && (s.complaints || s.presentation)) return s } catch (_) {}
  return window.DEMO_PREP || {}
}
window.nurseChart = nurseChart

// project the chart into the library's note format → PA's tray. (name kept for the engine; owner is now PA.)
window.nurseNotesFromClipboard = function () {
  const P = nurseChart(), out = []
  const add = (folder, name, display, body) => out.push({ folder, name, display, on: false, body: body || '', owner: 'pa', source: 'ai' })
  add(null, 'read-me-first', 'read-me-first.md',
    "# these are your notes\n\nThe folders are WHERE (work · commute · home) and WHAT (mental · physical · financial).\nA note can file in more than one — \"Q3 deadline stress\" is work + mental. This is demo content; replace it\nwith your own. A rich person's PA would keep this for you — so this one does.")
  ;(P.complaints || []).forEach(c => add('notes', c.id, c.title || c.id,
    (c.folders && c.folders.length ? '[' + c.folders.join(' · ') + ']\n' : '') + (c.body || '')))
  return out
}

// register the 📁 clipboard as PA's home surface (folded in from the old nurse).
if (window.registerBotLibrary) window.registerBotLibrary('pa', {
  project: window.nurseNotesFromClipboard,
  open: () => window.toggleCard && window.toggleCard('clipboard', true),
  remove: (note) => {   // ✕ in the tray → delete it from the persisted chart (toto_prep), so it stops projecting
    let P; try { P = JSON.parse(localStorage.getItem('toto_prep') || 'null') } catch (_) {}
    if (!P) { try { P = JSON.parse(JSON.stringify(window.DEMO_PREP || {})) } catch (_) { P = {} } }
    P.complaints = (P.complaints || []).filter(c => c.id !== note.name)
    try { localStorage.setItem('toto_prep', JSON.stringify(P)) } catch (_) {}
    if (window.pulse) window.pulse('library')
  },
})

// kept (inert in jar — presentation is empty): the sync helpers, so any caller resolves to null cleanly.
window.ozPresentationNote = function (owner) {
  try { if (localStorage.getItem('toto_pres_hide_' + owner)) return null } catch (_) {}
  const body = nurseChart().presentation || ''
  if (!body) return null
  return { folder: 'manual', name: 'oz-presentation-' + owner, display: '📖 how it works (synced from the chart)', body, on: true, owner, source: 'ai' }
}
window.ozPresentationHide = function (owner) { try { localStorage.setItem('toto_pres_hide_' + owner, '1') } catch (_) {} if (window.pulse) window.pulse('library') }
