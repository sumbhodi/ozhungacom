// email-tools.js — ✉️ EMAIL / PA atomic tool-beans. compose a message field-by-field, then send.
// the jenga grain: input to · input cc · input subject · input body · attach · send — each its own bean.
// reads/writes the ONE shared store the card uses (window.emailSend/emailSent/emailThreads — see email.js).
// loads after email.js. card:'email'. one call per field — that's the grain, not waste (solar's paid for).

;(function () {
  const MT = window.makeTool; if (!MT) return

  // ── the compose draft — built field-by-field in localStorage, committed by email_send ──
  const DRAFT_KEY = 'toto_email_draft'
  const draftGet = () => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') } catch (_) { return {} } }
  const draftSet = d => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)) } catch (_) {} }

  // short sender name — mirrors email.js shortSender (hoisted; used by the list/search strikes below)
  function shortFrom(from) { const m = from && from.match(/^(.+?)\s*</); return m ? m[1].replace(/"/g, '') : (from || '') }

  // ── COMPOSE — one field, one bean (overwrites that field; build then email_send) ──
  const field = (id, key, label, example) => MT({
    id, card: 'email',
    blurb: `set the draft email's ${label}. build the message a field at a time, then email_send.`,
    clue: `set the draft email ${label} (overwrites that one field; build, then email_send).\ntemplate: { "tool": "${id}", "value": ${example} }\nedge: pass "value".`,
    strike: (call) => { const v = call.value; if (v == null) return `${id}: pass "value".`
      const d = draftGet(); d[key] = String(v); draftSet(d); return `${id}: ${label} = "${v}". (draft saved — email_send to commit.)` },
  })
  field('email_in_to',      'to',      'recipient (To)', '"maya@stpatrickswellness.com"')
  field('email_in_cc',      'cc',      'CC',             '"team@ozhunga.com"')
  field('email_in_subject', 'subject', 'subject line',   '"Re: session prep — the template"')
  field('email_in_body',    'body',    'body text',      '"Maya — the blank template is attached..."')

  MT({ id: 'email_attach_add', card: 'email',
    blurb: 'attach one file name to the draft email (call again for more).',
    clue: `add ONE attachment name to the draft.\ntemplate: { "tool": "email_attach_add", "name": "session-prep-template.md" }`,
    strike: (call) => { if (!call.name) return `email_attach_add: pass a "name".`
      const d = draftGet(); d.attachments = d.attachments || []; d.attachments.push(String(call.name)); draftSet(d)
      return `email_attach_add: 📎 "${call.name}" (${d.attachments.length} attached).` } })

  MT({ id: 'email_draft_show', card: 'email',
    blurb: 'show the draft email as it stands, before sending.',
    clue: `show the current draft.\ntemplate: { "tool": "email_draft_show" }`,
    strike: () => { const d = draftGet(); if (!Object.keys(d).length) return `email_draft_show: draft is empty.`
      return `draft:\n· to: ${d.to || '—'}\n· cc: ${d.cc || '—'}\n· subject: ${d.subject || '—'}\n· attachments: ${(d.attachments || []).join(', ') || '—'}\n· body:\n${d.body || '—'}` } })

  MT({ id: 'email_draft_clear', card: 'email',
    blurb: 'discard the draft email without sending.',
    clue: `clear the draft (no send).\ntemplate: { "tool": "email_draft_clear" }`,
    strike: () => { draftSet({}); return `email_draft_clear: draft discarded.` } })

  MT({ id: 'email_send', card: 'email',
    blurb: 'send the draft — commits it to SENT (local/demo in this build; wires to your real outbox when connected). reopen the card to see it.',
    clue: `commit + send the draft (clears it after).\ntemplate: { "tool": "email_send" }\nedge: empty subject AND body → refused.`,
    strike: () => { const d = draftGet()
      if (!(d.subject || '').trim() && !(d.body || '').trim()) return `email_send: nothing to send — set a subject or body first.`
      if (!window.emailSend) return `email_send: the email card isn't loaded.`
      const msg = window.emailSend({ to: d.to, cc: d.cc, subject: d.subject, body: d.body, attachments: d.attachments || [] })
      draftSet({}); return `email_send: ✉️ sent "${msg.subject}"${d.to ? ' to ' + d.to : ''}. (in SENT — reopen the card to see it.)` } })

  // ── INBOX — read + triage (reads the same store the card renders) ──
  const allMsgs = () => [ ...(window.emailThreads ? window.emailThreads() : []), ...(window.emailSent ? window.emailSent() : []) ]

  MT({ id: 'email_list', card: 'email',
    blurb: 'list threads (#id · sender · subject). optional "tab": all · focused · purchases · junk · sent.',
    clue: `list threads.\ntemplate: { "tool": "email_list", "tab": "all" }\nedge: no tab → inbox (non-spam).`,
    strike: (call) => {
      const inbox = window.emailThreads ? window.emailThreads() : []
      const tab = (call.tab || 'all').toLowerCase()
      let list = inbox.filter(t => !t.labels.includes('SPAM'))
      if (tab === 'sent') list = window.emailSent ? window.emailSent() : []
      else if (tab === 'junk') list = inbox.filter(t => t.labels.includes('SPAM') || t.labels.includes('CATEGORY_PROMOTIONS'))
      else if (tab === 'purchases') list = inbox.filter(t => t.labels.includes('CATEGORY_PURCHASES'))
      else if (tab === 'focused') list = inbox.filter(t => !t.labels.includes('SPAM') && !t.labels.includes('CATEGORY_PROMOTIONS') && !t.labels.includes('CATEGORY_PURCHASES'))
      if (!list.length) return `email_list (${tab}): no messages.`
      return `email_list (${tab}):\n` + list.map(t => `· #${t.id} ${t.unread ? '● ' : ''}${shortFrom(t.from)} — ${t.subject}`).join('\n') } })

  MT({ id: 'email_read', card: 'email',
    blurb: 'read one email in full by its #id (from email_list). marks it read.',
    clue: `read one message by id.\ntemplate: { "tool": "email_read", "id": 5 }`,
    strike: (call) => { const id = Number(call.id); const m = allMsgs().find(t => t.id === id)
      if (!m) return `email_read: no message #${call.id}.`
      if (window.emailMark) window.emailMark(id)
      return `#${m.id} — ${m.subject}\nfrom: ${m.from}\ndate: ${m.date}\n` +
        (m.attachments ? `attachments: ${m.attachments.join(', ')}\n` : '') + `\n${m.body}` } })

  MT({ id: 'email_search', card: 'email',
    blurb: 'search inbox + sent by a query (sender, subject, or snippet).',
    clue: `search mail.\ntemplate: { "tool": "email_search", "query": "maya" }`,
    strike: (call) => { const q = String(call.query || '').toLowerCase(); if (!q) return `email_search: pass a "query".`
      const hits = allMsgs().filter(t => (t.from + t.subject + (t.snippet || '')).toLowerCase().includes(q))
      if (!hits.length) return `email_search "${q}": no matches.`
      return `email_search "${q}":\n` + hits.map(t => `· #${t.id} ${shortFrom(t.from)} — ${t.subject}`).join('\n') } })

  MT({ id: 'email_mark_read', card: 'email',
    blurb: 'mark a thread read by #id (persists; reflects on next card open).',
    clue: `mark one thread read.\ntemplate: { "tool": "email_mark_read", "id": 2 }`,
    strike: (call) => { if (!window.emailMark) return `email_mark_read: the email card isn't loaded.`
      const id = Number(call.id); window.emailMark(id); return `email_mark_read: #${id} marked read.` } })

  MT({ id: 'email_trash', card: 'email',
    blurb: 'trash a thread by #id — hides it from the inbox (persists; recoverable by clearing toto_email_overlay, the seed is untouched). reopen to see it gone.',
    clue: `trash one thread by id.\ntemplate: { "tool": "email_trash", "id": 7 }\nedge: hides, never hard-deletes (Recover).`,
    strike: (call) => { if (!window.emailTrash) return `email_trash: the email card isn't loaded.`
      const id = Number(call.id); window.emailTrash(id); return `email_trash: #${id} moved to trash.` } })

})()
