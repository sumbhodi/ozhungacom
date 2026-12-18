// calendar-logic.js — pure utility functions for the calendar card.
// localStorage helpers · date/time formatters · recurrence expansion · smart time-zoom.
// extracted from calendar.js (same split pattern as calendar-data.js).
// depends on: calendar-data.js (window.CAL_DATA) for seed defaults.

;(function () {
'use strict'

// ── localStorage ──────────────────────────────────────────────────────────────
function loadCals() { try { return JSON.parse(localStorage.getItem('toto_cal_cals')) || window.CAL_DATA.SEED_CALS } catch { return window.CAL_DATA.SEED_CALS } }
function loadEvts() { try { return JSON.parse(localStorage.getItem('toto_cal_evts')) || window.CAL_DATA.SEED_EVTS } catch { return window.CAL_DATA.SEED_EVTS } }
function saveCals(a) { try { localStorage.setItem('toto_cal_cals', JSON.stringify(a)) } catch {} }
function saveEvts(a) { try { localStorage.setItem('toto_cal_evts', JSON.stringify(a)) } catch {} }

// ── helpers ───────────────────────────────────────────────────────────────────
function pad(n)       { return String(n).padStart(2,'0') }
function fmtDate(d)   { return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()) }
function fmtTime(d)   { return pad(d.getHours())+':'+pad(d.getMinutes()) }
function toLocalISO(d){ return fmtDate(d)+'T'+fmtTime(d) }
function addDays(d,n) { const r=new Date(d); r.setDate(r.getDate()+n); return r }
function isToday(d)   { return new Date().toDateString()===d.toDateString() }
function todayIso()   { return fmtDate(new Date()) }
function makeId()     { return Date.now().toString(36)+Math.random().toString(36).slice(2,6) }
function fmtTime12(d) {
  let h=d.getHours(), m=d.getMinutes(), ap=h>=12?'pm':'am'
  h=h%12||12; return m?`${h}:${pad(m)}${ap}`:`${h}${ap}`
}
function calColor(cals, calId) {
  const c=cals.find(c=>c.id===calId); return (c&&c.color)||'#a78bfa'
}
function dimColor(hex, alpha=0.22) {
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16)
  return `rgba(${r},${g},${b},${alpha})`
}
function monthGrid(year, month) {
  const first=new Date(year,month,1)
  const cells=[]
  for (let i=-first.getDay(); i<42-first.getDay(); i++) cells.push(new Date(year,month,i+1))
  return cells
}
function weekStart(d) {
  const r=new Date(d); r.setDate(r.getDate()-r.getDay()); r.setHours(0,0,0,0); return r
}
function hourLabel(h) {
  if (h===0) return '12am'; if (h===12) return '12pm'
  return h<12?`${h}am`:`${h-12}pm`
}

// ── recurrence expansion (faithful port from source) ──────────────────────────
function expandEvent(ev, rangeStart, rangeEnd) {
  if (!ev.recurrence) return [ev]
  const { freq, interval=1, days=[], end } = ev.recurrence
  const endDate = end ? new Date(end+'T23:59:59') : rangeEnd
  const evStart = new Date(ev.start)
  const evEnd   = new Date(ev.end)
  const dur     = evEnd - evStart
  const result  = []
  let cur=new Date(evStart), safety=0

  while (cur<=endDate && cur<=rangeEnd && safety++<2000) {
    if (cur>=rangeStart) {
      if (freq!=='weekly' || days.length===0 || days.includes(cur.getDay())) {
        result.push({ ...ev,
          id:       ev.id+'_'+fmtDate(cur),
          _base_id: ev.id,
          start:    toLocalISO(cur),
          end:      toLocalISO(new Date(cur.getTime()+dur)),
          _recurring: true,
        })
      }
    }
    if      (freq==='daily')   cur=addDays(cur,interval)
    else if (freq==='weekly')  cur=addDays(cur,1)       // step 1 day; filter by days[]
    else if (freq==='monthly') { cur=new Date(cur); cur.setMonth(cur.getMonth()+interval) }
    else if (freq==='yearly')  { cur=new Date(cur); cur.setFullYear(cur.getFullYear()+interval) }
    else break
  }
  return result
}

function eventsForRange(cals, events, rangeStart, rangeEnd) {
  const visible=new Set(cals.filter(c=>c.visible!==false).map(c=>c.id))
  const result=[]
  for (const ev of events) {
    if (!visible.has(ev.calendar_id)) continue
    if (ev.recurrence) {
      result.push(...expandEvent(ev, rangeStart, rangeEnd))
    } else {
      const s=ev.all_day?new Date(ev.start+'T00:00:00'):new Date(ev.start)
      const e=ev.all_day?new Date((ev.end||ev.start)+'T23:59:59'):new Date(ev.end)
      if (s<=rangeEnd && e>=rangeStart) result.push(ev)
    }
  }
  return result
}

// ── smart time zoom (faithful port from source) ───────────────────────────────
function timeRange(timedEvs) {
  if (!timedEvs.length) {
    const now=new Date().getHours(); return [Math.max(0,now-1), Math.min(24,now+11)]
  }
  let min=24, max=0
  timedEvs.forEach(ev=>{
    const s=new Date(ev.start), e=new Date(ev.end)
    min=Math.min(min, s.getHours()+s.getMinutes()/60)
    max=Math.max(max, e.getHours()+e.getMinutes()/60)
  })
  const nowH=new Date().getHours()+new Date().getMinutes()/60
  if (timedEvs.some(ev=>isToday(new Date(ev.start)))) { min=Math.min(min,nowH); max=Math.max(max,nowH) }
  min=Math.max(0,  Math.floor(min)-1)
  max=Math.min(24, Math.ceil(max) +1)
  if (max-min<8) { const mid=(min+max)/2; min=Math.max(0,Math.round(mid-4)); max=Math.min(24,min+8) }
  return [min, max]
}

// ── export ────────────────────────────────────────────────────────────────────
window.CAL_LOGIC = {
  loadCals, loadEvts, saveCals, saveEvts,
  pad, fmtDate, fmtTime, toLocalISO, addDays, isToday, todayIso, makeId,
  fmtTime12, calColor, dimColor, monthGrid, weekStart, hourLabel,
  expandEvent, eventsForRange, timeRange,
}

})()
