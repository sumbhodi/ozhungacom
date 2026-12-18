// learn.js — the LEARN card (📝). the education surface: an input at top
// (describe a concept · add a link · drop a file · take a pic → create course)
// → collapsible bars, the learner pipeline:
//   snippet (summary) · 🎓 PhD · 🧒 5th-grade · 🧭 explore · 🎯 practice · ✅ test.
// the learn card BUILDS the course (this IQ page) from a prompt + a tool box — one job.
// it CAN'T chat. to chat about the course, open the tutor AGENT (it reads this card WITH you).
// PRACTICE goes forever (endless reps), TEST is 5–10, scored at the end.
// build phase: a sample course is pre-loaded — live build is next. see learn-build.md.

window.CARD_BUILDERS = window.CARD_BUILDERS || {}

// a sample course (place value) — three depths · explore · practice pool · test.
const SAMPLE = {
  // snippet — the summary of what it learned (web-search digest).
  core: `Each digit's worth = its face value × its <b>place</b>. In <b>472</b>, the 7 sits in the tens place, so it means <b>70</b>.`,

  // 🎓 PhD — professor to a smart student in another field. all jargon named + glossed.
  phd: `<b>Positional notation:</b> a numeral d<sub>n</sub>…d<sub>1</sub>d<sub>0</sub> in base <i>b</i> denotes Σ d<sub>i</sub>·b<sup>i</sup> — the <b>place</b> is the exponent (i), the <b>digit</b> is the coefficient (d<sub>i</sub>). Base-10 is the default; swap <i>b</i> and the same machinery gives binary (b=2) or hex (b=16). This is exactly why <b>carrying</b> works: overfill a place and it rolls into the next exponent.`,

  // 🧒 5th grade — NOT talking down to a kid. a sharp 5th grader who just looked it up.
  fifth: `Think of money. A <b>$472</b> tag is 4 hundred-dollar bills, 7 tens, 2 ones. The 7 isn't just "seven" — it's seven <i>tens</i>, because of <i>where it sits</i>. Slide it one spot left and it's worth ten times more. That's the whole trick: position is value.`,

  // 🧭 explore — where this goes next. click one → it loads into the input.
  explore: [
    '→ regrouping & carrying',
    '→ decimals — the places after the dot',
    '→ other bases — binary & hex',
    '→ rounding & estimation',
  ],

  // 🎯 practice — ENDLESS pool. each problem is one or more STEPS (multi-step when the
  //    material wants it, e.g. math). wrong → teach by elimination + retry. finish a
  //    problem → "keep exploring" (next problem, loops forever) or "take the test".
  practice: [
    { skill: 'reading place value', steps: [
      { prompt: `In <b>3,802</b>, what is the <b>8</b> worth?`, choices: [
        { text:'8',   ok:false, why:"that's its face value — but place matters. where does the 8 sit?" },
        { text:'80',  ok:false, why:"that's the tens place. count from the right: ones, tens, hundreds…" },
        { text:'800', ok:true,  why:"right — the 8 is in the hundreds place: 8 × 100 = 800." },
        { text:'tell me a joke', ok:false, why:"why did the digit move left? for a raise. (now — where does the 8 sit?)" },
      ] },
    ] },
    { skill: 'naming the place', steps: [
      { prompt: `<b>Step 1.</b> In <b>6,471</b>, which place is the <b>4</b> in?`, choices: [
        { text:'ones',      ok:false, why:"ones is the 1, on the far right." },
        { text:'tens',      ok:false, why:"count from the right: ones, tens, hundreds…" },
        { text:'hundreds',  ok:true,  why:"yes — ones, tens, hundreds. now: its value?" },
        { text:'thousands', ok:false, why:"thousands is the 6. step right one." },
      ] },
      { prompt: `<b>Step 2.</b> So what is the <b>4</b> worth?`, choices: [
        { text:'4',     ok:false, why:"that's the face value — but it sits in the hundreds." },
        { text:'40',    ok:false, why:"that would be the tens place." },
        { text:'400',   ok:true,  why:"right — 4 × 100 = 400." },
        { text:'4,000', ok:false, why:"that's the thousands place (the 6)." },
      ] },
    ] },
    { skill: 'reading place value', steps: [
      { prompt: `In <b>590</b>, what is the <b>5</b> worth?`, choices: [
        { text:'5',     ok:false, why:"face value — where does the 5 sit?" },
        { text:'50',    ok:false, why:"that's the tens place (the 9)." },
        { text:'500',   ok:true,  why:"yes — hundreds place: 5 × 100." },
        { text:'5,000', ok:false, why:"one place too far left." },
      ] },
    ] },
  ],

  // ✅ test — 5–10 problems, single-select, score at the end. no teaching mid-test.
  test: [
    { prompt:`In <b>5,140</b>, the <b>1</b> is worth…`,                       choices:[{t:'1',ok:false},{t:'10',ok:false},{t:'100',ok:true},{t:'1,000',ok:false}] },
    { prompt:`Which digit is in the <b>thousands</b> place in <b>5,140</b>?`, choices:[{t:'5',ok:true},{t:'1',ok:false},{t:'4',ok:false},{t:'0',ok:false}] },
    { prompt:`In <b>72</b>, the <b>7</b> means…`,                             choices:[{t:'7',ok:false},{t:'70',ok:true},{t:'700',ok:false},{t:'7 ones',ok:false}] },
    { prompt:`Move the <b>3</b> in <b>30</b> one place left — now worth…`,    choices:[{t:'3',ok:false},{t:'30',ok:false},{t:'300',ok:true},{t:'3,000',ok:false}] },
    { prompt:`How many <b>hundreds</b> make <b>1,000</b>?`,                   choices:[{t:'1',ok:false},{t:'10',ok:true},{t:'100',ok:false},{t:'1,000',ok:false}] },
    { prompt:`Bigger: the <b>2</b> in <b>250</b>, or the <b>9</b> in <b>90</b>?`, choices:[{t:'the 2 (200)',ok:true},{t:'the 9 (90)',ok:false},{t:'equal',ok:false},{t:"can't tell",ok:false}] },
  ],
}

function escapeAttr(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }

// ── saved courses — a flat library (subject/sub-subject folders are the OPTIONAL "logical" layer; the demo
//    saves one lesson at a time into a course). a course = { id, title, savedAt, lessons:[lesson] }. on Tauri
//    this same shape becomes real folders + .md files; here it's one localStorage key. ──
function lcLoad() { try { const a = JSON.parse(localStorage.getItem('toto_learn_courses') || '[]'); return Array.isArray(a) ? a : [] } catch (_) { return [] } }
function lcSave(a) { try { localStorage.setItem('toto_learn_courses', JSON.stringify(a)) } catch (_) {} if (window.pulse) window.pulse('library') }
function lcId() { return 'lc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }
function lcRows() {
  const list = lcLoad()
  if (!list.length) return `<div class="lc-empty">no saved courses yet — make a lesson, then 💾 save</div>`
  return list.map(c => { const n = (c.lessons || []).length || 1; return `<div class="lc-row">
      <button class="lc-load" data-id="${c.id}">${escapeAttr(c.title)}<span class="lc-when"> · ${n} lesson${n > 1 ? 's' : ''}</span></button>
      <button class="lc-x" data-id="${c.id}" title="delete this course">✕</button>
    </div>` }).join('')
}

// ── performance tracker — THE APP COUNTS (deterministic, free, exact); the AI JUDGES (a bean reads this rollup
//    + writes the skills/weaknesses list, moving weak→skill on a trend). every answer logs { skill, ok, ms }. ──
function perfLoad() { try { const a = JSON.parse(localStorage.getItem('toto_learn_perf') || '[]'); return Array.isArray(a) ? a : [] } catch (_) { return [] } }
function perfLog(skill, ok, ms) { const a = perfLoad(); a.push({ skill: skill || 'general', ok: !!ok, ms: ms | 0, at: Date.now() }); try { localStorage.setItem('toto_learn_perf', JSON.stringify(a.slice(-500))) } catch (_) {} }
function perfRollup() {
  const by = {}; perfLoad().forEach(r => { (by[r.skill] = by[r.skill] || []).push(r) })
  return Object.keys(by).map(skill => {
    const rows = by[skill], n = rows.length, right = rows.filter(r => r.ok).length
    const ms = rows.filter(r => r.ms > 0).map(r => r.ms), avgMs = ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) : 0
    const half = Math.max(1, Math.floor(n / 2))
    const earlyPct = Math.round(100 * rows.slice(0, half).filter(r => r.ok).length / half)
    const recentPct = Math.round(100 * rows.slice(-half).filter(r => r.ok).length / half)
    return { skill, n, pct: Math.round(100 * right / n), avgMs, earlyPct, recentPct }
  }).sort((a, b) => a.pct - b.pct)   // weakest first — the AI reads this list when it builds the next practice
}
// the DETERMINISTIC stand-in for the AI's judgment (live tutor replaces this; same rollup in, same shape out)
function perfTier(r) {
  if (r.n < 3) return { tier: 'new', label: 'warming up' }
  if (r.pct >= 80) return { tier: 'skill', label: r.recentPct - r.earlyPct >= 25 ? 'skill ↑ (was weak)' : 'skill' }
  if (r.pct < 55) return { tier: 'weak', label: 'weak spot' }
  return { tier: 'mid', label: 'practicing' }
}
function progressRows() {
  const rolls = perfRollup()
  if (!rolls.length) return `<div class="lpg-empty">answer some practice — your skills &amp; weak spots fill in from how you do (the AI writes them; here a simple rule stands in)</div>`
  return rolls.map(r => { const t = perfTier(r); return `<div class="lpg-row lpg-t-${t.tier}">
      <span class="lpg-skill">${escapeAttr(r.skill)}</span>
      <span class="lpg-bar"><span class="lpg-fill" style="width:${r.pct}%"></span></span>
      <span class="lpg-pct">${r.pct}%</span>
      <span class="lpg-time">${r.avgMs ? (r.avgMs / 1000).toFixed(1) + 's' : '—'}</span>
      <span class="lpg-tier">${t.label}</span>
    </div>` }).join('')
}

// ── a plain bar (snippet · PhD · 5th) ────────────────────────────────
function lbar(title, html, open) {
  return `<div class="lbar${open ? ' open' : ''}">
    <button class="lbar-head">${title}</button>
    <div class="lbar-body">${html}</div>
  </div>`
}

// ── explore — a list of directions; click one to seed the next course ──
function lbarExplore(items, open) {
  const list = items.map(t => `<button class="le-item">${t}</button>`).join('')
  return `<div class="lbar${open ? ' open' : ''}">
    <button class="lbar-head">🧭 explore</button>
    <div class="lbar-body"><div class="le-list">${list}</div></div>
  </div>`
}

// ── practice — an empty arena; mountPractice runs the endless engine ──
function lbarPractice(open) {
  return `<div class="lbar lbar-practice${open ? ' open' : ''}">
    <button class="lbar-head">🎯 practice</button>
    <div class="lbar-body"><div class="lp-arena"></div></div>
  </div>`
}

// ── test — single-select per question, check → score. no mid-teaching. ──
function lbarTest(tests, open) {
  const qs = tests.map((t, qi) => {
    const choices = t.choices.map(c =>
      `<button class="lt-choice" data-q="${qi}" data-ok="${c.ok}">${c.t}</button>`).join('')
    return `<div class="lt-q" data-q="${qi}">
      <p class="lp-prompt">${t.prompt}</p>
      <div class="lp-choices">${choices}</div>
    </div>`
  }).join('')
  return `<div class="lbar lbar-test${open ? ' open' : ''}">
    <button class="lbar-head">✅ test your knowledge</button>
    <div class="lbar-body">
      ${qs}
      <button class="lt-check">check my score</button>
      <div class="lt-score"></div>
    </div>
  </div>`
}

function buildLearn() {
  // run through the CARD BUILDER — makeCard gives the 📝 head + ▾ collapse; the body is the
  // learner pipeline. p-learn dresses it in the TUTOR's blue (the tutor drives this card, so
  // they match the way the nurse matches the injection).
  const gear = buildLearnGear()
  const skills = loadLearnSkills()
  const body = htmlNode(`
    <div class="learn-body">
      <div class="learn-settings" hidden>
        ${buildSettingsHTML(skills)}
      </div>
      <div class="learn-input">
        <textarea class="learn-q" rows="1" placeholder="describe a concept · paste a link · or load your homework…"></textarea>
        <div class="learn-tools">
          <button class="learn-tool" data-act="photo"  title="take a picture">📷</button>
          <button class="learn-tool" data-act="screen" title="screenshot">🖥️</button>
          <button class="learn-tool" data-act="file"   title="drop a file">📎</button>
          <button class="learn-tool" data-act="link"   title="add a link">🔗</button>
          <button class="learn-create">✨ create lesson</button>
          <button class="learn-save" title="save this lesson into a course">💾 save</button>
        </div>
        <input type="file" class="ab-file" hidden>
        <div class="att-sink"></div>
      </div>
      <div class="learn-bars">
        <div class="lbar lcourses"><button class="lbar-head">📚 my courses</button><div class="lbar-body lc-list">${lcRows()}</div></div>
        ${lbar('snippet', SAMPLE.core, true)}
        ${lbar('🎓 PhD', SAMPLE.phd, false)}
        ${lbar('🧒 5th grade', SAMPLE.fifth, false)}
        ${lbarExplore(SAMPLE.explore, false)}
        ${lbarPractice(false)}
        ${lbarTest(SAMPLE.test, false)}
      </div>
    </div>`)
  const card = window.makeCard({ id: 'learn', icon: '📝', title: 'learn', skin: 'card-learn p-learn', wear: 'historian', topbar: gear, body, jewels: false, stop: false, bottom: true })
  wireLearn(card)
  wireLearnSettings(card)
  return card
}

// ── practice engine — endless. multi-step. wrong teaches; right advances. ──
function mountPractice(card) {
  const arena = card.querySelector('.lp-arena')
  const pool = SAMPLE.practice
  let pi = 0   // which problem (loops forever)

  function renderStep(si) {
    const prob = pool[pi]
    const s = prob.steps[si]
    const stepTag = prob.steps.length > 1 ? `<span class="lp-step">step ${si + 1} / ${prob.steps.length}</span>` : ''
    const choices = s.choices.map(c =>
      `<button class="lp-choice" data-ok="${c.ok}" data-why="${escapeAttr(c.why)}">${c.text}</button>`).join('')
    arena.innerHTML = `${stepTag}
      <p class="lp-prompt">${s.prompt}</p>
      <div class="lp-choices">${choices}</div>
      <div class="lp-feedback"></div>`

    const fb = arena.querySelector('.lp-feedback')
    const shownAt = Date.now(); let logged = false   // the stopwatch starts when the step renders
    arena.querySelectorAll('.lp-choice').forEach(c => c.addEventListener('click', () => {
      const ok = c.dataset.ok === 'true'
      if (!logged) {   // the FIRST answer to this step is the score — first-try correctness + time-to-answer
        logged = true; perfLog(prob.skill, ok, Date.now() - shownAt)
        const pg = card.querySelector('.lpg-list'); if (pg) pg.innerHTML = progressRows()
      }
      if (ok) {
        c.classList.add('lp-right')
        arena.querySelectorAll('.lp-choice').forEach(x => { x.disabled = true })
        fb.innerHTML = `<span class="lp-ok">✅ ${c.dataset.why}</span>`
        const next = si + 1
        setTimeout(() => (next < prob.steps.length ? renderStep(next) : renderDone()), 650)
      } else {
        c.classList.add('lp-wrong'); c.disabled = true
        fb.innerHTML = `<span class="lp-no">${c.dataset.why}</span>`
      }
    }))
  }

  // problem finished → the fork: keep exploring (next, forever) or take the test
  function renderDone() {
    arena.innerHTML = `
      <p class="lp-done">nice. that one's yours.</p>
      <div class="lp-next">
        <button class="lp-go">keep exploring →</button>
        <button class="lp-totest">take the test ✅</button>
      </div>`
    arena.querySelector('.lp-go').addEventListener('click', () => { pi = (pi + 1) % pool.length; renderStep(0) })
    arena.querySelector('.lp-totest').addEventListener('click', () => {
      const test = card.querySelector('.lbar-test')
      if (test) { test.classList.add('open'); test.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
    })
  }

  renderStep(0)
}

function wireLearn(card) {
  // collapse / expand each bar
  card.querySelectorAll('.lbar-head').forEach(h =>
    h.addEventListener('click', () => h.parentElement.classList.toggle('open')))

  // explore — click a direction → load it into the input as the next concept
  card.querySelectorAll('.le-item').forEach(it => it.addEventListener('click', () => {
    const q = card.querySelector('.learn-q')
    q.value = it.textContent.replace(/^→\s*/, '')
    q.focus()
  }))

  // practice — the endless engine
  mountPractice(card)

  // test — single-select per question (assessment, no teaching until you check)
  card.querySelectorAll('.lt-choice').forEach(c => c.addEventListener('click', () => {
    card.querySelectorAll(`.lt-choice[data-q="${c.dataset.q}"]`).forEach(x => x.classList.remove('lt-sel'))
    c.classList.add('lt-sel')
  }))

  // test — check → grade all, mark right/wrong, score at the end, reveal misses
  const checkBtn = card.querySelector('.lt-check')
  if (checkBtn) checkBtn.addEventListener('click', () => {
    const qs = card.querySelectorAll('.lt-q')
    let correct = 0
    qs.forEach(q => {
      const sel = q.querySelector('.lt-choice.lt-sel')
      q.querySelectorAll('.lt-choice').forEach(x => { x.disabled = true })
      const right = sel && sel.dataset.ok === 'true'
      perfLog(q.dataset.skill || 'reading place value', right, 0)   // tracking spans tests too (no per-Q timer in a batch test)
      if (right) { sel.classList.add('lt-right'); correct++ }
      else {
        if (sel) sel.classList.add('lt-wrong')
        const r = q.querySelector('.lt-choice[data-ok="true"]')
        if (r) r.classList.add('lt-right')
      }
    })
    card.querySelector('.lt-score').textContent = `you scored ${correct} / ${qs.length}`
    const pg = card.querySelector('.lpg-list'); if (pg) pg.innerHTML = progressRows()
  })

  // the input tools — borrow the + attach ENGINE (attach.js): 📷 photo · 🖥️ screenshot · 📎 file ·
  // 🔗 link → window.SANDBOX, and the captured material shows in the .att-sink (homework to course).
  card.querySelectorAll('.learn-tool[data-act]').forEach(b => b.addEventListener('click', () => {
    if (window.attachAction) window.attachAction(card, b.dataset.act)
  }))
  const learnFile = card.querySelector('.ab-file')
  if (learnFile) learnFile.addEventListener('change', () => {
    if (learnFile.files[0] && window.attachFile) window.attachFile(card, learnFile.files[0])
    learnFile.value = ''   // re-pick the same file ok
  })

  // create lesson — live tutor generation is the fast-follow; for now it re-reveals the lesson bars
  // (skip the 📚 courses bar — open the snippet, not the library).
  card.querySelector('.learn-create').addEventListener('click', () => {
    card.querySelectorAll('.lbar:not(.lcourses)').forEach((b, i) => {
      b.classList.toggle('open', i === 0)
      b.classList.add('lbar-fresh'); setTimeout(() => b.classList.remove('lbar-fresh'), 600)
    })
  })

  // ── courses — 💾 save the current lesson into a new course · click to load · ✕ to delete ──
  const renderCourses = () => { const el = card.querySelector('.lc-list'); if (el) el.innerHTML = lcRows() }
  const saveBtn = card.querySelector('.learn-save')
  saveBtn.addEventListener('click', () => {
    const q = card.querySelector('.learn-q')
    const title = q.value.trim() || ('course ' + (lcLoad().length + 1))
    const list = lcLoad()
    list.unshift({ id: lcId(), title, savedAt: Date.now(), lessons: [JSON.parse(JSON.stringify(SAMPLE))] })   // demo: one lesson / save (the real generated lesson lands here later)
    lcSave(list); renderCourses()
    card.querySelector('.lcourses').classList.add('open')
    const t = saveBtn.textContent; saveBtn.textContent = '✓ saved'; setTimeout(() => { saveBtn.textContent = t }, 1500)
  })
  card.querySelector('.lc-list').addEventListener('click', e => {
    const del = e.target.closest('.lc-x')
    if (del) { lcSave(lcLoad().filter(c => c.id !== del.dataset.id)); renderCourses(); return }
    const load = e.target.closest('.lc-load')
    if (load) {
      const c = lcLoad().find(x => x.id === load.dataset.id); if (!c) return
      const L = (c.lessons || [])[0] || SAMPLE
      card.querySelector('.learn-q').value = c.title
      // restore the read-only text bars from the stored lesson (snippet · PhD · 5th). explore/practice/test
      // keep the shared engine — and once generation is live, those carry per-lesson content too.
      const bodies = card.querySelectorAll('.lbar:not(.lcourses) > .lbar-body')
      if (bodies[0]) bodies[0].innerHTML = L.core || ''
      if (bodies[1]) bodies[1].innerHTML = L.phd || ''
      if (bodies[2]) bodies[2].innerHTML = L.fifth || ''
      card.querySelectorAll('.lbar:not(.lcourses)').forEach((b, i) => b.classList.toggle('open', i === 0))
    }
  })
}

// ── learn settings (⚙️ gear) — learning profile + skills/weakness filesystem ──

function lGet(k)  { return localStorage.getItem(k) || '' }
function lSet(k,v){ localStorage.setItem(k, v) }
function lEsc(s)  { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') }

const DISORDER_OPTS = ['dyslexia','dyscalculia','dysgraphia','ADHD','ASD','none','other']
const STYLE_OPTS    = ['visual','auditory','kinesthetic','reading-writing','other']
const LEARN_FOLDERS = ['math','science','writing','reading','music','art','history','health','CS']

function loadLearnSkills() {
  try { const s = localStorage.getItem('toto_learn_skills'); if (s) return JSON.parse(s) } catch (_) {}
  return []
}
function saveLearnSkills(sk) { try { localStorage.setItem('toto_learn_skills', JSON.stringify(sk)) } catch (_) {} if (window.pulse) window.pulse('library') }

function lsFileRow(s) {
  return `<div class="ls-file" data-name="${lEsc(s.name)}">
    <div class="ls-fhead">
      <div class="ls-tog${s.on?' on':''}" title="load into tutor's context"></div>
      <span class="ls-fname">${lEsc(s.display)}</span>
      <span class="ls-flex"></span>
      <button class="ls-del ls-file-del" data-name="${lEsc(s.name)}" title="remove">✕</button>
    </div>
    <textarea class="ls-body" rows="2" data-name="${lEsc(s.name)}" spellcheck="false">${lEsc(s.body)}</textarea>
  </div>`
}

function buildSkillSection(skills, type) {
  const inType = skills.filter(s => s.type === type)
  const usedFolders = [...new Set(inType.map(s => s.folder).filter(Boolean))]
  const allFolders  = [...new Set([...LEARN_FOLDERS, ...usedFolders])]
  const parts = []
  inType.filter(s => !s.folder).forEach(s => parts.push(lsFileRow(s)))
  allFolders.forEach(folder => {
    const files = inType.filter(s => s.folder === folder)
    const anyOn = files.some(f => f.on)
    parts.push(`<div class="ls-folder" data-folder="${lEsc(folder)}" data-type="${type}">
      <div class="ls-fhead ls-folder-head">
        <div class="ls-tog${anyOn?' on':''} ls-folder-tog" data-folder="${lEsc(folder)}" data-type="${type}" title="toggle all"></div>
        <span class="ls-fname ls-folder-name">📁 ${lEsc(folder)}</span>
        <span class="ls-flex"></span>
        <button class="ls-add-file" data-folder="${lEsc(folder)}" data-type="${type}" title="add ${type}">+</button>
        <button class="ls-del ls-folder-del" data-folder="${lEsc(folder)}" data-type="${type}" title="remove folder">✕</button>
      </div>
      <div class="ls-folder-files">${files.map(lsFileRow).join('')}</div>
    </div>`)
  })
  return parts.join('')
}

function buildSettingsHTML(skills) {
  const style = lGet('toto_learn_style') || 'visual'
  const disorders = JSON.parse(lGet('toto_learn_disorders') || '[]')
  const styleOpts = STYLE_OPTS.map(o => `<option${o===style?' selected':''}>${o}</option>`).join('')
  const disorderCks = DISORDER_OPTS.map(d =>
    `<label class="ls-ck-row"><input type="checkbox" value="${d}"${disorders.includes(d)?' checked':''}> ${d}</label>`
  ).join('')
  return `<div class="ls-profile">
    <div class="ls-row"><label class="ls-label">how I want to learn</label>
      <textarea class="ls-ta" rows="3" data-lk="toto_learn_how" spellcheck="false">${lEsc(lGet('toto_learn_how'))}</textarea></div>
    <div class="ls-row"><label class="ls-label">learning style</label>
      <select class="ls-sel" data-lk="toto_learn_style">${styleOpts}</select></div>
    <div class="ls-row${style==='other'?'':' ls-hide'}" data-row="style-other"><label class="ls-label">describe your style</label>
      <input class="ls-in" type="text" data-lk="toto_learn_style_other" value="${lEsc(lGet('toto_learn_style_other'))}"></div>
    <div class="ls-row"><label class="ls-label">learning disorder</label>
      <div class="ls-disorders">${disorderCks}</div></div>
    <div class="ls-row"><label class="ls-label">what makes it hard</label>
      <textarea class="ls-ta" rows="3" data-lk="toto_learn_hard" spellcheck="false">${lEsc(lGet('toto_learn_hard'))}</textarea></div>
  </div>
  <div class="ls-section-head">📊 skills &amp; weak spots</div>
  <div class="ls-skillnote">the tutor writes these from how you do in practice &amp; tests — a weak spot moves to a skill when the trend earns it. (a simple rule stands in until live generation; weakest first, the order it builds your next practice from.)</div>
  <div class="lpg-list">${progressRows()}</div>
  <div class="ls-close-row"><button class="ls-close">✕ close settings</button></div>`
}

// wire a learn-settings panel element — shared by the learn card gear and the tutor gear.
// reads/writes the same localStorage keys. each call creates its own skills closure.
function wireLearnPanel(panel) {
  let skills = loadLearnSkills()

  function rerenderTree(type) {
    const tree = panel.querySelector('[data-tree="' + type + '"]')
    if (tree) tree.innerHTML = buildSkillSection(skills, type)
    wireTree()
  }

  function wireTree() {
    panel.querySelectorAll('.ls-folder-tog').forEach(tog => tog.addEventListener('click', e => {
      e.stopPropagation()
      const folder = tog.dataset.folder, type = tog.dataset.type
      const files  = skills.filter(s => s.folder === folder && s.type === type)
      const anyOn  = files.some(s => s.on)
      files.forEach(s => s.on = !anyOn)
      saveLearnSkills(skills); rerenderTree(type)
    }))
    panel.querySelectorAll('.ls-tog:not(.ls-folder-tog)').forEach(tog => {
      const row = tog.closest('.ls-file'); if (!row) return
      tog.addEventListener('click', e => {
        e.stopPropagation()
        const s = skills.find(x => x.name === row.dataset.name)
        if (!s) return; s.on = !s.on; tog.classList.toggle('on', s.on); saveLearnSkills(skills)
      })
    })
    panel.querySelectorAll('.ls-body').forEach(ta => ta.addEventListener('input', () => {
      const s = skills.find(x => x.name === ta.dataset.name)
      if (s) { s.body = ta.value; saveLearnSkills(skills) }
    }))
    panel.querySelectorAll('.ls-file-del').forEach(btn => btn.addEventListener('click', () => {
      const s = skills.find(x => x.name === btn.dataset.name)
      const type = s ? s.type : 'skill'
      skills = skills.filter(x => x.name !== btn.dataset.name)
      saveLearnSkills(skills); rerenderTree(type)
    }))
    panel.querySelectorAll('.ls-folder-del').forEach(btn => btn.addEventListener('click', () => {
      const { folder, type } = btn.dataset
      skills = skills.filter(s => !(s.folder === folder && s.type === type))
      saveLearnSkills(skills); rerenderTree(type)
    }))
    panel.querySelectorAll('.ls-add-file').forEach(btn => btn.addEventListener('click', () => {
      const display = prompt('skill/weakness name (e.g. long division):')?.trim()
      if (!display) return
      const { folder, type } = btn.dataset
      skills.push({ folder, name: type + '-' + Date.now(), display, body: '', on: false, type })
      saveLearnSkills(skills); rerenderTree(type)
    }))
  }

  panel.querySelectorAll('.ls-add-folder').forEach(btn => btn.addEventListener('click', () => {
    const folder = prompt('folder name (e.g. coding):')?.trim()
    if (!folder) return
    const type = btn.dataset.type
    const ph = folder + '-ph-' + Date.now()
    skills.push({ folder, name: ph, display: '(add a ' + type + ' here)', body: '', on: false, type })
    saveLearnSkills(skills); rerenderTree(type)
  }))

  panel.querySelectorAll('[data-lk]').forEach(el => el.addEventListener('input', () => {
    lSet(el.dataset.lk, el.value || el.tagName === 'INPUT' ? (el.value || '') : el.value)
  }))
  const styleSel = panel.querySelector('[data-lk="toto_learn_style"]')
  if (styleSel) styleSel.addEventListener('change', () => {
    const otherRow = panel.querySelector('[data-row="style-other"]')
    if (otherRow) otherRow.classList.toggle('ls-hide', styleSel.value !== 'other')
    lSet('toto_learn_style', styleSel.value)
  })
  panel.querySelectorAll('.ls-disorders input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
    const checked = [...panel.querySelectorAll('.ls-disorders input:checked')].map(x => x.value)
    lSet('toto_learn_disorders', JSON.stringify(checked))
  }))

  wireTree()
}

function wireLearnSettings(card) {
  const panel = card.querySelector('.learn-settings')
  const gear  = card.querySelector('.learn-gear')
  const input = card.querySelector('.learn-input')
  const bars  = card.querySelector('.learn-bars')
  // settings OR content — never both. opening settings hides the lesson; closing it brings the lesson back.
  const show = on => {
    panel.hidden = !on
    // inline display, not [hidden] — .learn-bars carries `display:flex`, which outranks the UA [hidden] rule.
    if (input) { input.hidden = on; input.style.display = on ? 'none' : '' }
    if (bars) { bars.hidden = on; bars.style.display = on ? 'none' : '' }
    if (on) { const pg = panel.querySelector('.lpg-list'); if (pg) pg.innerHTML = progressRows() }   // freshen the report card on open
  }
  gear.addEventListener('click', e => { e.stopPropagation(); show(panel.hidden) })
  panel.addEventListener('click', e => { if (e.target.closest('.ls-close')) show(false) })   // ✕ at the bottom → back to the lesson
  wireLearnPanel(panel)
}

function buildLearnGear() {
  const btn = document.createElement('button')
  btn.className = 'learn-gear'; btn.type = 'button'; btn.title = 'learning profile + skills/weaknesses'
  btn.textContent = '⚙️'
  return btn
}

window.CARD_BUILDERS.learn = buildLearn

// shared API — used by the tutor gear (workspace.js) to mirror the learn profile
window.LEARN_UI = {
  buildHTML:  buildSettingsHTML,
  loadSkills: loadLearnSkills,
  saveSkills: saveLearnSkills,
  wirePanel:  wireLearnPanel,
}

// THE TUTOR'S NOTES == the learn card (one source, Sum 2026-06-20): project its courses + skills/weak-spots
// + profile into the notes format the injection card reads. owner 'tutor' → they open in the 📝 learn card.
// (parallel of nurseNotesFromClipboard. a SNAPSHOT — re-seeds on the notes version bump; edit in learn.)
window.tutorNotesFromLearn = function () {
  const out = [], lg = k => localStorage.getItem(k) || ''
  const add = (folder, name, display, body, source) => out.push({ folder, name, display, on: false, body: body || '', owner: 'tutor', source: source || 'ai' })
  let disorders = []; try { disorders = JSON.parse(lg('toto_learn_disorders') || '[]') } catch (_) {}
  const prof = [
    lg('toto_learn_level') && ('level: ' + lg('toto_learn_level')),
    lg('toto_learn_style') && ('style: ' + lg('toto_learn_style') + (lg('toto_learn_style_other') ? ' (' + lg('toto_learn_style_other') + ')' : '')),
    disorders.length && ('learning disorders: ' + disorders.join(', ')),
    lg('toto_learn_hard') && ('what makes it hard: ' + lg('toto_learn_hard')),
    lg('toto_tutor_teach_how') && ('how to teach me: ' + lg('toto_tutor_teach_how')),
    lg('toto_tutor_persona_req') && ('be this persona: ' + lg('toto_tutor_persona_req')),
  ].filter(Boolean).join('\n')
  if (prof) add('profile', 'learn-profile', 'how I learn', prof, 'hil')
  lcLoad().forEach(c => { const n = (c.lessons || []).length || 1; add('courses', 'course-' + c.id, c.title || 'course', 'a saved course · ' + n + ' lesson' + (n > 1 ? 's' : '') + '. open in 📝 learn to walk it.') })
  loadLearnSkills().forEach(s => add(s.type === 'weakness' ? 'weak-spots' : 'skills', 'tn-' + (s.name || s.display), s.display || s.name, s.body || '', 'ai'))
  return out
}
// register the tutor's home (the 📝 learn card) with the bot-library bean.
if (window.registerBotLibrary) window.registerBotLibrary('tutor', {
  project: window.tutorNotesFromLearn,
  open: () => window.toggleCard && window.toggleCard('learn', true),
  remove: (note) => {   // ✕ in the injection → delete it at home (learn), so it stops projecting back
    if (note.folder === 'courses') lcSave(lcLoad().filter(c => 'course-' + c.id !== note.name))
    else if (note.folder === 'skills' || note.folder === 'weak-spots') saveLearnSkills(loadLearnSkills().filter(s => 'tn-' + (s.name || s.display) !== note.name))
    else if (note.name === 'learn-profile') ['toto_learn_level', 'toto_learn_style', 'toto_learn_style_other', 'toto_learn_disorders', 'toto_learn_hard', 'toto_tutor_teach_how', 'toto_tutor_persona_req'].forEach(k => { try { localStorage.removeItem(k) } catch (_) {} })
    if (window.pulse) window.pulse('library')
  },
})
