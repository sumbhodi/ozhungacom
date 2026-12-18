// screen.js — ROCKET BOOTS PART · THE SCREEN HERO: a theatre picture whose screen plays the trailers, then the whole film
//   OWNS     the .screenhero's three ways to watch: (1) IN THE PICTURE, the trailer on the theatre's own small screen; (2) BORDER MODE
//            (.is-player), the full film with only the theatre's edge and the page's top bar around it; (3) FULL SCREEN (⛶), the browser's.
//            And: a still first, ❮ ❯ between films, 🔊, ✕ and Escape out, the program cards under the hero.
//   NEEDS    screen.css; the markup in screen.html: one .screenhero with data-under (the top bar to keep, a CSS selector) and its
//            program, an <ol class="sh-films"> of <li> each carrying data-title data-poster data-trailer data-trailer-small data-film.
//   LINK     <script src="rocket-boots/screen.js" defer></script>
//   SHOWN    rocket-boots/screen.html
//   FROM     the 0z theatre's screening room, 10 Dec 2026, his words: "a still of trailer opening, tap to play trailer, tap again or
//            buttons like play bar to watch full movie". Copied conventions: one show at a time with ❮ ❯ from hero.js; focus goes in on
//            open and lands back where you were on close, Escape closes, from viewer.js (itself from his paper's viewer). The play bar is
//            the browser's own <video controls>, as 0zweb/oz/cards/scroll/scroll.js plays its big video.
//   DATA     memory honor-data-saving: nothing plays or preloads until asked (preload="none"). Data Saver, a slow connection or a small
//            screen gets the 640×360 trailer. Never guess who someone is from their device; only how much they asked for.
(function () {
  document.querySelectorAll('.screenhero').forEach(function (hero) {
    var items = Array.prototype.slice.call(hero.querySelectorAll('.sh-films > li'))
    if (!items.length) return
    var $ = function (s) { return hero.querySelector(s) }
    var stage = $('.sh-stage'), frame = $('.sh-frame'), still = $('.sh-still'), video = $('.sh-video'), tap = $('.sh-tap'), cue = $('.sh-cue')
    var sound = $('.sh-sound'), now = 0, last = null
    // (10 Dec, theirs: "a way to turn sound on for trailers, a mute button on autohide") — on the little screen itself, made here so
    // the page's markup does not change; it shows only while a trailer plays, and hides like the arrows until a pointer or focus comes
    var mute = document.createElement('button')
    mute.type = 'button'; mute.className = 'sh-mute'
    $('.sh-screen').appendChild(mute)

    // how much to send: the small copy on Data Saver, a slow line, or a small screen
    var c = navigator.connection || {}
    var light = !!c.saveData || /(^|-)2g|3g/.test(c.effectiveType || '') || window.matchMedia('(max-width: 700px)').matches

    function d(k) { return items[now].getAttribute('data-' + k) || '' }
    // the words hide on a small screen (the pill would not fit in the painted screen); the button's own label still says it
    function setCue(t) { cue.innerHTML = '<span aria-hidden="true">▶</span><span class="sh-cue-words"> ' + t + '</span>' }

    // a film is chosen: show its still, stop anything playing, fill the bar
    function pick(i) {
      now = (i + items.length) % items.length
      stopVideo()
      still.src = d('poster'); still.alt = ''
      $('.sh-title').textContent = d('title')
      $('.sh-line').textContent = d('line')
      $('.sh-made').textContent = d('made')
      // (10 Dec, theirs: "we need a watch it on YouTube link") every .sh-yt follows the film: the bar's and border mode's
      hero.querySelectorAll('.sh-yt').forEach(function (yt) { yt.hidden = !d('youtube'); if (d('youtube')) yt.href = d('youtube') })
      items.forEach(function (li, k) { li.setAttribute('aria-current', k === now ? 'true' : 'false') })
      hero.setAttribute('data-state', 'still')
      setCue('Play the trailer')
      tap.setAttribute('aria-label', 'play the trailer: ' + d('title'))
    }
    function stopVideo() {
      video.pause(); video.removeAttribute('src'); video.controls = false; video.load()
    }

    // TAP ONE: the trailer, on the little screen, sound off until 🔊 (his: "sound off by default but you can turn it on")
    function trailer() {
      video.controls = false; video.loop = false; video.muted = true
      video.src = light ? (d('trailer-small') || d('trailer')) : d('trailer')
      video.play().catch(function () {})
      hero.setAttribute('data-state', 'trailer')
      setCue('Watch the full film')
      tap.setAttribute('aria-label', 'watch the full film: ' + d('title'))
      showSound()
    }
    // TAP TWO: the whole film, in border mode, with sound (pressing play is asking for it) and the browser's play bar
    function film() {
      enterPlayer()
      video.src = d('film'); video.muted = false; video.controls = true; video.loop = false
      hero.setAttribute('data-state', 'film')
      video.play().catch(function () {})
      showSound()
    }
    function showSound() {
      mute.textContent = video.muted ? '🔇' : '🔊'
      mute.setAttribute('aria-label', video.muted ? 'turn the sound on' : 'turn the sound off')
      mute.setAttribute('aria-pressed', video.muted ? 'false' : 'true')
      if (!sound) return
      sound.textContent = video.muted ? '🔇 Sound off' : '🔊 Sound on'
      sound.setAttribute('aria-pressed', video.muted ? 'false' : 'true')
    }

    // BORDER MODE: grow the picture until its screen fills the window, keeping the top bar (data-under) and the theatre's edge
    function place() {
      var bar = document.querySelector(hero.getAttribute('data-under') || 'nothing')
      var top = bar ? bar.getBoundingClientRect().height : 0
      var aw = window.innerWidth, ah = window.innerHeight - top
      var cs = getComputedStyle(hero), art = parseFloat(cs.getPropertyValue('--art')) || 1.7917
      var sx = parseFloat(cs.getPropertyValue('--sx')) / 100, sy = parseFloat(cs.getPropertyValue('--sy')) / 100
      var sw = parseFloat(cs.getPropertyValue('--sw')) / 100, sh = parseFloat(cs.getPropertyValue('--sh')) / 100
      // the frame's width F: the screen (sw·F wide, sh·F/art tall) takes up to 94% of the width or 90% of the height
      var F = Math.min(aw * 0.94 / sw, ah * 0.9 * art / sh)
      hero.style.setProperty('--top', top + 'px')
      hero.style.setProperty('--fw', F + 'px')
      hero.style.setProperty('--fx', (aw / 2 - (sx + sw / 2) * F) + 'px')
      hero.style.setProperty('--fy', (ah / 2 - (sy + sh / 2) * F / art) + 'px')
    }
    function enterPlayer() {
      if (hero.classList.contains('is-player')) return
      last = document.activeElement
      place()
      hero.classList.add('is-player')
      document.body.style.overflow = 'hidden'
      window.addEventListener('resize', place)
      $('.sh-close').focus()
    }
    function exitPlayer() {
      if (!hero.classList.contains('is-player')) return
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {})
      hero.classList.remove('is-player')
      document.body.style.overflow = ''
      window.removeEventListener('resize', place)
      pick(now)
      if (last && last.focus) last.focus()
    }
    // FULL SCREEN: the browser's own; on an iPhone only the video can go full screen, so it does
    function full() {
      var el = stage
      if (el.requestFullscreen) el.requestFullscreen().catch(function () {})
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen()
    }

    tap.addEventListener('click', function () { hero.getAttribute('data-state') === 'trailer' ? film() : trailer() })
    $('.sh-play-trailer').addEventListener('click', trailer)
    $('.sh-play-film').addEventListener('click', film)
    $('.sh-prev').addEventListener('click', function () { pick(now - 1) })
    $('.sh-next').addEventListener('click', function () { pick(now + 1) })
    $('.sh-close').addEventListener('click', exitPlayer)
    $('.sh-full').addEventListener('click', full)
    // leaving for YouTube from border mode pauses the film here, so two copies never play at once
    hero.querySelectorAll('.sh-tools .sh-yt').forEach(function (a) { a.addEventListener('click', function () { video.pause() }) })
    mute.addEventListener('click', function (e) { e.stopPropagation(); video.muted = !video.muted; showSound() })
    if (sound) sound.addEventListener('click', function () { video.muted = !video.muted; showSound() })
    video.addEventListener('ended', function () { if (hero.getAttribute('data-state') === 'trailer') { pick(now); setCue('Play it again') } })
    hero.addEventListener('keydown', function (e) { if (e.key === 'Escape') exitPlayer() })
    // the program: a card picks its film into the hero (its own links still go straight to the film and to YouTube)
    items.forEach(function (li, k) {
      var b = li.querySelector('.sh-pick')
      if (b) b.addEventListener('click', function () { pick(k); hero.scrollIntoView({ behavior: 'smooth', block: 'start' }) })
    })
    // (10 Dec) ?film=<name> opens the screening room on that film (the marquee's film posters link here); the name is matched
    //   against each program card's film file, so "theMakingOf3" finds films/theMakingOf3-AI.mp4
    var want = new URLSearchParams(location.search).get('film')
    var start = 0
    if (want) items.forEach(function (li, k) { if ((li.getAttribute('data-film') || '').indexOf(want) !== -1) start = k })
    pick(start)
  })
})()
