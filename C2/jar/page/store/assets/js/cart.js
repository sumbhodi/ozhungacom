/*
  cart.js — localStorage cart, live badge
  API:
    OZ_CART.add(product)     — { id, name, price, img, qty? }
    OZ_CART.remove(id)
    OZ_CART.get()            — array
    OZ_CART.count()          — total item qty
    OZ_CART.clear()
  fires 'oz:cart' CustomEvent on every change
*/

;(function () {
  var KEY = 'oz_cart'

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || [] }
    catch (e) { return [] }
  }

  function save(items) {
    localStorage.setItem(KEY, JSON.stringify(items))
    _badge()
    window.dispatchEvent(new CustomEvent('oz:cart', { detail: { items: items } }))
  }

  function add(p) {
    var items = load()
    var ex = items.find(function (i) { return i.id === p.id })
    if (ex) { ex.qty = (ex.qty || 1) + (p.qty || 1) }
    else     { items.push(Object.assign({ qty: 1 }, p)) }
    save(items)
  }

  function remove(id) {
    save(load().filter(function (i) { return i.id !== id }))
  }

  function count() {
    return load().reduce(function (n, i) { return n + (i.qty || 1) }, 0)
  }

  function clear() { save([]) }

  function _badge() {
    var n = count()
    document.querySelectorAll('.ozn-cart-count')
      .forEach(function (el) { el.textContent = n || '0' })
  }

  // init badge on load
  document.addEventListener('DOMContentLoaded', _badge)
  _badge()

  window.OZ_CART = { add: add, remove: remove, get: load, count: count, clear: clear }
})()
