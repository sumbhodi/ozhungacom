// calendar.js — 📅 calendar card. phone/city purple family. mock-first.
// port of oz0.3/homework/calendar.html → toto2 makeCard substrate.
// diff vs source: tokens · IC · strip-IP (/api → localStorage) · makeCard.
// restored: recurrence · all-day · smart-zoom · now-indicator · context-menu · cal-editor.
// seed data + display constants → calendar-data.js (window.CAL_DATA)
// pure utilities (helpers · recurrence · timeRange) → calendar-logic.js (window.CAL_LOGIC)

;(function () {
'use strict'

const { DOW, MONTHS, SWATCHES } = window.CAL_DATA
const { loadCals, loadEvts, saveCals, saveEvts,
        pad, fmtDate, fmtTime, toLocalISO, addDays, isToday, todayIso, makeId,
        fmtTime12, calColor, dimColor, monthGrid, weekStart, hourLabel,
        expandEvent, eventsForRange, timeRange } = window.CAL_LOGIC

// ── card builder ──────────────────────────────────────────────────────────────
window.CARD_BUILDERS = window.CARD_BUILDERS || {}
window.CARD_BUILDERS.calendar = function buildCalendar() {

  // state scoped to this card instance
  const S = {
    view:         'month',
    viewDate:     new Date('2026-03-23T12:00'),  // open on demo week
    miniDate:     new Date('2026-03-01T12:00'),
    cals:         loadCals(),
    events:       loadEvts(),
    editingEvId:  null,
    editingCalId: null,
    ctxEvId:      null,
  }

  // gear opens the GCal connect panel
  const gearBtn = document.createElement('button')
  gearBtn.textContent = '⚙️'
  gearBtn.title = 'connect Google Calendar'
  gearBtn.style.cssText = 'background:none;border:none;cursor:pointer;font-size:20px;min-height:30px;padding:0 4px;'

  const card = window.makeCard({
    id:'calendar', icon:'📅', title:'CALENDAR',
    skin:'p-cal', topbar:gearBtn,
    body:'<div class="cal-wrap"></div>',
    bottom:true,
  })

  const body = card.querySelector('.card-body')
  body.style.height = '520px'

  // ── ⚙️ kafka connect panel ────────────────────────────────────────────────
  const setup = document.createElement('div')
  setup.className = 'cal-setup'; setup.hidden = true
  setup.innerHTML = `
    <div class="cal-setup-head"><span>📅 connect calendar</span><button class="cal-setup-x">✕</button></div>
    <p>toto2 runs on <b>file://</b> — no server, no OAuth. to connect Google Calendar:</p>
    <ol>
      <li>open <code>calendar.google.com</code> in a tab</li>
      <li>install the <b>oz calendar bridge</b> (chrome extension — coming soon)</li>
      <li>the bridge posts to <code>localhost:3033/api/calendar</code></li>
      <li>toto2 reads from <code>window.OZ_CALENDAR</code> — your data, your device only</li>
    </ol>
    <p>until then the card runs on mock data — a billionaire teaching 5 yoga classes a week for fun.</p>
    <button class="cal-connect-btn">🔌 connect (coming soon)</button>`
  body.appendChild(setup)
  setup.querySelector('.cal-setup-x').addEventListener('click', ()=>{ setup.hidden=true })
  gearBtn.addEventListener('click', ()=>{ setup.hidden=!setup.hidden })

  // ── event editor modal ────────────────────────────────────────────────────
  const evtOverlay = document.createElement('div')
  evtOverlay.className = 'cal-modal-overlay'; evtOverlay.hidden = true
  evtOverlay.innerHTML = `
    <div class="cal-modal" style="width:min(460px,94%);max-height:88%;overflow-y:auto">
      <div class="cal-modal-h">
        <span class="ev-modal-title-text">New Event</span>
        <button class="ev-modal-x">✕</button>
      </div>
      <div class="cal-fg"><label class="cal-fl">title</label>
        <input class="cal-fi ev-title" type="text" placeholder="Event title" autocomplete="off"></div>
      <div class="cal-fg"><label class="cal-fl">calendar</label>
        <select class="cal-fi ev-cal"></select></div>
      <div class="cal-fg">
        <label class="cal-fl" style="display:flex;align-items:center;gap:8px">
          <input type="checkbox" class="ev-allday"> All day
        </label>
      </div>
      <div class="cal-modal-row ev-timed-row">
        <div class="cal-fg"><label class="cal-fl">start</label>
          <input class="cal-fi ev-start" type="datetime-local"></div>
        <div class="cal-fg"><label class="cal-fl">end</label>
          <input class="cal-fi ev-end" type="datetime-local"></div>
      </div>
      <div class="cal-modal-row ev-allday-row" hidden>
        <div class="cal-fg"><label class="cal-fl">start date</label>
          <input class="cal-fi ev-start-date" type="date"></div>
        <div class="cal-fg"><label class="cal-fl">end date</label>
          <input class="cal-fi ev-end-date" type="date"></div>
      </div>
      <div class="cal-fg">
        <label class="cal-fl">repeat</label>
        <select class="cal-fi ev-recur-freq">
          <option value="">Does not repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
        <div class="cal-recur-opts" hidden>
          <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
            <label class="cal-fl" style="margin:0;white-space:nowrap">Every</label>
            <input class="cal-fi ev-recur-interval" type="number" min="1" max="99" value="1" style="width:60px">
            <span class="ev-recur-unit" style="font-size:var(--fs-chrome);color:var(--text-dim)">weeks</span>
          </div>
          <div class="ev-days-wrap" hidden>
            <div class="cal-fl" style="margin-top:8px">On days</div>
            <div class="cal-day-chips">
              <span class="cal-day-chip" data-day="0">Su</span>
              <span class="cal-day-chip" data-day="1">Mo</span>
              <span class="cal-day-chip" data-day="2">Tu</span>
              <span class="cal-day-chip" data-day="3">We</span>
              <span class="cal-day-chip" data-day="4">Th</span>
              <span class="cal-day-chip" data-day="5">Fr</span>
              <span class="cal-day-chip" data-day="6">Sa</span>
            </div>
          </div>
          <div class="cal-fg" style="margin-top:10px;margin-bottom:0">
            <label class="cal-fl">End date (optional)</label>
            <input class="cal-fi ev-recur-end" type="date">
          </div>
        </div>
      </div>
      <div class="cal-fg"><label class="cal-fl">location</label>
        <input class="cal-fi ev-location" type="text" placeholder="Location"></div>
      <div class="cal-fg"><label class="cal-fl">description</label>
        <textarea class="cal-fi ev-desc" rows="2" placeholder="Notes" style="resize:vertical"></textarea></div>
      <div class="cal-modal-footer">
        <button class="cal-btn cal-btn-danger ev-delete" hidden>Delete</button>
        <button class="cal-btn ev-cancel">Cancel</button>
        <button class="cal-btn cal-btn-primary ev-save">Save</button>
      </div>
    </div>`
  body.appendChild(evtOverlay)

  // ── calendar editor modal ──────────────────────────────────────────────────
  const calOverlay = document.createElement('div')
  calOverlay.className = 'cal-modal-overlay'; calOverlay.hidden = true
  calOverlay.innerHTML = `
    <div class="cal-modal" style="width:min(300px,94%)">
      <div class="cal-modal-h">
        <span class="cal-editor-title">New Calendar</span>
        <button class="cal-editor-x">✕</button>
      </div>
      <div class="cal-fg"><label class="cal-fl">name</label>
        <input class="cal-fi cal-name-input" type="text" placeholder="Calendar name"></div>
      <div class="cal-fg">
        <label class="cal-fl">color</label>
        <div class="cal-swatches"></div>
      </div>
      <div class="cal-fg"><label class="cal-fl">Google Calendar ID (optional)</label>
        <input class="cal-fi cal-gcal-input" type="text" placeholder="e.g. primary or email@gmail.com"></div>
      <div class="cal-modal-footer">
        <button class="cal-btn cal-btn-danger cal-editor-delete" hidden>Delete</button>
        <button class="cal-btn cal-editor-cancel">Cancel</button>
        <button class="cal-btn cal-btn-primary cal-editor-save">Save</button>
      </div>
    </div>`
  body.appendChild(calOverlay)

  // ── context menu ──────────────────────────────────────────────────────────
  const ctxMenu = document.createElement('div')
  ctxMenu.className = 'cal-ctx-menu'; ctxMenu.hidden = true
  ctxMenu.innerHTML = `
    <div class="cal-ctx-item ctx-edit">Edit</div>
    <div class="cal-ctx-item cal-ctx-danger ctx-delete">Delete</div>`
  body.appendChild(ctxMenu)

  function hideCtx() { ctxMenu.hidden=true; S.ctxEvId=null }

  // ── sidebar ───────────────────────────────────────────────────────────────
  const wrap     = body.querySelector('.cal-wrap')
  const sidebar  = document.createElement('div'); sidebar.className='cal-sidebar'
  const sideInner= document.createElement('div'); sideInner.className='cal-sidebar-inner'
  sidebar.appendChild(sideInner)
  wrap.appendChild(sidebar)

  const miniDiv   = document.createElement('div'); miniDiv.className='mini-cal'
  sideInner.appendChild(miniDiv)
  const calListDiv= document.createElement('div'); calListDiv.className='cal-list-section'
  sideInner.appendChild(calListDiv)
  const addCalBtn = document.createElement('button')
  addCalBtn.className='cal-add-cal-btn'; addCalBtn.textContent='+ New calendar'
  sideInner.appendChild(addCalBtn)

  // sidebar footer — GCal sync (shows setup panel)
  const sideFooter = document.createElement('div'); sideFooter.className='cal-sidebar-footer'
  sideFooter.innerHTML=`
    <button class="cal-gcal-sync-btn"><span>⇄</span><span>Sync Google Cal</span></button>
    <div class="cal-sync-status"></div>`
  sideFooter.querySelector('.cal-gcal-sync-btn').addEventListener('click',()=>{ setup.hidden=false })
  sidebar.appendChild(sideFooter)

  // ── main area ─────────────────────────────────────────────────────────────
  const calMain   = document.createElement('div'); calMain.className='cal-main'
  wrap.appendChild(calMain)
  const calHeader = document.createElement('div'); calHeader.className='cal-header'
  calMain.appendChild(calHeader)
  const viewArea  = document.createElement('div'); viewArea.className='cal-view-area'
  calMain.appendChild(viewArea)

  // ── header ────────────────────────────────────────────────────────────────
  function buildHeader() {
    calHeader.innerHTML = `
      <button class="cal-today-btn">today</button>
      <button class="cal-nav-btn" data-dir="-1">‹</button>
      <button class="cal-nav-btn" data-dir="1">›</button>
      <span class="cal-header-title"></span>
      <div class="cal-view-tabs">
        <button class="cal-view-tab" data-view="month">MONTH</button>
        <button class="cal-view-tab" data-view="week">WEEK</button>
        <button class="cal-view-tab" data-view="day">DAY</button>
      </div>
      <button class="cal-new-btn">＋ Event</button>`
    syncTabActive()
    updateHeaderTitle()
  }

  function syncTabActive() {
    calHeader.querySelectorAll('.cal-view-tab').forEach(t=>t.classList.toggle('cv-active', t.dataset.view===S.view))
  }

  function updateHeaderTitle() {
    const el=calHeader.querySelector('.cal-header-title')
    if (!el) return
    const d=S.viewDate
    if (S.view==='month') {
      el.textContent=MONTHS[d.getMonth()]+' '+d.getFullYear()
    } else if (S.view==='week') {
      const sun=weekStart(d), sat=addDays(sun,6)
      el.textContent = sun.getMonth()===sat.getMonth()
        ? `${MONTHS[sun.getMonth()]} ${sun.getDate()}–${sat.getDate()}, ${sun.getFullYear()}`
        : `${MONTHS[sun.getMonth()]} ${sun.getDate()} – ${MONTHS[sat.getMonth()]} ${sat.getDate()}, ${sat.getFullYear()}`
    } else {
      el.textContent=`${DOW[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
    }
  }

  // ── navigation ────────────────────────────────────────────────────────────
  function navigate(dir) {
    const d=S.viewDate
    if      (S.view==='month') S.viewDate=new Date(d.getFullYear(), d.getMonth()+dir, 1)
    else if (S.view==='week')  S.viewDate=addDays(d, dir*7)
    else                       S.viewDate=addDays(d, dir)
    S.miniDate=new Date(S.viewDate.getFullYear(), S.viewDate.getMonth(), 1)
    render()
  }

  // ── render dispatcher ─────────────────────────────────────────────────────
  function render() {
    syncTabActive(); updateHeaderTitle()
    renderView(); renderMiniCal(); renderCalList()
  }

  function renderView() {
    if      (S.view==='month') renderMonth()
    else if (S.view==='week')  renderWeek()
    else                       renderDay()
  }

  // ── month view ────────────────────────────────────────────────────────────
  function renderMonth() {
    const d=S.viewDate
    const cells=monthGrid(d.getFullYear(), d.getMonth())
    const rStart=cells[0], rEnd=addDays(cells[41],1)
    const evs=eventsForRange(S.cals, S.events, rStart, rEnd)

    let html=`<div class="month-dow-row">${DOW.map(x=>`<div class="month-dow">${x}</div>`).join('')}</div><div class="month-grid">`
    for (let row=0; row<6; row++) {
      html+='<div class="month-week">'
      for (let col=0; col<7; col++) {
        const cell=cells[row*7+col], dateStr=fmtDate(cell)
        const isOther=cell.getMonth()!==d.getMonth()
        const cls='month-cell'+(isOther?' mn-other':'')+(isToday(cell)?' mn-today':'')
        const dayEvs=evs.filter(ev=>{
          if (ev.all_day) return (ev.start||'').slice(0,10)===dateStr
          return new Date(ev.start).toDateString()===cell.toDateString()
        }).sort((a,b)=>(a.start||'').localeCompare(b.start||''))

        let chips=''; const maxShow=3
        dayEvs.slice(0,maxShow).forEach(ev=>{
          const color=ev.color||calColor(S.cals,ev.calendar_id)
          const label=ev.all_day?ev.title:fmtTime12(new Date(ev.start))+' '+ev.title
          chips+=`<div class="evt-chip" style="background:${dimColor(color,0.25)};color:${color}" data-eid="${ev._base_id||ev.id}">${label}</div>`
        })
        if (dayEvs.length>maxShow) chips+=`<div class="evt-more" data-date="${dateStr}">+${dayEvs.length-maxShow} more</div>`

        html+=`<div class="${cls}" data-date="${dateStr}">
  <div class="day-num">${cell.getDate()}</div>
  <div class="day-events">${chips}</div>
</div>`
      }
      html+='</div>'
    }
    html+='</div>'
    viewArea.innerHTML=html
    viewArea.style.flexDirection='column'
  }

  // ── week view ─────────────────────────────────────────────────────────────
  function renderWeek() {
    const sun=weekStart(S.viewDate)
    const days=Array.from({length:7},(_,i)=>addDays(sun,i))
    const rEnd=addDays(days[6],1)
    const allEvs=eventsForRange(S.cals, S.events, sun, rEnd)
    const timedAll=allEvs.filter(ev=>!ev.all_day)

    const [startH, endH]=timeRange(timedAll)
    // px per hour — fit the time grid into the view area's remaining height
    const bodyH=body.getBoundingClientRect().height||520
    const headRow=40, alldayRow=24, calHdr=46
    const hpx=Math.max(28, Math.floor((bodyH-calHdr-headRow-alldayRow) / (endH-startH)))
    const totalH=(endH-startH)*hpx

    function evTop(ev)    { return (new Date(ev.start).getHours()+new Date(ev.start).getMinutes()/60-startH)*hpx }
    function evHeight(ev) { return Math.max(20, ((new Date(ev.end)-new Date(ev.start))/3600000)*hpx) }

    // head row
    let html=`<div class="week-head-row" style="grid-template-columns:50px repeat(7,1fr)">
<div class="week-time-gutter"></div>`
    days.forEach(day=>{
      html+=`<div class="week-head-cell">
  <div class="week-dow-label">${DOW[day.getDay()]}</div>
  <div class="week-date-num${isToday(day)?' mn-today':''}" data-date="${fmtDate(day)}">${day.getDate()}</div>
</div>`
    })
    html+='</div>'

    // all-day row
    html+=`<div class="week-allday-row" style="grid-template-columns:50px repeat(7,1fr)">
<div style="font-size:12px;color:var(--text-dim);padding:3px 4px;text-align:right;border-right:1px solid var(--line)">all-day</div>`
    days.forEach(day=>{
      const ds=fmtDate(day)
      const adChips=allEvs.filter(ev=>ev.all_day&&(ev.start||'').slice(0,10)===ds).map(ev=>{
        const color=ev.color||calColor(S.cals,ev.calendar_id)
        return `<div class="evt-chip" style="background:${dimColor(color,0.25)};color:${color};font-size:12px" data-eid="${ev._base_id||ev.id}">${ev.title}</div>`
      }).join('')
      html+=`<div class="week-allday-col" data-date="${ds}">${adChips}</div>`
    })
    html+='</div>'

    // time grid (no scroll — smart zoom fills the height)
    html+=`<div style="flex:1;overflow:hidden;display:grid;grid-template-columns:50px repeat(7,1fr)">`
    // hour labels
    html+='<div style="position:relative;overflow:hidden">'
    for (let h=startH; h<endH; h++) {
      html+=`<div style="position:absolute;top:${(h-startH)*hpx}px;right:6px;font-size:12px;color:var(--text-dim);line-height:1">${h===startH?'':hourLabel(h)}</div>`
    }
    html+='</div>'
    // day columns
    days.forEach(day=>{
      const ds=fmtDate(day)
      const timedEvs=timedAll.filter(ev=>new Date(ev.start).toDateString()===day.toDateString())
      html+=`<div style="border-right:1px solid var(--line);position:relative;height:${totalH}px;overflow:hidden" data-date="${ds}">`
      // hour cells (click to add)
      for (let h=startH; h<endH; h++) {
        html+=`<div class="cal-hour-cell" style="position:absolute;top:${(h-startH)*hpx}px;left:0;right:0;height:${hpx}px;border-top:1px solid rgba(42,47,62,0.4)" data-date="${ds}" data-hour="${h}"></div>`
      }
      // events (absolutely positioned)
      timedEvs.forEach(ev=>{
        const top=evTop(ev), height=evHeight(ev)
        if (top+height<0||top>totalH) return
        const color=ev.color||calColor(S.cals,ev.calendar_id)
        html+=`<div class="cal-week-evt" style="top:${top}px;height:${height}px;background:${dimColor(color,0.3)};border-left:3px solid ${color};color:${color}" data-eid="${ev._base_id||ev.id}">
  <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:var(--fs-chrome)">${ev.title}</div>
  ${height>28?`<div style="font-size:var(--fs-chrome);color:var(--text-dim)">${fmtTime12(new Date(ev.start))}</div>`:''}
</div>`
      })
      // now indicator
      if (isToday(day)) {
        const nowF=new Date().getHours()+new Date().getMinutes()/60
        if (nowF>=startH&&nowF<=endH) html+=`<div class="cal-now-indicator" style="top:${(nowF-startH)*hpx}px"></div>`
      }
      html+='</div>'
    })
    html+='</div>'

    viewArea.innerHTML=html
    viewArea.style.flexDirection='column'
  }

  // ── day view ──────────────────────────────────────────────────────────────
  function renderDay() {
    const day=S.viewDate
    const rStart=new Date(day); rStart.setHours(0,0,0,0)
    const rEnd=new Date(day); rEnd.setHours(23,59,59,999)
    const allEvs=eventsForRange(S.cals, S.events, rStart, rEnd)
    const adEvs=allEvs.filter(ev=>ev.all_day&&(ev.start||'').slice(0,10)===fmtDate(day))
    const timedEvs=allEvs.filter(ev=>!ev.all_day)
    const ds=fmtDate(day)

    const [startH, endH]=timeRange(timedEvs)
    const bodyH=body.getBoundingClientRect().height||520
    const hpx=Math.max(28, Math.floor((bodyH-46-60-26) / (endH-startH)))
    const totalH=(endH-startH)*hpx

    let html=`<div class="day-head">
  <div class="day-head-dow">${DOW[day.getDay()]}</div>
  <div class="day-head-num${isToday(day)?' mn-today':''}">${day.getDate()}</div>
  <div style="font-size:var(--fs-chrome);color:var(--text-dim)">${MONTHS[day.getMonth()]} ${day.getFullYear()}</div>
</div>`

    // all-day strip
    const adHtml=adEvs.map(ev=>{
      const color=ev.color||calColor(S.cals,ev.calendar_id)
      return `<div class="evt-chip" style="background:${dimColor(color,0.25)};color:${color};font-size:12px" data-eid="${ev._base_id||ev.id}">${ev.title}</div>`
    }).join('')
    html+=`<div class="day-allday" data-date="${ds}">${adHtml||`<span style="font-size:12px;color:var(--text-dim)">all-day</span>`}</div>`

    // time grid
    html+=`<div style="flex:1;overflow:hidden;display:grid;grid-template-columns:50px 1fr">`
    // labels
    html+='<div style="position:relative;overflow:hidden">'
    for (let h=startH; h<endH; h++) {
      html+=`<div style="position:absolute;top:${(h-startH)*hpx}px;right:6px;font-size:12px;color:var(--text-dim);line-height:1">${h===startH?'':hourLabel(h)}</div>`
    }
    html+='</div>'
    // event column
    html+=`<div style="border-left:1px solid var(--line);position:relative;height:${totalH}px;overflow:hidden" data-date="${ds}">`
    for (let h=startH; h<endH; h++) {
      html+=`<div class="cal-hour-cell" style="position:absolute;top:${(h-startH)*hpx}px;left:0;right:0;height:${hpx}px;border-top:1px solid rgba(42,47,62,0.4)" data-date="${ds}" data-hour="${h}"></div>`
    }
    timedEvs.forEach(ev=>{
      const s=new Date(ev.start), e=new Date(ev.end)
      const top=(s.getHours()+s.getMinutes()/60-startH)*hpx
      const height=Math.max(20, ((e-s)/3600000)*hpx)
      if (top+height<0||top>totalH) return
      const color=ev.color||calColor(S.cals,ev.calendar_id)
      html+=`<div class="cal-week-evt" style="top:${top}px;height:${height}px;background:${dimColor(color,0.3)};border-left:3px solid ${color};color:${color}" data-eid="${ev._base_id||ev.id}">
  <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:var(--fs-chrome)">${ev.title}</div>
  ${height>28?`<div style="font-size:var(--fs-chrome);color:var(--text-dim)">${fmtTime12(s)} – ${fmtTime12(e)}</div>`:''}
</div>`
    })
    if (isToday(day)) {
      const nowF=new Date().getHours()+new Date().getMinutes()/60
      if (nowF>=startH&&nowF<=endH) html+=`<div class="cal-now-indicator" style="top:${(nowF-startH)*hpx}px"></div>`
    }
    html+='</div></div>'

    viewArea.innerHTML=html
    viewArea.style.flexDirection='column'
  }

  // ── mini calendar ─────────────────────────────────────────────────────────
  function renderMiniCal() {
    const d=S.miniDate
    const cells=monthGrid(d.getFullYear(), d.getMonth())
    const viewStr=fmtDate(S.viewDate)
    const evDates=new Set(S.events.map(ev=>(ev.start||'').slice(0,10)))

    let html=`<div class="mini-cal-header">
  <button class="mini-nav" data-mn="-1">‹</button>
  <span class="mini-cal-title">${MONTHS[d.getMonth()].slice(0,3)} ${d.getFullYear()}</span>
  <button class="mini-nav" data-mn="1">›</button>
</div>
<div class="mini-grid">
${DOW.map(x=>`<span class="mini-dow">${x[0]}</span>`).join('')}`

    cells.forEach(cell=>{
      const ds=fmtDate(cell)
      const cls=['mini-day',
        cell.getMonth()!==d.getMonth()?'mn-other':'',
        isToday(cell)?'mn-today':'',
        ds===viewStr&&cell.getMonth()===d.getMonth()?'mn-sel':'',
        evDates.has(ds)?'mn-has':'',
      ].filter(Boolean).join(' ')
      html+=`<span class="${cls}" data-date="${ds}">${cell.getDate()}</span>`
    })
    html+='</div>'
    miniDiv.innerHTML=html

    miniDiv.querySelectorAll('.mini-nav').forEach(b=>{
      b.addEventListener('click', e=>{
        e.stopPropagation()
        let m=S.miniDate.getMonth()+(+b.dataset.mn), y=S.miniDate.getFullYear()
        if (m<0){m=11;y--} else if (m>11){m=0;y++}
        S.miniDate=new Date(y,m,1); renderMiniCal()
      })
    })
    miniDiv.querySelectorAll('.mini-day:not(.mn-other)').forEach(sp=>{
      sp.addEventListener('click', ()=>{
        S.viewDate=new Date(sp.dataset.date+'T12:00')
        S.miniDate=new Date(S.viewDate.getFullYear(), S.viewDate.getMonth(), 1)
        render()
      })
    })
  }

  // ── calendar list ──────────────────────────────────────────────────────────
  function renderCalList() {
    calListDiv.innerHTML=`<div class="cal-list-label">Calendars</div>`+
      S.cals.map(cal=>{
        const vis=cal.visible!==false
        return `<div class="cal-item${vis?'':' mn-hidden'}" data-cid="${cal.id}">
  <div class="cal-check${vis?' cal-check-on':''}" style="border-color:${cal.color};background:${vis?cal.color:'transparent'}" data-cid="${cal.id}">${vis?'✓':''}</div>
  <div class="cal-item-name">${cal.name}</div>
  <button class="cal-edit-btn" data-cid="${cal.id}">✎</button>
</div>`
      }).join('')
  }

  // ── event modal helpers ────────────────────────────────────────────────────
  function setAlldayMode(on) {
    evtOverlay.querySelector('.ev-allday').checked=on
    evtOverlay.querySelector('.ev-timed-row').hidden=on
    evtOverlay.querySelector('.ev-allday-row').hidden=!on
  }

  function updateRecurUI(freq) {
    const opts=evtOverlay.querySelector('.cal-recur-opts')
    const daysW=evtOverlay.querySelector('.ev-days-wrap')
    const unit=evtOverlay.querySelector('.ev-recur-unit')
    opts.hidden=!freq
    if (!freq) return
    const units={daily:'days',weekly:'weeks',monthly:'months',yearly:'years'}
    unit.textContent=units[freq]||freq
    daysW.hidden=freq!=='weekly'
  }

  function openEventModal(evId=null, defaultDate=null, defaultHour=null) {
    S.editingEvId=evId
    const ev=evId?S.events.find(e=>e.id===evId):null
    evtOverlay.querySelector('.ev-modal-title-text').textContent=ev?'Edit Event':'New Event'
    evtOverlay.querySelector('.ev-delete').hidden=!ev

    const calSel=evtOverlay.querySelector('.ev-cal')
    calSel.innerHTML=S.cals.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')

    if (ev) {
      evtOverlay.querySelector('.ev-title').value    =ev.title||''
      calSel.value=ev.calendar_id||S.cals[0]?.id||''
      evtOverlay.querySelector('.ev-location').value =ev.location||''
      evtOverlay.querySelector('.ev-desc').value     =ev.description||''
      setAlldayMode(!!ev.all_day)
      if (ev.all_day) {
        evtOverlay.querySelector('.ev-start-date').value=(ev.start||'').slice(0,10)
        evtOverlay.querySelector('.ev-end-date').value  =(ev.end||ev.start||'').slice(0,10)
      } else {
        evtOverlay.querySelector('.ev-start').value=(ev.start||'').slice(0,16)
        evtOverlay.querySelector('.ev-end').value  =(ev.end||'').slice(0,16)
      }
      const r=ev.recurrence
      evtOverlay.querySelector('.ev-recur-freq').value=r?r.freq:''
      if (r) {
        evtOverlay.querySelector('.ev-recur-interval').value=r.interval||1
        evtOverlay.querySelector('.ev-recur-end').value=r.end||''
        if (r.freq==='weekly'&&r.days) {
          evtOverlay.querySelectorAll('.cal-day-chip').forEach(c=>{
            c.classList.toggle('cdchip-on', r.days.includes(parseInt(c.dataset.day)))
          })
        }
      }
      updateRecurUI(r?r.freq:'')
    } else {
      evtOverlay.querySelector('.ev-title').value    =''
      evtOverlay.querySelector('.ev-location').value =''
      evtOverlay.querySelector('.ev-desc').value     =''
      evtOverlay.querySelector('.ev-recur-freq').value=''
      evtOverlay.querySelector('.ev-recur-end').value =''
      evtOverlay.querySelector('.ev-recur-interval').value=1
      evtOverlay.querySelectorAll('.cal-day-chip').forEach(c=>c.classList.remove('cdchip-on'))
      updateRecurUI('')
      setAlldayMode(false)
      const base=defaultDate?new Date(defaultDate):new Date()
      if (defaultHour!==null) base.setHours(defaultHour,0,0,0)
      else { base.setMinutes(0,0,0); base.setHours(base.getHours()+1) }
      const endBase=new Date(base.getTime()+3600000)
      evtOverlay.querySelector('.ev-start').value=toLocalISO(base)
      evtOverlay.querySelector('.ev-end').value  =toLocalISO(endBase)
      evtOverlay.querySelector('.ev-start-date').value=fmtDate(base)
      evtOverlay.querySelector('.ev-end-date').value  =fmtDate(base)
    }

    evtOverlay.hidden=false
    setTimeout(()=>evtOverlay.querySelector('.ev-title').focus(), 50)
  }

  function saveEventFromModal() {
    const title=evtOverlay.querySelector('.ev-title').value.trim()
    if (!title) { evtOverlay.querySelector('.ev-title').focus(); return }

    const allDay=evtOverlay.querySelector('.ev-allday').checked
    let start, end
    if (allDay) {
      start=evtOverlay.querySelector('.ev-start-date').value
      end  =evtOverlay.querySelector('.ev-end-date').value||start
    } else {
      start=evtOverlay.querySelector('.ev-start').value
      end  =evtOverlay.querySelector('.ev-end').value
      if (!end||end<=start) end=toLocalISO(new Date(new Date(start).getTime()+3600000))
    }

    const freq=evtOverlay.querySelector('.ev-recur-freq').value
    let recurrence=null
    if (freq) {
      recurrence={ freq, interval:parseInt(evtOverlay.querySelector('.ev-recur-interval').value)||1,
                   end:evtOverlay.querySelector('.ev-recur-end').value||null }
      if (freq==='weekly') {
        recurrence.days=[...evtOverlay.querySelectorAll('.cal-day-chip.cdchip-on')].map(c=>parseInt(c.dataset.day))
        if (!recurrence.days.length) recurrence.days=[new Date(start).getDay()]
      }
    }

    const payload={
      id: S.editingEvId||makeId(),
      title, calendar_id:evtOverlay.querySelector('.ev-cal').value,
      start, end, all_day:allDay,
      description:evtOverlay.querySelector('.ev-desc').value,
      location:evtOverlay.querySelector('.ev-location').value,
      recurrence,
    }

    if (S.editingEvId) {
      const idx=S.events.findIndex(e=>e.id===S.editingEvId)
      if (idx>=0) S.events[idx]=payload; else S.events.push(payload)
    } else {
      S.events.push(payload)
    }
    saveEvts(S.events)
    evtOverlay.hidden=true; S.editingEvId=null
    render()
  }

  function deleteEvent(id) {
    S.events=S.events.filter(e=>e.id!==id)
    saveEvts(S.events)
    evtOverlay.hidden=true; S.editingEvId=null
    render()
  }

  // ── calendar editor modal helpers ─────────────────────────────────────────
  function openCalModal(calId=null) {
    S.editingCalId=calId
    const cal=calId?S.cals.find(c=>c.id===calId):null
    calOverlay.querySelector('.cal-editor-title').textContent=cal?'Edit Calendar':'New Calendar'
    calOverlay.querySelector('.cal-editor-delete').hidden=!cal||S.cals.length<=1
    calOverlay.querySelector('.cal-name-input').value=cal?cal.name:''
    calOverlay.querySelector('.cal-gcal-input').value=(cal&&cal.gcal_id)?cal.gcal_id:''
    const selColor=(cal&&cal.color)||SWATCHES[0]
    calOverlay.querySelector('.cal-swatches').innerHTML=SWATCHES.map(c=>
      `<div class="cal-swatch${c===selColor?' cal-swatch-sel':''}" style="background:${c}" data-color="${c}"></div>`
    ).join('')
    calOverlay.hidden=false
    setTimeout(()=>calOverlay.querySelector('.cal-name-input').focus(), 50)
  }

  function saveCalFromModal() {
    const name=calOverlay.querySelector('.cal-name-input').value.trim()
    if (!name) return
    const color=calOverlay.querySelector('.cal-swatch-sel')?.dataset?.color||SWATCHES[0]
    const gcal_id=calOverlay.querySelector('.cal-gcal-input').value.trim()||null
    if (S.editingCalId) {
      const idx=S.cals.findIndex(c=>c.id===S.editingCalId)
      if (idx>=0) S.cals[idx]={...S.cals[idx], name, color, gcal_id}
    } else {
      S.cals.push({id:makeId(), name, color, visible:true, gcal_id})
    }
    saveCals(S.cals)
    calOverlay.hidden=true; S.editingCalId=null
    render()
  }

  function deleteCalendar(calId) {
    S.cals=S.cals.filter(c=>c.id!==calId)
    S.events=S.events.filter(e=>e.calendar_id!==calId)
    saveCals(S.cals); saveEvts(S.events)
    calOverlay.hidden=true; S.editingCalId=null
    render()
  }

  // ── event delegation (scoped to card) ─────────────────────────────────────
  card.addEventListener('click', e=>{
    // close context menu if click is outside it
    if (!e.target.closest('.cal-ctx-menu')) hideCtx()

    // view tabs
    const tab=e.target.closest('.cal-view-tab')
    if (tab) { S.view=tab.dataset.view; render(); return }

    // nav
    const navBtn=e.target.closest('.cal-nav-btn')
    if (navBtn) { navigate(+navBtn.dataset.dir); return }
    if (e.target.closest('.cal-today-btn')) {
      S.viewDate=new Date(); S.miniDate=new Date(S.viewDate.getFullYear(),S.viewDate.getMonth(),1); render(); return
    }

    // new event
    if (e.target.closest('.cal-new-btn')) { openEventModal(); return }

    // click event chip → edit base event
    const chip=e.target.closest('[data-eid]')
    if (chip) { e.stopPropagation(); openEventModal(chip.dataset.eid); return }

    // click month cell → new event on that day
    const mCell=e.target.closest('.month-cell[data-date]')
    if (mCell&&!e.target.closest('[data-eid]')&&!e.target.closest('.evt-more')) {
      openEventModal(null, new Date(mCell.dataset.date+'T00:00:00')); return
    }

    // click hour cell → new event at that time
    const hCell=e.target.closest('.cal-hour-cell[data-hour]')
    if (hCell) {
      openEventModal(null, new Date(hCell.dataset.date+'T00:00:00'), parseInt(hCell.dataset.hour)); return
    }

    // click week date num → switch to day view
    const wdn=e.target.closest('.week-date-num[data-date]')
    if (wdn) { S.viewDate=new Date(wdn.dataset.date+'T12:00'); S.view='day'; buildHeader(); render(); return }

    // calendar visibility toggle
    const check=e.target.closest('.cal-check[data-cid]')
    if (check) {
      const cal=S.cals.find(c=>c.id===check.dataset.cid)
      if (cal) { cal.visible=!cal.visible; saveCals(S.cals); render() }
      return
    }

    // calendar edit button
    const editBtn=e.target.closest('.cal-edit-btn[data-cid]')
    if (editBtn) { openCalModal(editBtn.dataset.cid); return }

    // add calendar
    if (e.target.closest('.cal-add-cal-btn')) { openCalModal(); return }

    // event modal buttons
    if (e.target.closest('.ev-save'))   { saveEventFromModal(); return }
    if (e.target.closest('.ev-cancel')) { evtOverlay.hidden=true; S.editingEvId=null; return }
    if (e.target.closest('.ev-modal-x')){ evtOverlay.hidden=true; S.editingEvId=null; return }
    if (e.target.closest('.ev-delete')) { if (S.editingEvId) deleteEvent(S.editingEvId); return }
    if (e.target===evtOverlay)          { evtOverlay.hidden=true; S.editingEvId=null; return }

    // all-day checkbox
    const adChk=e.target.closest('.ev-allday')
    if (adChk) { setAlldayMode(adChk.checked); return }

    // calendar editor modal buttons
    if (e.target.closest('.cal-editor-save'))   { saveCalFromModal(); return }
    if (e.target.closest('.cal-editor-cancel')) { calOverlay.hidden=true; S.editingCalId=null; return }
    if (e.target.closest('.cal-editor-x'))      { calOverlay.hidden=true; S.editingCalId=null; return }
    if (e.target.closest('.cal-editor-delete')) {
      if (S.editingCalId) deleteCalendar(S.editingCalId); return
    }
    if (e.target===calOverlay) { calOverlay.hidden=true; S.editingCalId=null; return }

    // color swatches
    const swatch=e.target.closest('.cal-swatch')
    if (swatch) {
      calOverlay.querySelectorAll('.cal-swatch').forEach(s=>s.classList.remove('cal-swatch-sel'))
      swatch.classList.add('cal-swatch-sel'); return
    }

    // day chips (recurrence days)
    const dayChip=e.target.closest('.cal-day-chip')
    if (dayChip) { dayChip.classList.toggle('cdchip-on'); return }

    // context menu actions
    if (e.target.closest('.ctx-edit'))   { if (S.ctxEvId) openEventModal(S.ctxEvId); hideCtx(); return }
    if (e.target.closest('.ctx-delete')) { if (S.ctxEvId) deleteEvent(S.ctxEvId); hideCtx(); return }
  })

  // right-click → context menu
  card.addEventListener('contextmenu', e=>{
    const chip=e.target.closest('[data-eid]')
    if (!chip) return
    e.preventDefault()
    S.ctxEvId=chip.dataset.eid
    const r=body.getBoundingClientRect()
    ctxMenu.style.left=(e.clientX-r.left)+'px'
    ctxMenu.style.top =(e.clientY-r.top) +'px'
    ctxMenu.hidden=false
  })

  // recurrence freq select
  evtOverlay.querySelector('.ev-recur-freq').addEventListener('change', e=>updateRecurUI(e.target.value))

  // keyboard shortcuts (Escape + arrow nav)
  card.addEventListener('keydown', e=>{
    if (e.key==='Escape') {
      evtOverlay.hidden=true; calOverlay.hidden=true; hideCtx()
      S.editingEvId=null; S.editingCalId=null
    }
    if (!e.target.matches('input,textarea,select')) {
      if (e.key==='ArrowLeft')  navigate(-1)
      if (e.key==='ArrowRight') navigate(1)
    }
  })

  // ── boot ──────────────────────────────────────────────────────────────────
  buildHeader()
  render()
  // refresh now indicator every minute
  setInterval(()=>{ if (S.view!=='month') renderView() }, 60000)

  // ⚙️ gear → the data-dance (settings OR content): the kafka of exporting your own calendar → PA.
  if (window.wireCardSettings && window.DATA_DANCE) {
    window.wireCardSettings(card, panel => window.DATA_DANCE.render(panel, 'calendar'),
      { content: card.querySelector('.card-body'), title: 'connect your calendar' })
  }

  return card
}

})()
