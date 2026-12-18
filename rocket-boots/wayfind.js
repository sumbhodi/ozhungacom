// wayfind.js — ROCKET BOOTS PART · EVERY DOOR SAYS IT IS A DOOR (see wayfind.css)
//   OWNS     on each .stage.wayfind: the sweep on arrival, the tags that hide while you scroll or drag and flash back when you stop, the
//            legend row (a crop of each door, made from the stage's own picture: no new images), and "n of N found", kept in the browser.
//   NEEDS    wayfind.css, stage.css; a .stage.wayfind with an img.art and a .hits of .hotspot links (each with a <span> tag and aria-label)
//   LINK     <script src="rocket-boots/wayfind.js" defer></script>
//   FROM     his rule, 10 Dec 2026 (IC design-rules.md, "Gamify Everything"). Copied conventions: the hotspot box (--x --y --w --h, percent
//            of the art) from stage.css; reduced motion means still, from hero.js and reveal.css.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.querySelectorAll('.stage.wayfind').forEach(function (stage) {
    var art = stage.querySelector('img.art')
    var spots = Array.prototype.slice.call(stage.querySelectorAll('.hits .hotspot'))
    if (!art || !spots.length) return
    function v(el, k) { return parseFloat(getComputedStyle(el).getPropertyValue(k)) || 0 }
    // (10 Dec, his, the theatre's front page: "no tags, just the pops on scroll") data-tags="off" keeps the tags hidden;
    // data-sweep="pop" makes the sweep PEEK each door's own reveal (the car pops, the doors open, the posters grow) instead of a glint
    var tagsOn = stage.getAttribute('data-tags') !== 'off'
    var popSweep = stage.getAttribute('data-sweep') === 'pop'
    var lastSweep = 0
    // (10 Dec, his: "no repeat … once, then gone, just art on both is good") data-repeat="off": one sweep on arrival — the tags show with
    //   it and then fade for good, the pops pop once — and nothing comes back on scroll. Hover and focus still show a tag (stage.css).
    var once = stage.getAttribute('data-repeat') === 'off'
    function inView() { var r = stage.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight }

    // THE SWEEP: left to right across the picture, one door after another
    var order = spots.slice().sort(function (a, b) { return v(a, '--x') - v(b, '--x') })
    function sweep(gap) {
      if (still) return
      if (popSweep) {
        if (Date.now() - lastSweep < 4000 || !inView()) return
        lastSweep = Date.now()
        order.forEach(function (s, i) {
          setTimeout(function () { s.classList.add('wf-peek'); setTimeout(function () { s.classList.remove('wf-peek') }, 650) }, i * 230)
        })
        return
      }
      order.forEach(function (s, i) {
        setTimeout(function () { s.classList.remove('wf-glint'); void s.offsetWidth; s.classList.add('wf-glint') }, i * (gap || 160))
      })
    }

    // THE TAGS: on; away while you scroll, wheel, drag or touch-move; back with a quick flash once you stop
    var idle = null
    function away() {
      stage.classList.remove('wf-on')
      clearTimeout(idle)
      idle = setTimeout(function () { if (tagsOn) stage.classList.add('wf-on'); sweep(70) }, 700)
    }
    // CORRECTION 10 Dec: this listened to 'scroll', which also fires when the browser nudges the page as pictures load, so the tags sat
    //   faded for the first seconds of every visit. Only what a PERSON does hides them now: the wheel, a swipe, a drag, the scroll keys.
    // window.addEventListener('scroll', away, { passive: true })   <- the first version, kept
    if (!once) window.addEventListener('wheel', away, { passive: true })
    if (!once) window.addEventListener('touchmove', away, { passive: true })
    if (!once) window.addEventListener('keydown', function (e) { if (/^(Arrow|Page|Home|End| $)/.test(e.key) || e.key === ' ') away() })
    if (!once) stage.addEventListener('wheel', away, { passive: true })
    if (!once) stage.addEventListener('touchmove', away, { passive: true })
    if (!once) stage.addEventListener('pointermove', function (e) { if (e.buttons) away() })

    // THE COUNT: which doors this browser has opened, per page
    var key = 'wf:' + location.pathname
    var found = {}
    try { found = JSON.parse(localStorage.getItem(key) || '{}') } catch (e) {}
    function mark(href) { found[href] = 1; try { localStorage.setItem(key, JSON.stringify(found)) } catch (e) {} }

    // THE LEGEND: a crop of each door's own spot, made with the picture as a background (sized so the spot fills the thumb)
    var legend = document.createElement('ul')
    legend.className = 'wf-legend'
    legend.setAttribute('aria-label', 'what you can open here')
    var picks = spots.map(function (s) {
      var x = v(s, '--x'), y = v(s, '--y'), w = v(s, '--w') || 10, h = v(s, '--h') || 10
      var artRatio = art.naturalWidth && art.naturalHeight ? art.naturalWidth / art.naturalHeight : 1.791
      var li = document.createElement('li')
      var a = document.createElement('a')
      a.className = 'wf-pick' + (found[s.getAttribute('href')] ? ' found' : '')
      a.href = s.getAttribute('href')
      a.setAttribute('aria-label', s.getAttribute('aria-label') || '')
      var i = document.createElement('i')
      i.style.backgroundImage = 'url("' + art.currentSrc + '")'
      i.style.backgroundSize = (100 / w * 100) + '% ' + (100 / h * 100) + '%'
      i.style.backgroundPosition = (w < 100 ? x / (100 - w) * 100 : 0) + '% ' + (h < 100 ? y / (100 - h) * 100 : 0) + '%'
      i.style.setProperty('--ar', (w * artRatio / h).toFixed(3))
      var t = (s.querySelector('span') || {}).textContent || ''
      a.appendChild(i)
      a.appendChild(document.createTextNode(t.replace(/[↗→]/g, '').trim()))
      a.addEventListener('click', function () { mark(a.getAttribute('href')) })
      li.appendChild(a); legend.appendChild(li)
      s.addEventListener('click', function () { mark(s.getAttribute('href')) })
      return a
    })
    var count = document.createElement('li')
    count.className = 'wf-count'
    count.setAttribute('aria-live', 'polite')
    function recount() {
      var n = spots.filter(function (s) { return found[s.getAttribute('href')] }).length
      count.textContent = n ? n + ' of ' + spots.length + ' found' : spots.length + ' things to find'
    }
    recount(); legend.appendChild(count)
    // on a phone the stage's words drop below the picture; the legend goes after the stage there (wayfind.css), over the art elsewhere
    // data-legend="off": the page already has its own legend (the beach's page nav, his: "we already had a legend"), so this row stays out
    if (stage.getAttribute('data-legend') !== 'off' && !popSweep) stage.appendChild(legend)

    function start() {
      if (tagsOn) stage.classList.add('wf-on')
      setTimeout(function () { sweep(160) }, 400)
      // once: the tags leave after the sweep and a few seconds to read them; then it is just the art
      if (once && tagsOn) setTimeout(function () { stage.classList.remove("wf-on") }, 400 + order.length * 160 + 1200)   // his: "staying too long" (was +3500)
    }
    // if (art.complete) start(); else art.addEventListener('load', start)   <- kept: before 13 Dec it always started on load
    // (13 Dec, his: "the walk of buttons needs to come after the fix up") a stage can open on its BEFORE picture (img.art.before, shown
    //   on a first visit, faded and removed by the page): the walk waits until that picture is gone, so the doors arrive with the fix.
    function ready() {
      var before = stage.querySelector('img.before:not([hidden])')
      if (!before) return start()
      // a beat after the ruin is gone (his, 13 Dec: "still starting before the fix finishes"), so the walk reads as the next thing
      var mo = new MutationObserver(function () { if (!before.isConnected) { mo.disconnect(); setTimeout(start, 900) } })
      mo.observe(before.parentNode, { childList: true })
    }
    if (art.complete) ready(); else art.addEventListener('load', ready)
  })
})()
