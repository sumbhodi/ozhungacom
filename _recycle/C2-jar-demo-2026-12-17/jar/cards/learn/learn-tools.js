// learn-tools.js — 📝 LEARN / tutor profile atomic tool-beans. clean localStorage (toto_learn_*).
// one field = one bean (the jenga grain) — beside read_learn_profile / edit_learn_profile (the coarse pair).
// the tutor reads this profile to pitch lessons at the learner's level. loads after shell/tools.js. card:'learn'.

;(function () {
  const MT = window.makeTool; if (!MT) return
  const setLS = (k, v) => { try { localStorage.setItem(k, String(v)) } catch (_) {} }
  const getLS = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v } catch (_) { return d } }

  const field = (id, key, label, example) => MT({
    id, card: 'learn',
    blurb: `set the learner's ${label}. the tutor reads it to pitch lessons right.`,
    clue: `set the learner-profile ${label} (overwrites that one field).\ntemplate: { "tool": "${id}", "value": ${example} }\nedge: pass "value".`,
    strike: (call) => { const v = call.value; if (v == null || String(v) === '') return `${id}: pass "value".`; setLS(key, String(v)); return `${id}: ${label} = "${v}".` },
  })
  field('learn_set_how',   'toto_learn_how',   'how they want to learn',     '"examples first, then the rule"')
  field('learn_set_style', 'toto_learn_style', 'learning style',             '"visual"')
  field('learn_set_level', 'toto_learn_level', 'level (grade school → PhD)', '"undergrad"')
  field('learn_set_hard',  'toto_learn_hard',  'what they find hard',        '"abstract notation; needs it grounded"')

  // learning differences / accommodations — an array (toto_learn_disorders)
  const disorders = () => { try { return JSON.parse(getLS('toto_learn_disorders', '[]')) || [] } catch (_) { return [] } }
  const disSet = a => setLS('toto_learn_disorders', JSON.stringify(a))

  MT({ id: 'learn_add_disorder', card: 'learn',
    blurb: 'add a learning difference / accommodation the tutor should hold (e.g. ADHD, dyslexia).',
    clue: `add a learning difference or accommodation.\ntemplate: { "tool": "learn_add_disorder", "name": "ADHD" }\nedge: pass a "name".`,
    strike: (call) => { if (!call.name) return `learn_add_disorder: pass a "name".`
      const a = disorders(); const n = String(call.name); if (!a.includes(n)) a.push(n); disSet(a); return `learn_add_disorder: "${n}" noted (${a.length} total).` } })

  MT({ id: 'learn_remove_disorder', card: 'learn',
    blurb: 'remove a learning difference / accommodation by name.',
    clue: `remove a learning difference by name.\ntemplate: { "tool": "learn_remove_disorder", "name": "ADHD" }\nedge: unknown → reported.`,
    strike: (call) => { const a = disorders(); const next = a.filter(x => x !== call.name)
      if (next.length === a.length) return `learn_remove_disorder: "${call.name}" not in the list.`
      disSet(next); return `learn_remove_disorder: removed "${call.name}".` } })

  MT({ id: 'learn_read_profile', card: 'learn',
    blurb: 'read the learner profile — how / style / level / hard + accommodations. read before you edit.',
    clue: `read the learner profile.\ntemplate: { "tool": "learn_read_profile" }`,
    strike: () => { const g = k => getLS(k, ''); const dis = disorders()
      return `learner profile:\n· how: ${g('toto_learn_how') || '—'}\n· style: ${g('toto_learn_style') || '—'}\n· level: ${g('toto_learn_level') || '—'}\n· hard: ${g('toto_learn_hard') || '—'}\n· accommodations: ${dis.length ? dis.join(', ') : '—'}` } })

})()
