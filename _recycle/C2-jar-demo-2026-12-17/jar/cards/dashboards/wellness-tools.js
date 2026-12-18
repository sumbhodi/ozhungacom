// wellness-tools.js — SLEEP + EXERCISE atomic tool-beans (beside food-tools.js). same jenga grain:
// one input = one bean. covers the CLEAN localStorage surfaces — the sleep PROFILE (toto_sleep_profile),
// the exercise LOG (toto_exercise_log) + profile (toto_exercise_profile).
//
// ⚠ sleep NIGHTS are NOT built here: the card holds them in-memory (`current.nights`, from a Google-Fit
// import + manual adds) with no clean headless persistence — building night-atoms blind would risk
// silent data loss. flagged in docs/jenga-build-log.md. loads after shell/tools.js.

;(function () {
  const MT = window.makeTool
  if (!MT) return

  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d) } catch (_) { return JSON.parse(d) } }
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (_) {} }

  // ── a profile-field setter: sets ONE field of a {field:value} localStorage object ──
  const profileAtom = (id, key, field, label, example) => MT({
    id, card: key === 'toto_exercise_profile' ? 'exercise' : 'sleep',   // card must match the agent's nav (food/sleep/exercise)
    blurb: `set the ${label} — one field of the profile. the wellness gear reads it.`,
    clue: `set the ${label} on the profile (overwrites that one field).\ntemplate: { "tool": "${id}", "value": ${example} }\nedge: pass "value".`,
    strike: (call) => { const v = call.value; if (v == null || v === '') return `${id}: pass "value".`
      const p = lsGet(key, '{}'); p[field] = String(v); lsSet(key, p); return `${id}: ${label} = "${v}".` },
  })

  // 🛏️ SLEEP profile (toto_sleep_profile)
  const SP = 'toto_sleep_profile'
  profileAtom('sleep_set_goal',       SP, 'goal',         'sleep goal (hours/night)',        '"8"')
  profileAtom('sleep_set_actual',     SP, 'actual',       'how much sleep you actually get', '"5–6 hours most nights"')
  profileAtom('sleep_set_routine',    SP, 'onset',        'how you get to sleep (routine)',  '"warm bath · dim lights by 9pm · no screens"')
  profileAtom('sleep_set_wake',       SP, 'wake_routine', 'wake routine',                    '"no alarm when possible · keep dark until ready"')
  profileAtom('sleep_set_helps',      SP, 'helps',        'what helps your sleep',           '"hard yoga the day before, blackout curtains"')
  profileAtom('sleep_set_hurts',      SP, 'hurts',        'what makes sleep worse',          '"eating after 8pm, any alcohol"')
  profileAtom('sleep_set_background', SP, 'background',   'background wellness should know',  '"clinical insomniac, migraines, ADHD"')

  // 💪 EXERCISE profile (toto_exercise_profile)
  const EP = 'toto_exercise_profile'
  profileAtom('exercise_set_favorites', EP, 'favorites', 'movement you actually keep doing', '"teaching yoga, long walks, garden beds by hand"')
  profileAtom('exercise_set_frequency', EP, 'frequency', 'how often you aim to move',        '"something most days · yoga 5×/wk"')

  // 💪 EXERCISE log — draft model (build a session field-by-field, then exercise_save commits it)
  const exGet   = () => lsGet('toto_exercise_draft', '{}')
  const exSet   = d  => lsSet('toto_exercise_draft', d)
  const exClear = () => { try { localStorage.removeItem('toto_exercise_draft') } catch (_) {} }

  const exInput = (id, field, label, example, parse) => MT({
    id, card: 'exercise',
    blurb: `set the draft workout's ${label}. exercise_save commits it to the log.`,
    clue: `set the ${label} on the in-progress workout draft. build it field by field, then exercise_save.\ntemplate: { "tool": "${id}", "${field}": ${example} }\nedge: exercise_save needs at least a type + duration.`,
    strike: (call) => { const v = parse ? parse(call) : call[field]; if (v == null || v === '') return `${id}: pass "${field}".`
      const dr = exGet(); dr[field] = v; exSet(dr); return `${id}: draft ${label} = ${v}. (exercise_save to commit)` },
  })
  exInput('exercise_in_type',      'type',         'activity (yoga · walk · run · …)',           '"vinyasa yoga"')
  exInput('exercise_in_duration',  'duration_min', 'duration (minutes)',                          '45',  c => +c.duration_min || 0)
  exInput('exercise_in_intensity', 'met',          'intensity (MET — walk≈3 · yoga≈3 · run≈8)',   '3.5', c => +c.met || 0)
  exInput('exercise_in_date',      'date',         'date',                                        '"2026-03-27"')
  exInput('exercise_in_start',     'start',        'start time',                                  '"10:00 AM"')

  MT({ id: 'exercise_save', card: 'exercise',
    blurb: 'SAVE — commit the in-progress workout draft to the exercise log. the card re-renders.',
    clue: `commit the workout draft (built with exercise_in_*) to toto_exercise_log. needs a type + duration.\ntemplate: { "tool": "exercise_save" }\nedge: empty/incomplete draft → nothing saved.`,
    strike: () => { const dr = exGet(); if (!dr.type || !dr.duration_min) return `exercise_save: needs a type (exercise_in_type) + duration (exercise_in_duration).`
      const log = lsGet('toto_exercise_log', '[]')
      log.push({ date: dr.date || new Date().toISOString().slice(0, 10), type: dr.type, start: dr.start || '10:00 AM', duration_min: +dr.duration_min || 0, met: +dr.met || 3.5 })
      lsSet('toto_exercise_log', log); exClear()
      const kcal = Math.round((+dr.met || 3.5) * 132 * ((+dr.duration_min || 0) / 60))
      return `exercise_save: logged ${dr.duration_min}min ${dr.type} — ~${kcal} kcal. draft cleared.` } })

  MT({ id: 'exercise_draft_clear', card: 'exercise',
    blurb: 'discard the in-progress workout draft.',
    clue: `discard the workout draft.\ntemplate: { "tool": "exercise_draft_clear" }`,
    strike: () => { exClear(); return `exercise_draft_clear: draft discarded.` } })

  // 🛏️ SLEEP NIGHTS — draft model → window.sleepAddNight (dashboards.js refactor: persists to toto_sleep_nights,
  // the SAME store the human's manual form + Fit-import write to. one shape, one store; reopen the card to see it).
  const snGet   = () => lsGet('toto_sleep_night_draft', '{}')
  const snSet   = d  => lsSet('toto_sleep_night_draft', d)
  const snClear = () => { try { localStorage.removeItem('toto_sleep_night_draft') } catch (_) {} }

  const snInput = (id, field, label, example, parse) => MT({
    id, card: 'sleep',
    blurb: `set the draft night's ${label}. sleep_night_save commits it.`,
    clue: `set the ${label} on the in-progress night draft. build it field by field, then sleep_night_save.\ntemplate: { "tool": "${id}", "${field}": ${example} }\nedge: only the date is required; fill what you know — the staging numbers (deep/rem/eff) come from a watch/Fit import.`,
    strike: (call) => { const v = parse ? parse(call) : call[field]; if (v == null || v === '') return `${id}: pass "${field}".`
      const dr = snGet(); dr[field] = v; snSet(dr); return `${id}: draft night ${label} = ${v}. (sleep_night_save to commit)` },
  })
  snInput('sleep_in_date',      'date',      'date (the night — required)',  '"2026-03-27"')
  snInput('sleep_in_inbed',     'inbed',     'in-bed time',                  '"22:30"')
  snInput('sleep_in_lightsoff', 'lightsoff', 'lights-off time',             '"23:00"')
  snInput('sleep_in_out',       'outbed',    'out-of-bed time',             '"06:30"')
  snInput('sleep_in_awake',     'awake',     'minutes awake in the night',  '20',  c => +c.awake || 0)
  snInput('sleep_in_onset',     'onset',     'sleep-onset latency (min)',   '15',  c => +c.onset || 0)
  snInput('sleep_in_deep',      'deep',      'deep sleep (min)',            '90',  c => +c.deep || 0)
  snInput('sleep_in_rem',       'rem',       'REM sleep (min)',             '110', c => +c.rem || 0)
  snInput('sleep_in_light',     'light',     'light sleep (min)',           '240', c => +c.light || 0)
  snInput('sleep_in_eff',       'eff',       'sleep efficiency (%)',        '88',  c => +c.eff || 0)
  snInput('sleep_in_note',      'note',      'note / dream',                '"vivid dream"')

  MT({ id: 'sleep_night_save', card: 'sleep',
    blurb: 'SAVE — commit the in-progress night draft to the sleep log (persists). reopen the sleep card to see it.',
    clue: `commit the night draft (the sleep_in_* atoms) to the sleep log via the shared store. needs a date.\ntemplate: { "tool": "sleep_night_save" }\nedge: no date → nothing saved.`,
    strike: () => { const dr = snGet(); if (!dr.date) return `sleep_night_save: needs a date (sleep_in_date).`
      if (!window.sleepAddNight) return `sleep_night_save: the sleep store isn't loaded yet.`
      const msg = window.sleepAddNight(dr); snClear(); return `sleep_night_save: ${msg}` } })

  MT({ id: 'sleep_night_clear', card: 'sleep',
    blurb: 'discard the in-progress night draft.',
    clue: `discard the night draft.\ntemplate: { "tool": "sleep_night_clear" }`,
    strike: () => { snClear(); return `sleep_night_clear: discarded.` } })

  MT({ id: 'sleep_read', card: 'sleep',
    blurb: 'read the sleep nights — the log (date · efficiency · deep/rem · times). read before you edit.',
    clue: `list the sleep nights (most recent first).\ntemplate: { "tool": "sleep_read" }\nedge: store not loaded → say so.`,
    strike: () => { if (!window.sleepNights) return `sleep_read: the sleep store isn't loaded yet.`
      const ns = window.sleepNights(); if (!ns.length) return `sleep_read: no nights logged.`
      return `sleep nights (recent):\n` + ns.slice(-30).reverse().map(n => `· ${n.iso} eff${n.eff}% deep${n.deep}m rem${n.rem}m awake${n.awake}m${n.note ? ' — ' + n.note : ''}`).join('\n') } })

})()
