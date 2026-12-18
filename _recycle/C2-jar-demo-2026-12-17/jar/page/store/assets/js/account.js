/*
  account.js — localStorage account stub
  no server. name + prefs only. real auth someday.
  API:
    OZ_ACCT.get()           → { name, email, joined }
    OZ_ACCT.set(obj)        — merge + save
    OZ_ACCT.clear()
    OZ_ACCT.isLoggedIn()    → bool (has name)
  fires 'oz:account' CustomEvent on change
*/

;(function () {
  var KEY = 'oz_account'

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {} }
    catch (e) { return {} }
  }

  function save(obj) {
    localStorage.setItem(KEY, JSON.stringify(obj))
    window.dispatchEvent(new CustomEvent('oz:account', { detail: obj }))
  }

  function set(obj) { save(Object.assign(load(), obj)) }
  function clear()  { localStorage.removeItem(KEY); save({}) }
  function isLoggedIn() { return !!(load().name) }

  // seed defaults if empty
  if (!load().name) {
    save({ name: 'Jaims', joined: Date.now() })
  }

  window.OZ_ACCT = { get: load, set: set, clear: clear, isLoggedIn: isLoggedIn }
})()
