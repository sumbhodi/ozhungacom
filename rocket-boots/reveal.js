// reveal.js — ROCKET BOOTS PART · THE REVEAL's two steps, for every .hotspot inside a .hits on the page.
//   Step one, REVEAL: pointing at it (the CSS does that alone), focusing it, one click, or one tap → .is-open.
//   Step two, GO: a double click, a second tap or click on a spot already open, or Enter → its href.
//   A MOUSE skips step one (13 Dec): pointing already revealed it, so one click goes. Touch keeps both steps.
//   One spot is open at a time; a tap or click anywhere else closes it; Escape closes it.
//   NEEDS reveal.css and stage.css. FROM the 0z theatre, 10 Dec 2026 (see reveal.css).
(function () {
  var spots = Array.prototype.slice.call(document.querySelectorAll('.hits .hotspot'));
  if (!spots.length) return;
  var open = null;

  function close() { if (open) { open.classList.remove('is-open'); open.setAttribute('aria-expanded', 'false'); open = null; } }
  function reveal(s) { if (open === s) return; close(); open = s; s.classList.add('is-open'); s.setAttribute('aria-expanded', 'true'); }
  // function go(s) { if (s.href) window.location.assign(s.href); }   <- kept: before 13 Dec every door opened in this tab
  // (13 Dec, his: "open link outs in a new tab") a door marked target="_blank" opens in a new tab; the rest stay in this one
  function go(s) { if (!s.href) return; if (s.target === '_blank') window.open(s.href, '_blank', 'noopener'); else window.location.assign(s.href); }

  spots.forEach(function (s) {
    s.setAttribute('aria-expanded', 'false');
    // the screen reader hears how it works once, after the name
    if (!s.getAttribute('aria-describedby')) {
      var hint = document.getElementById('reveal-hint');
      if (!hint) {
        hint = document.createElement('span');
        hint.id = 'reveal-hint';
        hint.hidden = true;
        hint.textContent = 'Press Enter to go there.';
        document.body.appendChild(hint);
      }
      s.setAttribute('aria-describedby', 'reveal-hint');
    }
    // a click on a closed spot only opens it; a click on the open one goes
    // (13 Dec, his: "click once to expand for phone or tablet, on touch screens, but on desk if hovered … one click to link")
    //   a MOUSE has already revealed the spot by pointing at it (the CSS hover), so its one click goes; a finger or a pen gets the
    //   two steps, since a touch screen has no hover to show what the door is first
    s.addEventListener('click', function (e) {
      e.preventDefault();
      if (open === s || s._mouse) go(s); else reveal(s);
    });
    s.addEventListener('dblclick', function (e) { e.preventDefault(); go(s); });
    // focus reveals only when it comes from the KEYBOARD: a mouse or finger focuses the link on the way to its click, and that
    // click must stay step one, not become step two
    s.addEventListener('pointerdown', function (e) { s._pointing = true; s._mouse = e.pointerType === 'mouse'; setTimeout(function () { s._pointing = false; }, 600); });
    s.addEventListener('focus', function () { if (!s._pointing) reveal(s); });
    s.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); go(s); }
      if (e.key === 'Escape') { close(); s.blur(); }
    });
  });
  document.addEventListener('click', function (e) { if (open && !open.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
