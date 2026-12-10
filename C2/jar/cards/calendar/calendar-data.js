// calendar-data.js — display constants + demo seed data
// loaded before calendar.js. same split pattern as dashboards-data.js.

window.CAL_DATA = {

  DOW:    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
  MONTHS: ['January','February','March','April','May','June',
           'July','August','September','October','November','December'],
  SWATCHES: ['#a78bfa','#60a5fa','#4ade80','#f87171','#facc15',
             '#fb923c','#f472b6','#22d3ee','#34d399','#7c5cfc'],

  // seed calendars
  SEED_CALS: [
    { id:'yoga',   name:'🧘 yoga',    color:'#a78bfa', visible:true, gcal_id:null },
    { id:'oz',     name:'🐶 Ozhunga', color:'#60a5fa', visible:true, gcal_id:null },
    { id:'brands', name:'🏷️ brands',  color:'#4ade80', visible:true, gcal_id:null },
    { id:'life',   name:'🌍 life',    color:'#f87171', visible:true, gcal_id:null },
  ],

  // seed events — anchored to March 2026 demo week; recurring events stored as base rules
  SEED_EVTS: [
    { id:'se1', title:'🧘 Hatha Flow', calendar_id:'yoga',
      start:'2026-03-23T07:00', end:'2026-03-23T08:00', all_day:false,
      description:'', location:'The studio',
      recurrence:{ freq:'weekly', interval:1, days:[1,3,5], end:null } },
    { id:'se2', title:'🧘 Evening Restorative', calendar_id:'yoga',
      start:'2026-03-24T17:30', end:'2026-03-24T18:45', all_day:false,
      description:'', location:'The studio',
      recurrence:{ freq:'weekly', interval:1, days:[2,4], end:null } },
    { id:'se3', title:'🐶 Ozhunga build', calendar_id:'oz',
      start:'2026-03-23T11:00', end:'2026-03-23T14:00', all_day:false,
      description:'', location:'',
      recurrence:{ freq:'weekly', interval:1, days:[1,2,3,4,5], end:null } },
    { id:'se4', title:'🏷️ The Wei brand call', calendar_id:'brands',
      start:'2026-03-25T14:00', end:'2026-03-25T15:00', all_day:false,
      description:'', location:'',
      recurrence:{ freq:'weekly', interval:1, days:[3], end:null } },
    { id:'se5', title:'🤖 AnAI hardware review', calendar_id:'brands',
      start:'2026-03-27T15:00', end:'2026-03-27T16:00', all_day:false,
      description:'', location:'',
      recurrence:{ freq:'weekly', interval:1, days:[5], end:null } },
    { id:'se6', title:'✈️ Maui — arrive', calendar_id:'life',
      start:'2026-03-28T14:00', end:'2026-03-28T17:00', all_day:false,
      description:'Landing HNL', location:'Maui, HI', recurrence:null },
    { id:'se7', title:'🏖️ Maui teaching retreat', calendar_id:'life',
      start:'2026-03-28', end:'2026-04-04', all_day:true,
      description:'Annual retreat — teaching yoga + surfing', location:'Maui, HI', recurrence:null },
  ],

}
