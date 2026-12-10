// calendar-tools.js — 📅 CALENDAR atomic tool-beans. events live in localStorage.toto_cal_evts (array).
// the calendar card reads on open (no live watcher like the food card) → these PERSIST the change; reopen
// the 📅 calendar to see it. draft model: build an event field-by-field, cal_save commits it. after tools.js.

;(function () {
  const MT = window.makeTool; if (!MT) return
  const EVTS = 'toto_cal_evts'
  const seeds = () => (window.CAL_DATA && window.CAL_DATA.SEED_EVTS) || []
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (_) { return d } }
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (_) {} }
  const evts = () => lsGet(EVTS, seeds())   // saved events, else the demo seeds — so the first save APPENDS, never wipes
  const draftGet = () => lsGet('toto_cal_draft', {})
  const draftSet = d => lsSet('toto_cal_draft', d)
  const draftClear = () => { try { localStorage.removeItem('toto_cal_draft') } catch (_) {} }
  const uid = () => 'e' + Date.now().toString(36) + Math.floor(Math.random() * 999).toString(36)

  const inputAtom = (id, field, label, example, parse) => MT({
    id, card: 'calendar',
    blurb: `set the draft event's ${label}. cal_save commits it.`,
    clue: `set the ${label} on the in-progress event draft. build it field by field, then cal_save.\ntemplate: { "tool": "${id}", "${field}": ${example} }\nedge: cal_save needs a title + start.`,
    strike: (call) => { const v = parse ? parse(call) : call[field]; if (v == null || v === '') return `${id}: pass "${field}".`
      const dr = draftGet(); dr[field] = v; draftSet(dr); return `${id}: draft ${label} = ${v}. (cal_save to commit)` },
  })
  inputAtom('cal_in_title',    'title',       'title',                                 '"Hatha Flow"')
  inputAtom('cal_in_start',    'start',       'start (ISO datetime)',                  '"2026-03-27T07:00"')
  inputAtom('cal_in_end',      'end',         'end (ISO datetime)',                    '"2026-03-27T08:00"')
  inputAtom('cal_in_calendar', 'calendar_id', 'which calendar (yoga · oz · brands · life)', '"yoga"')
  inputAtom('cal_in_location', 'location',    'location',                              '"The studio"')
  inputAtom('cal_in_desc',     'description', 'description / notes',                    '"bring a mat"')

  MT({ id: 'cal_in_allday', card: 'calendar',
    blurb: 'mark the draft event all-day (true/false).',
    clue: `set all-day on the draft event.\ntemplate: { "tool": "cal_in_allday", "all_day": true }`,
    strike: (call) => { const dr = draftGet(); dr.all_day = !!call.all_day; draftSet(dr); return `cal_in_allday: ${dr.all_day}.` } })

  MT({ id: 'cal_save', card: 'calendar',
    blurb: 'SAVE — commit the draft event to the calendar (toto_cal_evts). reopen the calendar to see it.',
    clue: `commit the event draft (the cal_in_* atoms) to the calendar. needs a title + start.\ntemplate: { "tool": "cal_save" }\nedge: no title/start → nothing saved.`,
    strike: () => { const dr = draftGet(); if (!dr.title || !dr.start) return `cal_save: needs a title (cal_in_title) + start (cal_in_start).`
      const list = evts(); list.push({ id: uid(), title: dr.title, calendar_id: dr.calendar_id || 'life', start: dr.start, end: dr.end || dr.start, all_day: !!dr.all_day, description: dr.description || '', location: dr.location || '', recurrence: dr.recurrence || null })
      lsSet(EVTS, list); draftClear(); return `cal_save: added "${dr.title}" @ ${dr.start}. reopen the 📅 calendar to see it.` } })

  MT({ id: 'cal_draft_clear', card: 'calendar',
    blurb: 'discard the in-progress event draft.',
    clue: `discard the event draft.\ntemplate: { "tool": "cal_draft_clear" }`,
    strike: () => { draftClear(); return `cal_draft_clear: discarded.` } })

  MT({ id: 'cal_read', card: 'calendar',
    blurb: 'read the calendar — list events (optionally on/after a date). read before you edit.',
    clue: `list events (id · title · start · calendar). optional "from" (ISO date) filters to on/after that day.\ntemplate: { "tool": "cal_read", "from": "2026-03-23" }\nedge: none → lists all (capped).`,
    strike: (call) => { let list = evts(); if (call.from) list = list.filter(e => (e.start || '') >= call.from)
      if (!list.length) return `cal_read: no events${call.from ? ' from ' + call.from : ''}.`
      return `events:\n` + list.slice(0, 60).map(e => `· ${e.id} "${e.title}" ${e.start}${e.all_day ? ' (all-day)' : ''} [${e.calendar_id}]`).join('\n') } })

  MT({ id: 'cal_event_delete', card: 'calendar',
    blurb: 'delete a calendar event by its id (from cal_read).',
    clue: `delete an event by id.\ntemplate: { "tool": "cal_event_delete", "id": "se1" }\nedge: unknown id → reported.`,
    strike: (call) => { const list = evts(); const next = list.filter(e => e.id !== call.id)
      if (next.length === list.length) return `cal_event_delete: no event "${call.id}".`
      lsSet(EVTS, next); return `cal_event_delete: removed "${call.id}". reopen the calendar.` } })

  MT({ id: 'cal_event_move', card: 'calendar',
    blurb: 'reschedule an event — set its start (and end) by id.',
    clue: `move an event to a new start (and optional end).\ntemplate: { "tool": "cal_event_move", "id": "se1", "start": "2026-03-28T07:00", "end": "2026-03-28T08:00" }\nedge: unknown id → reported.`,
    strike: (call) => { const list = evts(); const e = list.find(x => x.id === call.id); if (!e) return `cal_event_move: no event "${call.id}".`
      if (call.start) e.start = call.start; if (call.end) e.end = call.end; lsSet(EVTS, list)
      return `cal_event_move: "${e.title}" → ${e.start}. reopen the calendar.` } })

})()
