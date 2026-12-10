// a11y.js — nav/ · the access layer for every cell · 29 Nov 2026
// ═══════════════════════════════════════════════════════════════════
// FOR HUMANS:
//   Jaims, 29 Nov 2026: "and start a11y pass of ozhunga as well."
//   Students reach ozhunga now from a class video's QR code, so the
//   sketchpad gets access added AROUND the art. The art stays art:
//   this file changes no colour, no layout, no effect a sighted mouse
//   user sees. It adds what a keyboard, a screen reader, or a
//   "please stop moving" setting needs, and nothing else.
//
// SOURCE — copied, not re-written:
//   the sweep below (LEX · clean · GLYPH · labelFor · fieldName ·
//   nameControls · clickOnly · streams · states · makeSchedule) is
//   ~/Local/intelligence-coding/codex/html/a11y-sweep.html (23 Sep 2026),
//   itself distilled from 0z shell/a11y.js. Read its FOR AI 1–9 before
//   changing it; they hold here unchanged. Only the ozhunga part
//   (marked ── ozhunga ──) is new.
//
// FOR AI:
//   ONE home for the access concern. nav-inject.js loads it (every grid
//   cell), A3/koshas/nav-inject.js loads it, and the sealed koshas copy in
//   B3/church/ozhungacom/ loads it by one <script> line per page.
//   Do not hand-patch the same thing into pages: add it here.
//   ozhunga additions:
//     a. names for the glyph-only nav buttons, by id (a name a person
//        chose — it goes in before the sweep, so the sweep leaves it)
//     b. [onclick] things the cursor test misses (an SVG <g>, a div with
//        no cursor: pointer) get the same keyboard as a click-only div
//     c. a .nav tab with no neighbour is invisible (.off): out of the Tab walk
//     d. a visible focus ring, keyboard only (:focus-visible)
//     e. prefers-reduced-motion: stops CSS animation + SVG <animate> ONLY
//        for people whose system asks. The default is untouched.
//     f. a skip link (hidden until focused) + a main landmark when none
//     g. a scrolling box with nothing focusable inside gets a Tab stop
//   It writes names, roles, tabindex — never a class — so the class
//   watcher cannot wake itself (codex FOR AI #9).
// ═══════════════════════════════════════════════════════════════════
;(function () {
  if (window.__ozA11y) return; window.__ozA11y = true

// ── the lexicon and the cleaner (codex FOR AI #2, #3) ───────────────────────
const LEX = {                                  // names a person chose; keys lowercase
  gear: 'settings', find: 'find and replace', save: 'save a version to roll back to',
  // ── ozhunga: the press-to-toggle sticker on the front page (B2 free-will) ──
  'free will dominoes': 'Free will is an illusion. Press to flip the sticker',
};
const HINTS = ['data-tool', 'data-act', 'data-card'];
const clean = (s) => String(s || '')           // strip emoji so a title is not read "wrench emoji"
  .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu, '')
  .replace(/\s+/g, ' ').trim();
const GLYPH = {                                // one meaning each, or not here at all
  '✕': 'close', '✖': 'close', '×': 'close', '＋': 'add', '+': 'add', '−': 'remove',
  '🗑': 'delete', '‹': 'previous', '←': 'previous', '›': 'next', '→': 'next',
  '…': 'more', '⏸': 'pause', '↺': 'reset', '▲': 'up', '▼': 'down', '?': 'help',
};
const bare = (el) => String(el.textContent || '').replace(/[\s️]+/g, '');
const hasText = (el) => [...bare(el)].length > 1;          // one glyph is not a name (#1)
const stemOf = (img) => (img.getAttribute('src') || '').split('/').pop()
  .replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').trim();

// ── the naming well, best first (codex FOR AI #2, #3) ───────────────────────
function labelFor(el) {
  for (const a of HINTS) {
    const v = (el.getAttribute(a) || '').trim().toLowerCase();
    if (v && LEX[v]) return LEX[v];
  }
  const img = el.querySelector('img');
  if (img && LEX[stemOf(img).toLowerCase()]) return LEX[stemOf(img).toLowerCase()];
  let t = clean(el.getAttribute('title'));
  if (t.length > 70) t = t.split(/ — | · /)[0];
  if (t) return t;
  if (img) { const a = clean(img.getAttribute('alt')); if (a) return a; }
  if (img && stemOf(img)) return stemOf(img);
  for (const a of HINTS) {
    const v = (el.getAttribute(a) || '').trim();
    if (v) return v.replace(/[-_]+/g, ' ');
  }
  const g = bare(el);                          // NOT clean(): it would delete the glyph
  return [...g].length === 1 && GLYPH[g] ? GLYPH[g] : '';
}

// ── fields: borrow the label that is drawn but not wired (codex FOR AI #4) ──
const FIELDS = 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]), '
  + 'select, textarea';
function fieldName(el) {
  const id = el.getAttribute('id');
  if (id && el.getRootNode().querySelector('label[for="' + CSS.escape(id) + '"]')) return '';
  if (el.closest('label')) return '';
  const hinted = labelFor(el); if (hinted) return hinted;
  let sib = el.previousElementSibling;
  for (let i = 0; i < 2 && sib; i++, sib = sib.previousElementSibling) {
    if (sib.matches('input, select, textarea, button, a')) break;
    const t = clean(sib.textContent);
    if (t && t.length <= 40) return t;
  }
  const head = el.parentElement && el.parentElement.querySelector('.name, legend, h2, h3, h4');
  if (head) { const t = clean(head.textContent); if (t && t.length <= 40) return t; }
  return clean(el.getAttribute('placeholder'));
}

// ── pass 1: names for controls, fields and images (codex FOR AI #1, #4, #5) ─
const named = (el) => el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby');
function nameControls(root) {
  root.querySelectorAll('button, a[href], [role="button"]').forEach((el) => {
    if (named(el) || hasText(el)) return;
    const n = labelFor(el); if (n) el.setAttribute('aria-label', n);
  });
  root.querySelectorAll(FIELDS).forEach((el) => {
    if (named(el)) return;
    const n = fieldName(el); if (n) el.setAttribute('aria-label', n);
  });
  root.querySelectorAll('img:not([alt])').forEach((img) => {
    img.setAttribute('alt', img.closest('button, a[href], [role="button"]') ? '' : stemOf(img));
  });
}

// ── pass 2: a div that answers a click becomes a button (codex FOR AI #6, #7)
const SKIP = '[contenteditable], pre, code, iframe, .log';
function keyUp(el) {                            // Enter or Space calls the handler already wired
  el.addEventListener('keydown', (e) => {
    if (e.target !== el) return;
    if (e.key === 'Enter' || (e.key === ' ' && el.getAttribute('role') !== 'link')) {
      if (e.defaultPrevented) return;
      e.preventDefault();
      if (typeof el.click === 'function') el.click();          // an SVG <g> has no .click()
      else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    }
  });
}
function clickOnly(root) {
  root.querySelectorAll('div, span, li').forEach((el) => {
    if (el.hasAttribute('data-a11y-auto')) return;
    if (el.matches('button, a[href], [role], [tabindex], input, select, textarea')) return;
    // ozhunga, 29 Nov 2026: the codex line read el.closest('[role], …'). True there; here
    // skipLink() can put role="main" on the page's box, and then EVERY div inside it had a
    // role above it and was passed by. A landmark is not a control: skip only control roles.
    if (el.closest('[role]:not([role="main"]):not([role="navigation"]):not([role="region"]), button, a[href], [contenteditable="true"]')) return;
    if (el.closest(SKIP)) return;
    if (getComputedStyle(el).cursor !== 'pointer') return;
    // ozhunga: a pointer INHERITED from the box above is that box's click (the pitch deck's
    // whole #stage advances a slide; its keyboard is already ArrowRight / Space). Not a button.
    if (el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer') return;
    if (!el.children.length && !hasText(el)) return;
    el.setAttribute('data-a11y-auto', '1');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    if (!named(el) && !hasText(el)) {
      const n = labelFor(el); if (n) el.setAttribute('aria-label', n);
    }
    keyUp(el);
  });
}

// ── pass 3 and 4: streams, and states read off classes (codex FOR AI #8, #9)
function streams(root) {
  root.querySelectorAll('.log').forEach((el) => {
    if (el.hasAttribute('aria-live')) return;
    el.setAttribute('aria-live', 'polite'); el.setAttribute('aria-atomic', 'false');
  });
}
function states(root) {
  root.querySelectorAll('.tab').forEach((el) => {
    if (el.closest('.nav, #canvas')) return;     // ozhunga: nav.js's zoom-out .tap is not a .tab, but be safe
    el.setAttribute('role', 'tab');
    el.setAttribute('aria-selected', el.classList.contains('on') ? 'true' : 'false');
  });
}

// ── ozhunga ──────────────────────────────────────────────────────────────
// a. names a person chose, by id. icons over words (his rule, 18 Nov): the
//    glyph stays on screen, the screen reader gets an intuitive word.
const NAMES = {
  'nav-u': 'Go up a room', 'nav-d': 'Go down a room',
  'nav-l': 'Go left a room', 'nav-r': 'Go right a room',
  'btn-zoom': 'Map of all rooms',
  'ni-nav-l': 'Go left a room', 'ni-btn-zoom': 'Map of all rooms',
  'ni-zoom-m': 'Zoom out', 'ni-zoom-p': 'Zoom in',
  'ctrl-theme-l': 'Previous theme', 'ctrl-theme-r': 'Next theme',
  'ctrl-zoom-m': 'Zoom out', 'ctrl-zoom-p': 'Zoom in', 'ctrl-gear': 'Hide controls',
};
function ozNames() {
  Object.keys(NAMES).forEach((id) => {
    const b = document.getElementById(id);
    if (b && !named(b)) b.setAttribute('aria-label', NAMES[id]);
  });
  // c. an invisible tab (.off: no neighbour that way) leaves the Tab walk
  document.querySelectorAll('.nav, .nav-injected').forEach((b) => {
    const off = b.classList.contains('off');
    if (off) { b.setAttribute('tabindex', '-1'); b.setAttribute('aria-hidden', 'true'); }
    else if (b.getAttribute('aria-hidden') === 'true') { b.removeAttribute('tabindex'); b.removeAttribute('aria-hidden'); }
  });
  // the zoom-out map's tiles (nav.js) answer a click listener, not onclick
  document.querySelectorAll('.tap').forEach((t, i) => {
    if (!named(t)) t.setAttribute('aria-label', 'Room ' + (i + 1));
  });
}
// b. [onclick] things the cursor test misses: an SVG <g class="ring">, a div
//    whose page never set cursor: pointer. Same contract as clickOnly.
function onclickOnly(root) {
  root.querySelectorAll('[onclick], .tap').forEach((el) => {
    if (el.hasAttribute('data-a11y-auto')) return;
    if (el.matches('button, a[href], input, select, textarea, label, option, body')) return;
    if (el.closest('button, a[href]')) return;
    el.setAttribute('data-a11y-auto', '1');
    const js = el.getAttribute('onclick') || '';
    if (!el.hasAttribute('role')) el.setAttribute('role', /location|\.href|open\(|go\(/.test(js) ? 'link' : 'button');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (!named(el) && !hasText(el)) { const n = labelFor(el); if (n) el.setAttribute('aria-label', n); }
    keyUp(el);
  });
}
// d + e. the focus ring and the still-motion setting
const css = document.createElement('style');
css.id = 'oz-a11y-css';
css.textContent =
  ':focus-visible{outline:3px solid #ffd400 !important;outline-offset:2px !important;box-shadow:0 0 0 5px #000 !important}'
  + '.oz-skip{position:fixed;left:8px;top:8px;z-index:100000;padding:12px 18px;background:#000;color:#fff;'
  + 'font:bold 20px/1.2 system-ui,sans-serif;border:3px solid #ffd400;border-radius:6px;transform:translateY(-300%)}'
  + '.oz-skip:focus{transform:none}'
  + '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:.01ms !important;'
  + 'animation-iteration-count:1 !important;transition-duration:.01ms !important;scroll-behavior:auto !important}}';
(document.head || document.documentElement).appendChild(css);
const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
function stillSvg() {
  if (!RM || !RM.matches) return;
  document.querySelectorAll('svg').forEach((s) => { if (s.pauseAnimations) s.pauseAnimations(); });
}
// f. a main landmark when the page has none, and a skip link to it
function skipLink() {
  if (document.querySelector('.oz-skip')) return;
  let m = document.querySelector('main, [role="main"]');
  if (!m) {
    m = document.querySelector('#cell-main, #wrap, #stage, #app, .cell, .page, .wrap, .container');
    if (!m || m === document.body) return;
    // a page whose own <header>/<footer> sit inside that box: making the box main would
    // demote them (axe: landmark-banner-is-top-level). It stays the skip target, no role.
    if (!m.querySelector('header, footer')) m.setAttribute('role', 'main');
  }
  if (!m.id) m.id = 'oz-main';
  if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1');
  const a = document.createElement('a');
  a.className = 'oz-skip'; a.href = '#' + m.id; a.textContent = 'Skip to content';
  document.body.insertBefore(a, document.body.firstChild);
}

// g. a box that scrolls sideways or down with nothing focusable inside cannot be
//    scrolled from a keyboard. Give it a Tab stop (axe: scrollable-region-focusable).
function scrollStops(root) {
  root.querySelectorAll('div, section, pre, ul').forEach((el) => {
    if (el.hasAttribute('tabindex') || el.querySelector('a[href], button, input, select, textarea, [tabindex]')) return;
    const cs = getComputedStyle(el);
    const sx = /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
    const sy = /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1;
    if (sx || sy) el.setAttribute('tabindex', '0');
  });
}

// ── the sweep and the watcher (codex FOR AI #9) ─────────────────────────────
function sweep(root = document) {
  ozNames(); nameControls(root); clickOnly(root); onclickOnly(root); streams(root); states(root); scrollStops(root);
}
const WATCH = { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] };
function makeSchedule(run, wait = 250, later = setTimeout, cancel = clearTimeout) {
  let t = null;
  return () => { cancel(t); t = later(run, wait); };
}
function boot() {
  skipLink(); sweep(); stillSvg();
  new MutationObserver(makeSchedule(() => sweep())).observe(document.body, WATCH);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})()
