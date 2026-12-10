// ════════════════════════════════════════════════════════════════════
//  functions/verify.js — Cloudflare Pages Function · POST /verify
// ────────────────────────────────────────────────────────────────────
//  the bouncer's ID check, email edition. takes an email and asks Lemon
//  Squeezy "does this email have an active subscription?" — server-side,
//  so it can't be faked from the browser. no key to mint, forget, or lose.
//
//  needs LEMON_API_KEY (a Lemon Squeezy API key, held as a SECRET):
//    local  → .dev.vars  (LEMON_API_KEY=…, never committed)
//    deploy → Cloudflare Pages → Settings → Env vars → LEMON_API_KEY
//
//  NOTE (soft gate): email-checked, not email-PROVEN. anyone who knows a
//  member's email could unlock. fine for early-access; for a hard lock,
//  send a magic link to the address (verifies ownership) — a later add.
// ════════════════════════════════════════════════════════════════════

const LS_SUBS = 'https://api.lemonsqueezy.com/v1/subscriptions'
const ACTIVE  = ['active', 'on_trial']

// POST /verify  { email }  →  { member, tier, status }
export async function onRequestPost(context) {
  const apiKey = context.env.LEMON_API_KEY
  if (!apiKey) return json({ member: false, error: 'server missing LEMON_API_KEY' }, 500)

  let email
  try {
    const body = await context.request.json()
    email = ((body && body.email) || '').trim().toLowerCase()
  } catch (e) {
    return json({ member: false, error: 'bad body' }, 400)
  }
  if (!email || email.indexOf('@') === -1) return json({ member: false, error: 'no email' }, 400)

  let data
  try {
    const res = await fetch(LS_SUBS + '?filter[user_email]=' + encodeURIComponent(email), {
      headers: { 'Authorization': 'Bearer ' + apiKey, 'Accept': 'application/vnd.api+json' }
    })
    data = await res.json()
  } catch (e) {
    return json({ member: false, error: 'lemon unreachable' }, 502)
  }

  const subs   = (data && data.data) || []
  const active = subs.find(function (s) { return s.attributes && ACTIVE.indexOf(s.attributes.status) !== -1 })

  return json({
    member: !!active,
    tier:   active ? (active.attributes.product_name || active.attributes.variant_name) : null,
    status: active ? active.attributes.status : (subs.length ? subs[0].attributes.status : 'none')
  })
}

// GET /verify → health check
export async function onRequestGet(context) {
  return json({ ok: true, keyLoaded: !!context.env.LEMON_API_KEY, hint: 'POST { email } to check for an active subscription' })
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  })
}
