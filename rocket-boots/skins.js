// skins.js — ROCKET BOOTS PART · THE SKINS' one job: wear the picked skin, say which tier it is, swap the zoom berries, remember it
//   OWNS     window.setSkin(name) · window.skinTier(name) · .skin-pick buttons (data-skin-pick) · localStorage "toto_skin" · the "skinchange" event
//   DIALS    FANTASY (the skins with art and whimsy) · ZOOM_ICONS (which pair the eat me / drink me buttons wear per skin)
//   NEEDS    skins.css; a box with data-skin (or none, and the whole page wears it); zoom.css's .zoom-btn if the page has one
//   LINK     <script src="rocket-boots/skins.js" defer></script>
//   SHOWN    rocket-boots/skins.html
//   FROM     the 0z apps, copied: 0zweb/oz/shell/topbar.js (skinTier, applySkin, ZOOM_ICONS: "the size tells the story: strawberry big =
//            grow · blueberry small = shrink · Alice's cake · Alice's vial"; clean tiers get plain signs, no whimsy). Left out: the clock face,
//            the bot icons, the brain icon (they belong to the apps' cards).

;(function () {
  var FANTASY = { oz: 1, unicorn: 1 }
  var BASE = (document.currentScript && document.currentScript.src.replace(/skins\.js.*$/, '')) || ''
  var ZOOM_ICONS = {
    oz: ['img/zoom/strawberry.png', 'img/zoom/blueberry.png'],
    unicorn: ['img/zoom/cake.png', 'img/zoom/potion.png'],
    _: ['＋', '－']
  }

  window.skinTier = function (name) { return FANTASY[name] ? 'fantasy' : 'clean' }

  // the box that wears the skin: the first one marked data-skin, else the whole page
  function wearer() { return document.querySelector('[data-skin]:not(html)') || document.documentElement }

  function zoomIcons(name) {
    var pair = ZOOM_ICONS[name] || ZOOM_ICONS._
    document.querySelectorAll('.zoom-btn').forEach(function (b) {
      var i = b.dataset.eat === 'in' ? 0 : 1
      // a picture in the fantasy skins, a plain sign in the clean ones
      b.innerHTML = /\.png$/.test(pair[i]) ? '<img src="' + BASE + pair[i] + '" alt="">' : '<span aria-hidden="true" style="font-size:24px;font-weight:800">' + pair[i] + '</span>'
    })
  }

  window.setSkin = function (name) {
    var el = wearer()
    el.dataset.skin = name
    el.dataset.tier = window.skinTier(name)
    try { localStorage.setItem('toto_skin', name) } catch (_) {}
    zoomIcons(name)
    document.querySelectorAll('[data-skin-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.skinPick === name)) })
    window.dispatchEvent(new CustomEvent('skinchange', { detail: { skin: name, tier: window.skinTier(name) } }))
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-skin-pick]')
    if (b) window.setSkin(b.dataset.skinPick)
  })

  // first load: the remembered skin, else the one the page was written with, else oz
  var saved = null
  try { saved = localStorage.getItem('toto_skin') } catch (_) {}
  window.setSkin(saved || wearer().dataset.skin || 'oz')
})()
