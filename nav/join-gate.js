// ════════════════════════════════════════════════════════════════════
//  join-gate.js — the Wei sign-in ("weigh in"): bouncer + (joke) account
//                 (shared, drop-in; loaded on every nav page)
// ────────────────────────────────────────────────────────────────────
//  FOR HUMANS:
//    browse free; buying/downloading opens the Wei — you "weigh in."
//    pick a handle,
//    drop your email, and — for the bit — your grandmother's maiden name.
//    EVERYTHING STAYS ON YOUR DEVICE. the only thing that leaves is your
//    email, checked against Lemon Squeezy to color your name by tier.
//    your handle shows top-right in your color. new device / cleared
//    cache = you re-enter it (it was never stored anywhere but here).
//
//  FOR AI:
//    1. gate an action: OzGate.open({label,href}) · OzGate.guard(fn,label)
//       · <a data-oz-gate="download" data-oz-href="…">
//    2. the badge ADOPTS a page's own account slot if it marks one
//       ([data-oz-badge]); else it floats a pill top-right.
//    3. PRIVACY CONTRACT: `email` → /verify (tier/color). `email`+`username` →
//       /profile (KV) so the handle is editable + follows you across devices.
//       the JOKE fields (oz_profile: gma/cod/fbv/income) stay in localStorage
//       and are NEVER transmitted. do not add them to any fetch.
//    4. /verify (Cloudflare fn → Lemon "active sub?") returns the tier →
//       the color. no active sub = Blue (nobody's turned away).
//    5. absolute /join/ + /verify so cell folder depth never matters.
// ════════════════════════════════════════════════════════════════════

(function () {
  if (window.OzGate) return                       // idempotent — safe to load twice

  var JOIN = '/join/'
  var ACCOUNT = '/B1/page/account.html'   // the weigh's real home — the full account page
  var FLAG = 'oz_member'
  var TIER_COLORS = { periwinkle:'#f0d6ec', lavender:'#cba6e8', purple:'#7a5cc0', blue:'#6c8ce0' }   // matches the store ramp (light→dark)
  var TIER_DESC   = { periwinkle:'front of the line', lavender:'thirty days back', purple:'later still', blue:'the free shelf' }

  function isMember()    { return localStorage.getItem(FLAG) === '1' }
  function memberEmail() { return localStorage.getItem('oz_email') || '' }
  function memberTier()  { return localStorage.getItem('oz_tier')  || '' }
  function memberName()  { return localStorage.getItem('oz_username') || memberEmail() || 'member' }
  // ── the buy-gate ladder + the drop clock ──────────────────────────
  //  a batch DROPS at data-oz-drop (a date). it opens to periwinkle first,
  //  then DETERIORATES one tier every DROP_WINDOW days on its own — no edits:
  //    day 0–29  periwinkle · 30–59 lavender · 60–89 purple · 90+ blue (free shelf, open to all).
  var LADDER      = ['periwinkle', 'lavender', 'purple', 'blue']   // front → free
  var DROP_WINDOW = 30                                             // days per step down
  var DAY         = 86400000

  // /verify returns the Lemon product_name (not a clean keyword), so match by keyword;
  // any OTHER active (paid) product name ranks front-of-line so a payer is never locked out.
  function rankOf(t) {
    t = String(t || '').toLowerCase()
    if (!t)                          return 0   // never weighed in
    if (t.indexOf('periwinkle') > -1) return 4
    if (t.indexOf('lavender')   > -1) return 3
    if (t.indexOf('purple')     > -1) return 2
    if (t.indexOf('blue')       > -1) return 1  // the free shelf
    return 4                                    // some other active sub → front of the line
  }
  function ladderIndex(t) {                      // periwinkle 0 … blue 3 (unknown paid → 0)
    t = String(t || '').toLowerCase()
    for (var i = 0; i < LADDER.length; i++) if (t.indexOf(LADDER[i]) > -1) return i
    return 0
  }
  function daysSince(drop) { var t = Date.parse(drop); return isNaN(t) ? null : Math.floor((Date.now() - t) / DAY) }

  // what tier does this button require NOW? drop-clock (auto-deteriorating) if it has one, else static.
  // data-oz-floor caps the decay: "purple" → it stops there and NEVER reaches blue (the free shelf).
  //   → that's "for enlightened audiences only": paid-forever, all-audiences items still go free at 90d.
  function requiredTier(el) {
    var floor = el.getAttribute('data-oz-floor')
    var cap   = floor ? ladderIndex(floor) : LADDER.length - 1
    var d = daysSince(el.getAttribute('data-oz-drop'))
    if (d !== null) return LADDER[Math.min(Math.max(Math.floor(d / DROP_WINDOW), 0), cap)]
    return el.getAttribute('data-oz-tier') || null
  }
  // days until the CALLER's own tier unlocks this drop. -1 = it never reaches them (a never-free item
  // whose floor sits above their tier). 0 = already open. drives the upsell "wait N days, or move up" line.
  function daysUntilMine(drop, floor) {
    var d = daysSince(drop); if (d === null) return 0
    var mine = ladderIndex(memberTier())
    if (floor && mine > ladderIndex(floor)) return -1
    return Math.max(0, mine * DROP_WINDOW - d)
  }
  function actionVerb(label) { return label === 'read' ? 'reads it' : label === 'buy' ? 'gets the buy link' : 'gets it' }
  // has an ACTIVE sub at or above `need` (default periwinkle). free-Blue + not-weighed-in fail.
  function hasTier(need) { return isMember() && rankOf(memberTier()) >= rankOf(need || 'periwinkle') }
  // the gate decision: blue = the free shelf (open to ALL, even not-weighed-in); else needs the tier.
  function qualifies(need) {
    if (!need)               return isMember()      // legacy: any weigh-in passes
    if (rankOf(need) <= 1)   return true            // deteriorated to blue → open to everyone
    return hasTier(need)
  }
  function setMember(email, tier) {
    localStorage.setItem(FLAG, '1')
    if (email) localStorage.setItem('oz_email', email)
    if (tier)  localStorage.setItem('oz_tier', tier)
  }
  function signOut() {
    ['oz_member','oz_email','oz_tier','oz_username','oz_profile'].forEach(function (k) { localStorage.removeItem(k) })
  }

  // keyword-match the tier (Lemon returns a product_name, not a clean key) — consistent with rankOf
  function tierColor(t) {
    t = String(t || '').toLowerCase()
    if (t.indexOf('lavender') > -1) return TIER_COLORS.lavender
    if (t.indexOf('purple')   > -1) return TIER_COLORS.purple
    if (t.indexOf('blue')     > -1) return TIER_COLORS.blue
    return TIER_COLORS.periwinkle   // periwinkle or any other active tier → the front-of-line color
  }
  // readable ink for a tier SWATCH on a light surface (the weigh modal): dark on light tiers, white on dark ones
  function tierInk(t) {
    t = String(t || '').toLowerCase()
    return (t.indexOf('purple') > -1 || t.indexOf('blue') > -1) ? '#fff' : '#1a1030'
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c] }) }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : '' }

  // ── styles ──
  var CSS = ''
    + '.ozg-badge{position:fixed;top:10px;right:12px;z-index:10000;display:flex;align-items:center;gap:.42rem;'
    +   'padding:.34rem .72rem;border-radius:20px;background:rgba(10,10,20,.7);border:1px solid rgba(255,255,255,.22);'
    +   'color:#e9e3f2;font-family:Georgia,serif;font-size:.76rem;cursor:pointer;max-width:56vw;'
    +   'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}'
    + '.ozg-badge:hover{border-color:rgba(255,255,255,.4)}'
    + '.ozg-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0}'
    + '.ozg-who{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ozg-back{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;'
    +   'background:rgba(12,16,26,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:1.2rem}'
    + '.ozg-back.on{display:flex}'
    + '.ozg-card{max-width:410px;width:100%;max-height:92vh;overflow-y:auto;background:#faf8f3;color:#211f1c;'
    +   'border-radius:18px;box-shadow:0 30px 80px rgba(8,12,20,.6);padding:1.5rem 1.5rem 1.3rem;text-align:center;'
    +   'font-family:Georgia,"Newsreader",serif;animation:ozg-pop .18s ease-out}'
    + '@keyframes ozg-pop{from{transform:scale(.94);opacity:0}to{transform:scale(1);opacity:1}}'
    + '.ozg-eyebrow{font-size:.68rem;letter-spacing:.22em;text-transform:uppercase;color:#6c5ce0}'
    + '.ozg-title{font-family:Georgia,"Fraunces",serif;font-weight:700;font-size:1.6rem;margin:.15rem 0 .1rem}'
    + '.ozg-tierline{font-size:.82rem;letter-spacing:.03em;min-height:1.1em}'
    + '.ozg-upsell{display:none;margin:.7rem 0 .1rem;padding:.7rem .85rem;border-radius:13px;'
    +   'background:linear-gradient(180deg,#f4f0ff,#efe9ff);border:1px solid #e2d8ff;text-align:left}'
    + '.ozg-up-ey{font-size:.6rem;letter-spacing:.2em;text-transform:uppercase;color:#6c5ce0}'
    + '.ozg-up-name{font-family:Georgia,"Fraunces",serif;font-weight:700;font-size:1.12rem;color:#211f1c;margin:.08rem 0 .12rem}'
    + '.ozg-up-sub{font-size:.78rem;color:#5a5348;line-height:1.45}'
    + '.ozg-up-rated{margin-top:.42rem;font-size:.68rem;font-weight:700;letter-spacing:.05em;color:#7a5cc0}'
    + '.ozg-up-peek{color:#6c5ce0;text-decoration:underline;cursor:pointer}'
    // reusable page badge — drop <span class="oz-rated-e"></span> on any enlightened-only product/post
    + '.oz-rated-e{display:inline-flex;align-items:center;gap:.3rem;font-size:.64rem;font-weight:700;'
    +   'letter-spacing:.07em;text-transform:uppercase;color:#7a5cc0;border:1px solid #cdbfee;'
    +   'background:#efe9f8;border-radius:20px;padding:.2rem .6rem;font-family:Georgia,serif;white-space:nowrap}'
    + '.ozg-up-cta{display:inline-block;margin-top:.55rem;padding:.4rem .8rem;border-radius:20px;'
    +   'background:#6c5ce0;color:#fff;font-size:.8rem;font-weight:600;text-decoration:none}'
    + '.ozg-fields{margin-top:.7rem;text-align:left}'
    + '.ozg-fields label{display:block;font-size:.7rem;letter-spacing:.03em;color:#8f887c;margin:.55rem 0 .15rem}'
    + '.ozg-fields input{width:100%;padding:.5rem .65rem;border:1px solid #ddd6c8;border-radius:9px;'
    +   'font-family:inherit;font-size:.9rem;background:#fff;color:#211f1c}'
    + '.ozg-fields input:focus{outline:none;border-color:#6c5ce0;box-shadow:0 0 0 2px rgba(108,92,224,.18)}'
    + '.ozg-more{margin-top:.7rem;border-top:1px solid #e6dfd2;padding-top:.3rem}'
    + '.ozg-more summary{cursor:pointer;font-size:.74rem;color:#6c5ce0;letter-spacing:.02em;list-style:none;padding:.2rem 0}'
    + '.ozg-more summary::-webkit-details-marker{display:none}'
    + '.ozg-primary{display:block;width:100%;margin-top:1rem;padding:.72rem 1rem;border:none;border-radius:24px;'
    +   'background:#6c5ce0;color:#fff;font-family:inherit;font-size:1rem;cursor:pointer;box-shadow:0 3px 0 #4d3fb0;box-sizing:border-box}'
    + '.ozg-primary:active{transform:translateY(2px);box-shadow:0 1px 0 #4d3fb0}'
    + '.ozg-msg{margin-top:.5rem;font-size:.82rem;min-height:1.1em}'
    + '.ozg-msg.ok{color:#2e7d4f}.ozg-msg.err{color:#c0392b}'
    + '.ozg-row{display:flex;justify-content:space-between;align-items:center;margin-top:.85rem}'
    + '.ozg-row a{color:#6c5ce0;font-size:.84rem;text-decoration:none}'
    + '.ozg-link{background:none;border:none;color:#9a9080;font-family:inherit;font-size:.82rem;cursor:pointer;text-decoration:underline}'
    + '.ozg-note{margin-top:.85rem;font-size:.68rem;color:#9a9080;line-height:1.5;text-align:left}'

  var HTML = ''
    + '<div class="ozg-back" id="ozg-back" role="dialog" aria-modal="true">'
    +   '<div class="ozg-card">'
    +     '<div class="ozg-eyebrow">the Wei · your account</div>'
    +     '<div class="ozg-title">weigh in</div>'
    +     '<div class="ozg-tierline" id="ozg-tierline"></div>'
    +     '<div class="ozg-upsell" id="ozg-upsell"></div>'
    +     '<div class="ozg-fields">'
    +       '<label>handle <span style="color:#9a9080">— shows top-right, in your color</span>'
    +         '<input id="ozf-username" placeholder="pick a name" autocomplete="off"></label>'
    +       '<label>email <span style="color:#9a9080">— the ONLY thing we check</span>'
    +         '<input id="ozf-email" type="email" placeholder="the one you joined with" autocomplete="email"></label>'
    +       '<details class="ozg-more">'
    +         '<summary>+ the rest (optional, purely for the bit) ▾</summary>'
    +         '<label>paternal grandmother’s maiden name<input id="ozf-gma" autocomplete="off"></label>'
    +         '<label>most common cause of death in your family tree<input id="ozf-cod" autocomplete="off"></label>'
    +         '<label>estimated market value of your firstborn<input id="ozf-fbv" autocomplete="off"></label>'
    +         '<label>annual income<input id="ozf-income" autocomplete="off"></label>'
    +       '</details>'
    +     '</div>'
    +     '<div class="ozg-msg" id="ozg-msg"></div>'
    +     '<button type="button" class="ozg-primary" id="ozg-save">save &amp; weigh in</button>'
    +     '<div class="ozg-row">'
    +       '<a id="ozg-go" href="' + JOIN + '">not in line? get in line →</a>'
    +       '<button type="button" class="ozg-link" id="ozg-signout">sign out</button>'
    +     '</div>'
    +     '<div class="ozg-note">🔒 your <b>email + handle</b> sync to your Oz profile so your name and color follow you across devices. the joke fields stay on <b>this device</b> — we genuinely don’t want your gramma’s maiden name. it’s a bit.</div>'
    +   '</div>'
    + '</div>'

  var back, badge, tierline, msgEl, current, badgeAdopted = false

  function build() {
    if (back) return
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s)
    var w = document.createElement('div'); w.innerHTML = HTML; document.body.appendChild(w.firstChild)
    back     = document.getElementById('ozg-back')
    tierline = document.getElementById('ozg-tierline')
    msgEl    = document.getElementById('ozg-msg')

    // adopt a page's own account slot if it marks one; else float a pill
    var mount = document.querySelector('[data-oz-badge]')
    if (mount) { badge = mount; badgeAdopted = true; badge.style.cursor = 'pointer' }
    else { badge = document.createElement('div'); badge.className = 'ozg-badge'; badge.id = 'ozg-badge'; document.body.appendChild(badge) }
    badge.addEventListener('click', function () {
      if (isMember()) { window.location.href = ACCOUNT }   // signed in → your full account page
      else open({ signin: true })                          // signed out → weigh in
    })

    back.addEventListener('click', function (e) { if (e.target === back) close() })
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close() })
    document.getElementById('ozg-save').addEventListener('click', save)
    document.getElementById('ozf-email').addEventListener('keydown', function (e) { if (e.key === 'Enter') save() })
    document.getElementById('ozg-signout').addEventListener('click', function () { signOut(); renderBadge(); prefill(); msg('signed out', ''); tierLine() })

    renderBadge()

    // fill any empty "Rated E" badge placeholders (enlightened-only products/posts)
    Array.prototype.forEach.call(document.querySelectorAll('.oz-rated-e'), function (el) {
      if (!el.textContent.trim()) el.textContent = '✦ For Enlightened Audiences Only'
    })
  }

  function renderBadge() {
    if (!badge) return
    var member = isMember(), col = tierColor(memberTier())
    if (badgeAdopted) {
      if (member) badge.innerHTML = '<b style="color:' + col + ';font-weight:600">' + esc(memberName()) + '</b>'
        + '<span style="color:' + col + '">the ' + esc(memberTier() || 'member') + ' Wei ▾</span>'
      else badge.innerHTML = '<b style="font-weight:600">weigh in</b><span>the Wei ▾</span>'
    } else {
      if (member) badge.innerHTML = '<span class="ozg-dot" style="background:' + col + '"></span>'
        + '<span class="ozg-who" style="color:' + col + '">' + esc(memberName()) + '</span>'
      else badge.innerHTML = '<span class="ozg-dot" style="background:#9a90a8"></span><span class="ozg-who">weigh in</span>'
    }
    badge.title = member ? ('the ' + (memberTier() || 'member') + ' Wei') : 'weigh into the Wei'
  }

  function msg(text, cls) { if (msgEl) { msgEl.textContent = text; msgEl.className = 'ozg-msg' + (cls ? ' ' + cls : '') } }

  function tierLine() {
    if (!tierline) return
    if (isMember()) {
      var t = memberTier(), col = tierColor(t)
      var d = TIER_DESC[String(t).toLowerCase()]
      tierline.innerHTML = '<span style="display:inline-block;background:' + col + ';color:' + tierInk(t)
        + ';padding:.1rem .55rem;border-radius:1rem;font-weight:700">the ' + esc(t || 'member') + ' Wei</span>'
        + (d ? ' <span style="color:#8f887c">· ' + d + '</span>' : '')
    } else tierline.textContent = ''
  }

  // the upsell ad — shown when a buy-gate is hit. names the drop, dangles the
  // tier that gets it now, and pitches moving up. (qualifying buyers never see
  // this — their click passes straight through to the buy link.)
  function renderUpsell(o) {
    var up = document.getElementById('ozg-upsell'); if (!up) return
    if (!o || !o.need) { up.style.display = 'none'; up.innerHTML = ''; return }
    var req = o.need, name = o.name || 'this drop', verb = actionVerb(o.label)
    var enlightened = o.floor && rankOf(o.floor) > 1                 // never-free (paid-forever) item
    var sub = 'the ' + req + ' Wei ' + verb + ' now — front of the line.'
    if (isMember()) {
      var n = daysUntilMine(o.drop, o.floor)
      if (n < 0)      sub += ' it never drops to the ' + (memberTier() || 'your') + ' Wei — move up to reach it.'
      else if (n > 0) sub += ' the ' + (memberTier() || 'your') + ' Wei opens it in ' + n + ' day' + (n === 1 ? '' : 's') + '.'
    } else {
      sub += ' already in line? weigh in below.'
    }
    var tag = enlightened ? '<div class="ozg-up-rated">✦ Rated E · for enlightened audiences only — never the free shelf</div>' : ''
    up.innerHTML = '<div class="ozg-up-ey">early access · the ' + esc(req) + ' Wei</div>'
      + '<div class="ozg-up-name">' + esc(name) + '</div>'
      + '<div class="ozg-up-sub">' + esc(sub) + '</div>'
      + tag
      + '<a class="ozg-up-cta" href="' + JOIN + '">move up to the ' + esc(req) + ' Wei →</a>'
    up.style.display = 'block'
  }

  // pull saved values back into the form (it all lives locally)
  function prefill() {
    setVal('ozf-username', localStorage.getItem('oz_username') || '')
    setVal('ozf-email', memberEmail())
    var p = {}; try { p = JSON.parse(localStorage.getItem('oz_profile') || '{}') } catch (e) {}
    setVal('ozf-gma', p.gma || ''); setVal('ozf-cod', p.cod || ''); setVal('ozf-fbv', p.fbv || ''); setVal('ozf-income', p.income || '')
  }
  function setVal(id, v) { var el = document.getElementById(id); if (el) el.value = v }

  function open(opts) {
    build()
    current = opts || {}
    prefill(); tierLine(); renderUpsell(current); msg('', '')
    back.classList.add('on')
  }
  function close() { if (back) back.classList.remove('on') }

  function proceed() {
    var o = current || {}
    if (o.need && !qualifies(o.need)) return   // not front-of-line for this drop — hold the door
    close()
    if (typeof o.action === 'function') o.action()
    else if (o.href) window.open(o.href, '_blank')
  }

  // ── the editable handle (first-come reservation) ───────────────────
  //  claimHandle POSTs it — server rejects (taken) if another email owns it.
  //  pullHandle GETs the one you saved elsewhere. best-effort — on any failure
  //  / no KV, we fall back to the LOCAL handle; the site never depends on it.
  function claimHandle(email, username, cb) {
    fetch('/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, username: username }) })
      .then(function (r) { return r.json() })
      .then(function (d) { cb(d || {}) })
      .catch(function () { cb({ ok: true }) })            // store unreachable → don't block the weigh-in
  }
  function pullHandle(email) {
    fetch('/profile?email=' + encodeURIComponent(email)).then(function (r) { return r.json() }).then(function (d) {
      if (d && d.username) { localStorage.setItem('oz_username', d.username); renderBadge(); tierLine() }
    }).catch(function () {})
  }

  // ── save: your handle claims a spot; email → Lemon for tier/color ──
  function save() {
    var username = val('ozf-username')
    var email    = val('ozf-email').toLowerCase()

    // the joke fields stay on THIS device (never sent)
    localStorage.setItem('oz_profile', JSON.stringify({
      gma: val('ozf-gma'), cod: val('ozf-cod'), fbv: val('ozf-fbv'), income: val('ozf-income')
    }))

    var btn = document.getElementById('ozg-save')
    btn.disabled = true; msg('saving…', '')

    var done = function (tier, wasPaid) {
      setMember(email, tier); renderBadge(); tierLine(); renderUpsell(current)
      if (email && email.indexOf('@') > -1 && !username) pullHandle(email)   // new device, no handle → pull your saved one
      btn.disabled = false
      var o = current || {}
      // a buy-gate you didn't clear: you're in the Wei, just not front-of-line for this drop
      if (o.need && !qualifies(o.need)) {
        var n = daysUntilMine(o.drop, o.floor)
        var when = n < 0 ? ' never — it stays above the ' + tier + ' Wei' : n > 0 ? ' in ' + n + ' day' + (n === 1 ? '' : 's') : ' soon'
        msg('you’re the ' + tier + ' Wei — this opens to you' + when + '. move up to skip the line ↑', '')
        return
      }
      msg(wasPaid ? ('welcome in — the ' + tier + ' Wei ✓') : 'saved — you’re the Blue Wei · the free shelf ✓', 'ok')
      setTimeout(function () { if (o.action || o.href) proceed(); else close() }, 900)
    }

    // email → Lemon for tier/color (the one network call for membership)
    var verify = function () {
      if (!email || email.indexOf('@') === -1) { done('Blue', false); return }   // no email → Blue, still in
      fetch('/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email }) })
        .then(function (r) { return r.json() })
        .then(function (d) { done(d && d.member ? d.tier : 'Blue', !!(d && d.member)) })
        .catch(function () { btn.disabled = false; msg('couldn’t reach the door — saved locally, try the email again', 'err'); setMember(email, 'Blue'); renderBadge(); tierLine() })
    }

    // claim the handle FIRST (if you typed one). taken by someone else → stop, pick another.
    if (email && email.indexOf('@') > -1 && username) {
      claimHandle(email, username, function (res) {
        if (res && res.taken) { btn.disabled = false; msg('“' + username + '” is already taken — pick another handle ✋', 'err'); return }
        localStorage.setItem('oz_username', username)     // it’s yours → keep it
        verify()
      })
    } else {
      localStorage.setItem('oz_username', username)        // no handle (or no email) → keep whatever’s typed
      verify()
    }
  }

  // ── public API ──
  window.OzGate = {
    isMember: isMember,
    hasTier: hasTier,
    qualifies: qualifies,
    tier: memberTier,
    open: open,
    signIn: function () { open({ signin: true }) },
    signOut: function () { signOut(); renderBadge(); close() },
    refresh: function () { renderBadge() },
    guard: function (action, label) { if (isMember()) { action(); return } open({ action: action, label: label }) }
  }

  // ── auto-wire tagged links/buttons (capture phase) ──
  //  data-oz-drop="YYYY-MM-DD" → drop clock (auto-deteriorates the required tier);
  //  or data-oz-tier="periwinkle" for a fixed gate; absent → any weigh-in passes.
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-oz-gate]')
    if (!el) return
    var need = requiredTier(el)
    if (need ? qualifies(need) : isMember()) return   // already qualifies → let the click through
    e.preventDefault(); e.stopPropagation()
    open({
      label: el.getAttribute('data-oz-gate'),
      href:  el.getAttribute('data-oz-href') || el.getAttribute('href'),
      need:  need,
      name:  el.getAttribute('data-oz-name') || '',
      drop:  el.getAttribute('data-oz-drop') || '',
      floor: el.getAttribute('data-oz-floor') || ''
    })
  }, true)

  if (document.body) build()
  else document.addEventListener('DOMContentLoaded', build)

})()
