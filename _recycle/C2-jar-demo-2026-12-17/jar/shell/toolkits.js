// toolkits.js — THE TOOLBOX MANIFEST. the card↔tool grouping the bean doesn't carry yet, plus the
// short blurbs the conductor reads at "choose card" and "choose tool". the bean (agents.gen.js) says
// WHICH tools an agent has (flat); this says which CARD each tool acts on, and the one-line pitch the
// model reads to pick. the rich 2x4 (template · edge cases · examples) lives in agents/<id>/<id>-
// toolkit.md and gets PORTED in here (or bundled) next — these blurbs are the toolkit summary lines.
//
// shape: { cards: { id: blurb },  tools: { id: { card, blurb } } }.
// conductor.js reads it: cardsFor(agent) → its reachable cards; toolsFor(card, agent) → that card's
// tools the agent is granted. depends on nothing; loaded before conductor.js.

window.TOOLKITS = {

  // ── the cards — each blurb is the "choose a card" pitch: what it is, when to reach for it ──
  cards: {
    monaco:    'the code editor + sandbox — read, splice, and write code files. runs surgery on code that RUNS.',
    webview:   'the preview pane — render HTML/JS live in a sandboxed iframe. "show me / run it".',
    tiptap:    'the rich-text page — prose docs. read, edit by reference, proofread, shift register. words, not code.',
    injection: 'the patient chart — the system-prompt config. read + edit the bot identities (nurse lane).',
    clipboard: 'the chart — overview (presentation/perspective/co-morbidity) · complaints (lay words; never a diagnosis) filed by body system — psych · cardio · musculoskeletal · neuro · environmental (= EVERYTHING outside the body: the weather, the president, entropy, any complaint about the universe that fits nowhere else) · prep (the page the patient prints for an appointment). two sides: AI (your notes) + HIL (the human\'s blanks). arrange; never diagnose (nurse lane).',
    food:      'the food plan/log — read a plate from a photo, estimate macros, flip planned→eaten.',
    sleep:     'the sleep profile + nightly data — read-only patterns. never diagnose.',
    exercise:  'the exercise log — record sessions; read-only patterns.',
    learn:     'the course + learner profile — read/edit the profile, seed a course, coach a lesson.',
    email:     'the inbox — list and act on messages. never send without a yes.',
    calendar:  'the calendar — list and act on events. confirm before booking.',
    room:      'the physical room (lights) — coming (spec 10). stubbed: say what you would do.',
    axe:       'the woodshop bench — mill 2x4s and frame agent stacks. lumberjack only.',
  },

  // ── the tools — each { card it acts on, blurb }. the blurb is the "choose a tool" pitch.
  //    route + create_queue are toto's META tools — they act on AGENTS + the QUEUE, not a card
  //    (card: null), so they never surface under a card; the queue layer runs them. ──
  tools: {
    // coder — monaco + webview: read_file · apply_edits · write_file · preview are now BEANS (shell/tools.js,
    // via makeTool — full clue + strike there). only the executor-less ones stay here as manifest stubs.
    unload:             { card: 'monaco',   blurb: 'clear the chat context — the tow truck. the sandbox survives; warn first.' },

    // writer — tiptap (prose, by reference). read_doc/edit_doc → atomized to doc_read/doc_append/doc_replace (cards/tiptap/tiptap-tools.js).
    voice_rewrite:      { card: 'tiptap',   blurb: 'rewrite a passage into a named register (treatise · note · tip · letter).' },
    proofread:          { card: 'tiptap',   blurb: 'surface pass — spelling · grammar · typos. never decides what the writer meant.' },
    append_note:        { card: 'tiptap',   blurb: 'add a margin note / commonplace entry without touching the body.' },

    // pa — email · calendar · room · docs. email_act/cal_list/cal_act/make_doc → atomized (email_*/cal_*/doc_* beans).
    read_room:          { card: 'room',     blurb: 'read/control the lights — STUBBED (hardware pending). say what you would do.' },

    // nurse — injection (the chart)
    read_chart:         { card: 'injection', blurb: 'read the injection config — substrate · ethics · identity · persona · history policy.' },
    edit_notes:         { card: 'injection', blurb: 'add / toggle / edit the chart notes loaded into every agent.' },
    update_patient_bio: { card: 'injection', blurb: 'update the human-bio fields (name · pronouns · who).' },
    read_prep:          { card: 'clipboard', blurb: 'read the session-prep sheet — scope · say-first · topics · snapshot · if-they-ask · bring.' },
    prep_header:        { card: 'clipboard', blurb: 'set the prep header — discipline · date · who you\'re seeing.' },
    prep_say_first:     { card: 'clipboard', blurb: 'set the ONE main point to land first.' },
    prep_add_scope:     { card: 'clipboard', blurb: 'add a scope item — an agenda line + ~time.' },
    prep_add_topic:     { card: 'clipboard', blurb: 'add a topic heading.' },
    prep_add_point:     { card: 'clipboard', blurb: 'add a bullet under a topic.' },
    prep_add_flag:      { card: 'clipboard', blurb: 'add a ⚠ flag under a topic — the thing to get on the record.' },
    prep_add_snapshot:  { card: 'clipboard', blurb: 'add a snapshot row — domain · rating · evidence.' },
    prep_add_qa:        { card: 'clipboard', blurb: 'add an "if they ask" Q&A.' },
    prep_add_bring:     { card: 'clipboard', blurb: 'add a "bring" item / a pointer to a fuller doc.' },
    prep_save:          { card: 'clipboard', blurb: 'save the sheet → the nurse\'s notes on the injection chart (a session).' },

    // wellness — food · exercise (read-only on sleep)
    read_food_doc:      { card: 'food',     blurb: 'read the food plan/log. estimate a plate from a photo (flagged AS a guess).' },
    edit_food_doc:      { card: 'food',     blurb: 'flip entries planned→eaten · update the pantry/log.' },
    read_profiles:      { card: 'food',     blurb: 'read the sleep + food + exercise profiles so you do not re-ask.' },

    // tutor — learn (the course). read_learn_profile/edit_learn_profile → atomized to learn_read_profile/learn_set_* (cards/learn/learn-tools.js).
    seed_course:        { card: 'learn',    blurb: 'enter a prompt for the learn card to build a course from. you seed; learn builds.' },
    explain_and_coach:  { card: 'learn',    blurb: 'walk the learner through their course at their level. link-first, honest about look-ups.' },

    // lumberjack — axe (the woodshop)
    read_stack:         { card: 'axe',      blurb: 'read an agent stack — the jenga tower of injection blocks.' },
    write_stack:        { card: 'axe',      blurb: 'drop / reorder / set the blocks on the bench.' },
    forge_agent:        { card: 'axe',      blurb: 'frame a new agent from the bench + register it to the roster.' },
    save_preset:        { card: 'axe',      blurb: 'save a stack (or a sub-tree) to the parts bin to reuse.' },

    // EVERY agent — the live web. a SERVER tool (the provider searches + cites), not a conductor strike, so card:null
    // (never surfaces in the QUE/RUN cascade). wired on anthropic + openrouter; the Tavily fallback (Layer 2) covers the rest.
    web_search:         { card: null,       blurb: 'search the live web — you decide when; cited results stream into your answer. (native on anthropic/openrouter; fallback elsewhere.)' },

    // toto — the META toolkit (acts on AGENTS + the QUEUE, owns no card)
    route:              { card: null,       blurb: 'hand the turn to the specialist whose lane fits. surfaces their card.' },
    create_queue:       { card: null,       blurb: 'lay a multi-step ask out as an ordered to-do tree. any step may queue again.' },
    confer:             { card: null,       blurb: 'consult another agent and get the reply back to YOU (chat specs before a build). bot-to-bot, not a hand-off.' },
  },
}
