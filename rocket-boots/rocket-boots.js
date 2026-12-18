// rocket-boots.js — ROCKET BOOTS · THE KIT'S SCRIPT: the zoom dial, the turn, the grid builder, the ☰ mode picker
// OWNS    window.setZoom · window.turn · window.buildGrid · [data-zoom] buttons · #mode-toggle / #mode-menu · localStorage "zoom" "mode"
// NEEDS   rocket-boots.css
// LINK    <script src="rocket-boots/rocket-boots.js" defer></script>
// SHOWN   rocket-boots/index.html · rocket-boots/codex.html
// FROM    the web class, built step by step (the STEP numbers below are the class's order)
// THE CONVENTIONS: see the header of rocket-boots.css; the long form is make-codex.py.

// Sets the CSS zoom variable and saves to localStorage
window.setZoom = (n) => {
  const zoom = Math.min(Math.max(n, 0.75), 2);
  document.documentElement.style.setProperty('--zoom', zoom);
  localStorage.setItem('zoom', zoom);
};
// Loads saved zoom on startup
const savedZoom = localStorage.getItem('zoom');
if (savedZoom) window.setZoom(parseFloat(savedZoom));
// Handles button clicks for zoom adjustment
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-zoom]');
  if (!target) return;
  const action = target.dataset.zoom;
  if (action === 'in') window.setZoom(parseFloat(document.documentElement.style.getPropertyValue('--zoom') || 1) + 0.1);
  if (action === 'out') window.setZoom(parseFloat(document.documentElement.style.getPropertyValue('--zoom') || 1) - 0.1);
  if (action === 'reset') window.setZoom(1);
});


// THE TURN: whose move it is. 0 is the first player; every new round starts back at 0
// (TTT's lesson: without the reset, whoever moved last goes first next game)
window.turn = {
  who: 0,
  players: 2,
  // the next player's number, wrapping back to 0 after the last one
  pass() { this.who = (this.who + 1) % this.players; return this.who; },
  // a fresh round: player one goes first
  reset() { this.who = 0; }
};

// THE GRID: JS builds the boxes, CSS paints them (TTT's lesson)
// buildGrid("game-board", 3, 3, (cell, i) => { ... }) fills the box with rows × cols cells;
// each cell gets data-cell="0", "1", ... and the function runs when it is clicked
window.buildGrid = (id, rows, cols, onPick) => {
  const board = document.getElementById(id);
  board.classList.add('board');
  // the CSS reads this dial for how many columns to draw
  board.style.setProperty('--board-cols', cols);
  board.innerHTML = '';
  for (let i = 0; i < rows * cols; i++) {
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.dataset.cell = i;
    // a cell can be picked once; disabled stops the second click
    cell.addEventListener('click', () => {
      cell.disabled = true;
      if (onPick) onPick(cell, i);
    });
    board.appendChild(cell);
  }
  return board;
};


// STEP 11 · THE MODE PICKER: open and close the ☰ menu, set data-mode on <html>, remember the pick
// the menu button and the list it opens
var toggle = document.getElementById("mode-toggle");
var menu = document.getElementById("mode-menu");

// put the mode on <html> and remember it; auto takes it off so the screen decides
function setMode(mode) {
  if (mode === "auto") {
    document.documentElement.removeAttribute("data-mode");
  } else {
    document.documentElement.setAttribute("data-mode", mode);
  }
  localStorage.setItem("mode", mode);
}

// a build without the ☰ menu skips the picker instead of crashing
if (toggle && menu) {
  // open or close the menu, and tell screen readers which
  toggle.onclick = function () {
    var open = menu.hidden;
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", open);
  };

  // each mode button sets its mode, closes the menu, and hands focus back to ☰
  var picks = menu.querySelectorAll("button");
  for (var i = 0; i < picks.length; i++) {
    picks[i].onclick = function () {
      setMode(this.getAttribute("data-pick"));
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", false);
      toggle.focus();
    };
  }
}

// on load: the saved pick, or auto
setMode(localStorage.getItem("mode") || "auto");
