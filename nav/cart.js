// ════════════════════════════════════════════════════════════════════
//  cart.js — the shopping LIST (harvested from the jar store)
// ────────────────────────────────────────────────────────────────────
//  FOR HUMANS:
//    Ozhunga never charges you. this is a LIST — your picks, saved on
//    YOUR device (localStorage). when you're ready you take the list to
//    the real store (Etsy, going live) and buy there. add all you want;
//    it's just a wishlist that remembers.
//
//  FOR AI:
//    OZ_CART.add({id,name,price,img,href,qty?}) · .remove(id) · .get()
//    · .count() · .clear() · .openList() · .closeList()
//    fires 'oz:cart' on change; updates any .ozn-cart-count element.
//    NOTHING is ever sent anywhere — the list is local, like the weigh.
//    each item carries its own `href` (where to actually buy it) — swap
//    Printful → Etsy links there when the Etsy shop is live.
// ════════════════════════════════════════════════════════════════════

(function () {
  if (window.OZ_CART) return
  var KEY = 'oz_cart'

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch (e) { return [] } }
  function save(items) {
    localStorage.setItem(KEY, JSON.stringify(items))
    badge(); if (back && back.classList.contains('on')) renderList()
    window.dispatchEvent(new CustomEvent('oz:cart', { detail: { items: items } }))
  }
  function add(p) {
    var items = load(), ex = items.find(function (i) { return i.id === p.id })
    if (ex) ex.qty = (ex.qty || 1) + (p.qty || 1)
    else items.push(Object.assign({ qty: 1 }, p))
    save(items)
  }
  function remove(id) { save(load().filter(function (i) { return i.id !== id })) }
  function count() { return load().reduce(function (n, i) { return n + (i.qty || 1) }, 0) }
  function clear() { save([]) }
  function badge() { var n = count(); document.querySelectorAll('.ozn-cart-count').forEach(function (el) { el.textContent = n || '0' }) }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c] }) }
  function money(v) { var n = parseFloat(String(v).replace(/[^0-9.]/g, '')); return isNaN(n) ? '' : '$' + n.toFixed(2) }
  function lineTotal(items) { return items.reduce(function (t, i) { var n = parseFloat(String(i.price).replace(/[^0-9.]/g, '')); return t + (isNaN(n) ? 0 : n) * (i.qty || 1) }, 0) }

  // ── drawer ──
  var CSS = ''
    + '.ozc-back{position:fixed;inset:0;z-index:100001;display:none;background:rgba(12,16,26,.5);'
    +   'backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}'
    + '.ozc-back.on{display:block}'
    + '.ozc-drawer{position:absolute;top:0;right:0;height:100%;width:min(400px,92vw);background:#faf8f3;color:#211f1c;'
    +   'box-shadow:-24px 0 70px rgba(8,12,20,.5);display:flex;flex-direction:column;font-family:Georgia,serif;'
    +   'transform:translateX(100%);transition:transform .22s ease}'
    + '.ozc-back.on .ozc-drawer{transform:translateX(0)}'
    + '.ozc-head{display:flex;align-items:center;justify-content:space-between;padding:1.1rem 1.2rem;border-bottom:1px solid #e6dfd2}'
    + '.ozc-head b{font-family:Georgia,"Fraunces",serif;font-size:1.2rem}'
    + '.ozc-x{background:none;border:none;font-size:1.3rem;cursor:pointer;color:#8f887c}'
    + '.ozc-note{padding:.7rem 1.2rem;font-size:.76rem;color:#6a6288;background:#efeaff;line-height:1.45}'
    + '.ozc-items{flex:1;overflow-y:auto;padding:.4rem 1.2rem}'
    + '.ozc-empty{padding:2.5rem 1rem;text-align:center;color:#9a9080;font-style:italic}'
    + '.ozc-item{display:flex;gap:.7rem;padding:.75rem 0;border-bottom:1px solid #efe9dd;align-items:center}'
    + '.ozc-item img{width:52px;height:52px;object-fit:cover;border-radius:8px;background:#eee;flex-shrink:0}'
    + '.ozc-it{flex:1;min-width:0}'
    + '.ozc-name{font-size:.9rem;line-height:1.25;color:#211f1c}'
    + '.ozc-sub{font-size:.76rem;color:#8f887c;margin-top:.15rem}'
    + '.ozc-sub a{color:#6c5ce0;text-decoration:none}'
    + '.ozc-rm{background:none;border:none;color:#c0392b;cursor:pointer;font-size:.9rem;padding:.2rem .3rem}'
    + '.ozc-foot{padding:1rem 1.2rem;border-top:1px solid #e6dfd2}'
    + '.ozc-total{display:flex;justify-content:space-between;font-size:1rem;margin-bottom:.7rem}'
    + '.ozc-total b{font-family:Georgia,"Fraunces",serif}'
    + '.ozc-go{display:block;width:100%;padding:.75rem;border:none;border-radius:24px;background:#6c5ce0;color:#fff;'
    +   'font-family:inherit;font-size:.98rem;cursor:pointer;box-shadow:0 3px 0 #4d3fb0}'
    + '.ozc-go:active{transform:translateY(2px);box-shadow:0 1px 0 #4d3fb0}'
    + '.ozc-fine{margin-top:.6rem;font-size:.68rem;color:#9a9080;line-height:1.45;text-align:center}'
    + '.ozc-clear{background:none;border:none;color:#9a9080;font-size:.74rem;cursor:pointer;text-decoration:underline;margin-top:.5rem;display:block;margin-left:auto}'

  var HTML = ''
    + '<div class="ozc-back" id="ozc-back">'
    +   '<div class="ozc-drawer">'
    +     '<div class="ozc-head"><b>your list</b><button class="ozc-x" id="ozc-x" aria-label="close">✕</button></div>'
    +     '<div class="ozc-note">🔒 saved on <b>this device</b> — Ozhunga never charges you. it’s a list. take your picks to the real store when you’re ready.</div>'
    +     '<div class="ozc-items" id="ozc-items"></div>'
    +     '<div class="ozc-foot">'
    +       '<div class="ozc-total"><span>your picks</span><b id="ozc-total">$0.00</b></div>'
    +       '<button class="ozc-go" id="ozc-go">take my list to checkout →</button>'
    +       '<div class="ozc-fine">checkout opens your picks on Etsy — where you actually buy. your list stays yours either way.</div>'
    +       '<button class="ozc-clear" id="ozc-clear">clear the list</button>'
    +     '</div>'
    +   '</div>'
    + '</div>'

  var back
  function ensure() {
    if (back) return
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s)
    var w = document.createElement('div'); w.innerHTML = HTML; document.body.appendChild(w.firstChild)
    back = document.getElementById('ozc-back')
    back.addEventListener('click', function (e) { if (e.target === back) closeList() })
    document.getElementById('ozc-x').addEventListener('click', closeList)
    document.getElementById('ozc-clear').addEventListener('click', function () { if (confirm('clear your whole list?')) clear() })
    document.getElementById('ozc-go').addEventListener('click', function () {
      var items = load()
      if (!items.length) { closeList(); return }
      // Etsy is LIVE — open each pick's listing to buy it (Ozhunga never charges; the list stays yours)
      var opened = 0
      items.forEach(function (i) { if (i.href) { window.open(i.href, '_blank'); opened++ } })
      if (!opened) window.open('https://www.etsy.com/shop/studwei', '_blank')
    })
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeList() })
  }

  function renderList() {
    ensure()
    var items = load(), box = document.getElementById('ozc-items')
    if (!items.length) { box.innerHTML = '<div class="ozc-empty">your list is empty.<br>add a few things — it’s free to want.</div>' }
    else box.innerHTML = items.map(function (i) {
      return '<div class="ozc-item">'
        + (i.img ? '<img src="' + esc(i.img) + '" alt="">' : '')
        + '<div class="ozc-it"><div class="ozc-name">' + esc(i.name) + '</div>'
        +   '<div class="ozc-sub">' + money(i.price) + (i.qty > 1 ? ' × ' + i.qty : '')
        +     (i.href ? ' · <a href="' + esc(i.href) + '" target="_blank" rel="noopener">get it →</a>' : '') + '</div></div>'
        + '<button class="ozc-rm" data-id="' + esc(i.id) + '" title="remove">✕</button></div>'
    }).join('')
    box.querySelectorAll('.ozc-rm').forEach(function (b) { b.addEventListener('click', function () { remove(b.getAttribute('data-id')) }) })
    document.getElementById('ozc-total').textContent = '$' + lineTotal(items).toFixed(2)
  }

  function openList() { ensure(); renderList(); back.classList.add('on') }
  function closeList() { if (back) back.classList.remove('on') }

  document.addEventListener('DOMContentLoaded', badge); badge()
  window.OZ_CART = { add: add, remove: remove, get: load, count: count, clear: clear, openList: openList, closeList: closeList }
})()
