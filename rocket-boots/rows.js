// rows.js — ROCKET BOOTS PART · THE ROWS' arrows: a ‹ and a › on a row that holds more than fits, each stepping it about a
//   screen's width. An arrow hides at its end of the row. NEEDS rows.css. Without this file the rows still scroll by swipe and Tab.
//   FROM the 0z theatre, 10 Dec 2026 (see rows.css).
(function () {
  document.querySelectorAll('.row').forEach(function (row) {
    var track = row.querySelector('.row-track');
    if (!track) return;
    var name = (row.querySelector('.row-title') || {}).textContent || 'this row';
    function arrow(dir) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'row-arrow ' + dir;
      b.textContent = dir === 'prev' ? '‹' : '›';
      b.setAttribute('aria-label', (dir === 'prev' ? 'back along ' : 'further along ') + name);
      b.addEventListener('click', function () {
        var step = Math.max(track.clientWidth * 0.85, 200);
        var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        track.scrollBy({ left: dir === 'prev' ? -step : step, behavior: smooth ? 'smooth' : 'auto' });
      });
      row.appendChild(b);
      return b;
    }
    var prev = arrow('prev'), next = arrow('next');
    function ends() {
      var max = track.scrollWidth - track.clientWidth;
      prev.hidden = track.scrollLeft < 8;
      next.hidden = track.scrollLeft > max - 8 || max < 8;
    }
    track.addEventListener('scroll', ends, { passive: true });
    window.addEventListener('resize', ends);
    ends();
  });
})();
