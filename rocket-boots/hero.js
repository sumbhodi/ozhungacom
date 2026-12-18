// hero.js — ROCKET BOOTS PART · THE HERO's turns: with two shows or more, one shows at a time, a dot for each, a pause button.
//   NEEDS hero.css. One show needs no script at all.
//   It never moves on its own when the visitor asks for less motion, and it stops while a pointer or the keyboard is inside it,
//   so nobody has the words pulled away while reading them.
//   FROM the 0z theatre, 10 Dec 2026 (see hero.css).
(function () {
  document.querySelectorAll('.hero').forEach(function (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
    if (slides.length < 2) { if (slides[0]) slides[0].classList.add('on'); return; }
    var now = 0, timer = null, paused = false;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var every = +(hero.getAttribute('data-every') || 8000);

    // the dots, one per show, named by the show's title, and the pause
    var bar = document.createElement('div');
    bar.className = 'hero-dots';
    var dots = slides.map(function (s, i) {
      var b = document.createElement('button');
      var t = s.querySelector('.hero-title');
      b.type = 'button';
      b.setAttribute('aria-label', 'show ' + (t ? t.textContent : i + 1));
      b.innerHTML = '<span></span>';
      b.addEventListener('click', function () { show(i); });
      bar.appendChild(b);
      return b;
    });
    // CORRECTION 10 Dec, theirs: "the hero needs the arrows, to scroll faster if wanted". A prev and a next, either side of the
    // dots: a click goes to the next show at once, and the clock starts over so the next turn does not come a second later
    function arrow(dir, label, glyph) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hero-arrow ' + (dir < 0 ? 'prev' : 'next');
      b.setAttribute('aria-label', label); b.textContent = glyph;
      b.addEventListener('click', function () { show(now + dir); if (!paused) setPaused(false); });
      return b;
    }
    // CORRECTION 10 Dec, theirs: "buttons on main hero, up, on sides of pic, can autohide, we have them on ozhunga". So they
    // left the dots bar and sit on the picture's two edges, the shape COPIED from ozhunga.com/B1/page/index.html (.hero-arrow:
    // a tall tab on each edge, centred). hero.css fades them in when a pointer or the keyboard is in the hero.
    hero.appendChild(arrow(-1, 'the show before', '❮'));
    hero.appendChild(arrow(1, 'the next show', '❯'));
    var pause = document.createElement('button');
    pause.type = 'button';
    pause.className = 'hero-pause';
    bar.appendChild(pause);
    hero.appendChild(bar);

    function show(i) {
      slides[now].classList.remove('on');
      slides[now].setAttribute('aria-hidden', 'true');
      now = (i + slides.length) % slides.length;
      slides[now].classList.add('on');
      slides[now].removeAttribute('aria-hidden');
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === now ? 'true' : 'false'); });
    }
    function setPaused(p) {
      paused = p;
      pause.textContent = p ? '▶' : '❚❚';
      pause.setAttribute('aria-label', p ? 'play the shows' : 'pause the shows');
      clearInterval(timer);
      if (!p) timer = setInterval(function () { show(now + 1); }, every);
    }
    pause.addEventListener('click', function () { setPaused(!paused); });
    // hold still while someone is reading or tabbing inside it
    ['mouseenter', 'focusin'].forEach(function (e) { hero.addEventListener(e, function () { clearInterval(timer); }); });
    ['mouseleave', 'focusout'].forEach(function (e) { hero.addEventListener(e, function () { if (!paused) setPaused(false); }); });

    slides.forEach(function (s, k) { if (k) s.setAttribute('aria-hidden', 'true'); });
    show(0);
    setPaused(still);
  });
})();
