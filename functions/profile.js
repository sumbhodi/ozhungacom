// ════════════════════════════════════════════════════════════════════
//  functions/profile.js — the editable, cross-device handle
//  ────────────────────────────────────────────────────────────────────
//  Lemon owns the money + the TIER (→ your color). THIS owns the NAME.
//    GET  /profile?email=you@x.com   → { username }
//    POST /profile { email, username } → save it (keyed by email)
//  Backed by KV (binding OZ_PROFILES). Only { username } is stored — no tier,
//  no color (color always comes from Lemon /verify, the source of truth).
//
//  SOFT model (same as /verify): email-checked, not email-PROVEN — anyone who
//  knows an email could set that name. Fine for a joke store; for a hard lock,
//  add a magic link later. If KV isn't bound, the site falls back to localStorage.
// ════════════════════════════════════════════════════════════════════

const key = (email) => 'profile:' + email
const norm = (e) => String(e || '').trim().toLowerCase()

// GET /profile?email= → { username }
export async function onRequestGet(context) {
  const kv = context.env.OZ_PROFILES
  if (!kv) return json({ username: null, error: 'no profile store bound' }, 200)
  const email = norm(new URL(context.request.url).searchParams.get('email'))
  if (!email || email.indexOf('@') === -1) return json({ username: null })
  const raw = await kv.get(key(email))
  const p = raw ? safe(raw) : null
  return json({ username: (p && p.username) || null })
}

// POST /profile { email, username } → save (with a first-come "taken" check)
//   handle uniqueness via a reverse index  handle:<lowercased> → email
export async function onRequestPost(context) {
  const kv = context.env.OZ_PROFILES
  if (!kv) return json({ ok: false, error: 'no profile store bound' }, 200)
  let body
  try { body = await context.request.json() } catch (e) { return json({ ok: false, error: 'bad body' }, 400) }
  const email = norm(body && body.email)
  if (!email || email.indexOf('@') === -1) return json({ ok: false, error: 'no email' }, 400)
  const username = String((body && body.username) || '').trim().slice(0, 40)
  const hkey = username ? ('handle:' + username.toLowerCase()) : null

  // TAKEN CHECK — is this handle already reserved by a DIFFERENT email?
  if (hkey) {
    const owner = await kv.get(hkey)
    if (owner && owner !== email) return json({ ok: false, taken: true, error: 'handle taken' })
  }

  // if you're changing your handle, free the one you had
  const prev = safe(await kv.get(key(email)))
  if (prev && prev.username) {
    const prevKey = 'handle:' + String(prev.username).toLowerCase()
    if (prevKey !== hkey) await kv.delete(prevKey)
  }

  // reserve + save
  if (hkey) await kv.put(hkey, email)
  await kv.put(key(email), JSON.stringify({ username, at: Date.now() }))
  return json({ ok: true, username })
}

// GET /profile (no email) also serves as a health check via the ?email path;
// a bare GET returns store status.
function safe(s) { try { return JSON.parse(s) } catch (e) { return null } }
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  })
}
