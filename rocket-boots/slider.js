// slider.js — ROCKET BOOTS PART · THE SLIDER's one job: keep the number beside each slider's name in step with it
//   OWNS     nothing global; reads every <output> whose for="" names a range
//   NEEDS    slider.css; the markup on rocket-boots/slider.html
//   LINK     <script src="rocket-boots/slider.js" defer></script>
//   FROM     written for the kit (the apps set their values from their own state)

// every output that names a range follows it; an optional data-unit is said after the number
document.querySelectorAll('output[for]').forEach(function (out) {
  var range = document.getElementById(out.htmlFor.value || out.getAttribute('for'))
  if (!range || range.type !== 'range') return
  // the number, plus its unit if the output asks for one
  function say() { out.textContent = range.value + (out.dataset.unit || '') }
  range.addEventListener('input', say)
  say()
})
