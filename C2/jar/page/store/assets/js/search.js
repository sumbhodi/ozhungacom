/*
  search.js — client-side product search
  depends: products.json loaded into OZ_SEARCH.db
  API:
    OZ_SEARCH.query(str)  → array of matching products
    OZ_SEARCH.open()      — show overlay
    OZ_SEARCH.close()     — hide overlay
  auto-wires to .ozn-search-input and #oz-search-overlay if present
*/

;(function () {
  var db = []
  var overlay, list, input

  // load product db
  fetch('assets/data/products.json')
    .then(function (r) { return r.json() })
    .then(function (d) { db = d; _wire() })
    .catch(function () {})

  function query(str) {
    if (!str || str.length < 2) return []
    var q = str.toLowerCase()
    return db.filter(function (p) {
      return p.name.toLowerCase().includes(q)
          || (p.tags || []).some(function (t) { return t.includes(q) })
          || p.shop.includes(q)
    })
  }

  function _render(results) {
    if (!list) return
    if (!results.length) {
      list.innerHTML = '<div class="oz-sr-empty">No results. The void is vast.</div>'
      return
    }
    list.innerHTML = results.slice(0, 12).map(function (p) {
      return '<a class="oz-sr-item" href="' + p.page + '">'
           + '<img src="' + p.img + '" onerror="this.style.display=\'none\'">'
           + '<div>'
           + '<div class="oz-sr-name">' + p.name + '</div>'
           + '<div class="oz-sr-price">' + (p.price ? '$' + p.price.toFixed(2) : 'Free') + '</div>'
           + '</div>'
           + '</a>'
    }).join('')
  }

  function open() {
    if (!overlay) _buildOverlay()
    overlay.classList.add('open')
    if (input) input.focus()
  }

  function close() {
    if (overlay) overlay.classList.remove('open')
  }

  function _buildOverlay() {
    overlay = document.createElement('div')
    overlay.id = 'oz-search-overlay'
    overlay.innerHTML = [
      '<div id="oz-sr-box">',
      '  <input id="oz-sr-input" placeholder="Search Ozhunga..." autocomplete="off">',
      '  <button id="oz-sr-close">✕</button>',
      '  <div id="oz-sr-list"></div>',
      '</div>'
    ].join('')

    var style = document.createElement('style')
    style.textContent = [
      '#oz-search-overlay{display:none;position:fixed;inset:0;z-index:9999;',
        'background:rgba(0,0,0,0.75);align-items:flex-start;justify-content:center;}',
      '#oz-search-overlay.open{display:flex;}',
      '#oz-sr-box{background:#111;margin-top:80px;border-radius:8px;',
        'width:min(640px,92vw);max-height:70vh;display:flex;flex-direction:column;',
        'overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,0.6);}',
      '#oz-sr-input{background:#1a1a1a;border:none;border-bottom:1px solid #222;',
        'color:#f0ead8;font-size:1.1rem;padding:1rem 3rem 1rem 1.2rem;width:100%;outline:none;}',
      '#oz-sr-close{position:absolute;top:88px;right:calc(50% - min(320px,46vw) + 8px);',
        'background:none;border:none;color:#777;font-size:1.2rem;cursor:pointer;padding:0.5rem;}',
      '#oz-sr-list{overflow-y:auto;padding:0.5rem;}',
      '.oz-sr-item{display:flex;gap:0.75rem;align-items:center;padding:0.6rem 0.75rem;',
        'text-decoration:none;color:#f0ead8;border-radius:4px;transition:background 0.1s;}',
      '.oz-sr-item:hover{background:#1a1a1a;}',
      '.oz-sr-item img{width:44px;height:44px;object-fit:contain;',
        'background:#0a0a0a;border-radius:4px;flex-shrink:0;}',
      '.oz-sr-name{font-size:0.9rem;margin-bottom:0.2rem;}',
      '.oz-sr-price{font-size:0.8rem;color:#c8a84b;}',
      '.oz-sr-empty{padding:1.5rem;text-align:center;color:#555;font-style:italic;}'
    ].join('')
    document.head.appendChild(style)
    document.body.appendChild(overlay)

    input = overlay.querySelector('#oz-sr-input')
    list  = overlay.querySelector('#oz-sr-list')

    input.addEventListener('input', function () {
      _render(query(input.value))
    })
    overlay.querySelector('#oz-sr-close').addEventListener('click', close)
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close()
    })
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close()
    })
  }

  function _wire() {
    // wire any existing search inputs in nav
    document.querySelectorAll('.ozn-search-input').forEach(function (el) {
      el.addEventListener('focus', open)
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') open()
      })
    })
  }

  window.OZ_SEARCH = { query: query, open: open, close: close }
})()
