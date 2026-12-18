// list.js — ROCKET BOOTS PART · THE LIST: one list of things, and the page's cards are written from it. Add a thing to the list
//   and a card appears; nobody copies a card by hand again.
// OWNS    window.fillList · [data-list]
// DIALS   none of its own: the cards sit in the kit's .grid, so --cols and --gap lay them out
// NEEDS   rocket-boots.css (the .grid)
// LINK    <script src="rocket-boots/list.js" defer></script>
// SHOWN   rocket-boots/list.html
// FROM    the portfolio's projects.js (the web class's final, 13 Dec 2026), which wrote eleven project cards and the reel from one
//         list. The tic-tac-toe lesson came first: JS builds the boxes, CSS paints them (buildGrid, in rocket-boots.js).
// THE CONVENTIONS: see the header of rocket-boots.css; the long form is make-codex.py.

// THE LESSONS IT CARRIES (each one from projects.js):
//   one list, in the order you want them shown
//   one small function that turns one thing into one card's HTML
//   one loop builds the whole string, and it is written into the page ONCE (writing inside the loop redraws the page every pass)
//   the links that matter stay written by hand in the HTML too, so they work even if this script never runs

// Turns one thing into one card. A thing is { name, line, href, img, alt }; only name is needed.
// The kit's own card: a picture, the name, a line, and a link that makes the whole card one target.
function listCard(thing) {
  let pic = '';
  if (thing.img) {
    pic = '<img src="' + thing.img + '" alt="' + (thing.alt || '') + '" loading="lazy">';
  }
  let line = '';
  if (thing.line) {
    line = '<p>' + thing.line + '</p>';
  }
  let name = thing.name;
  if (thing.href) {
    name = '<a href="' + thing.href + '">' + thing.name + '</a>';
  }
  return '<div class="card-box list-card">' + pic + '<h3>' + name + '</h3>' + line + '</div>';
}

// fillList("my-cards", things) writes one card per thing into the box with that id, in the kit's .grid.
// Pass your own function as the third piece to write a different card: fillList("reel", things, frameFor).
window.fillList = (id, things, make) => {
  const box = document.getElementById(id);
  if (!box) return null;
  box.classList.add('grid');
  const one = make || listCard;
  let all = '';
  for (let i = 0; i < things.length; i++) {
    all += one(things[i], i);
  }
  box.innerHTML = all;
  return box;
};

// No script needed at all: <div id="x" data-list='[{"name":"One"},{"name":"Two"}]'></div> fills itself from its own list.
document.querySelectorAll('[data-list]').forEach((box) => {
  try {
    if (!box.id) box.id = 'list-' + Math.random().toString(36).slice(2, 8);
    window.fillList(box.id, JSON.parse(box.dataset.list));
  } catch (_) {
    // a list that is not valid JSON leaves the box as the HTML wrote it
  }
});
