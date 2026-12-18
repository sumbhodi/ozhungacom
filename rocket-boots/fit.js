// fit.js — ROCKET BOOTS PART · THE FIT PAIR: every .fit line inside a .fitpair is sized to the pair's full width,
//   so two lines of different lengths line up edge to edge.
// OWNS    window.fitLines()
// NEEDS   ink.css (.fitpair, .fit)
// LINK    <script src="rocket-boots/fit.js" defer></script>
// SHOWN   rocket-boots/ink.html
// FROM    the Two Savants pitch, pass 15 (his: "size font so they line up width"). Plain script, no library.

// measure each line at 40px, then scale it so it fills the box (98%, so it never touches the edge)
window.fitLines = function () {
  document.querySelectorAll('.fitpair').forEach(function (box) {
    var w = box.clientWidth
    box.querySelectorAll('.fit').forEach(function (el) {
      el.style.fontSize = '40px'
      var r = w / el.getBoundingClientRect().width
      el.style.fontSize = (40 * r * 0.98) + 'px'
    })
  })
}

// on load and on every resize
window.addEventListener('load', window.fitLines)
window.addEventListener('resize', window.fitLines)
