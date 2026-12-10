/*
  nav.js · canvas/ · spatial nav engine · june 2026
  ═══════════════════════════════════════════════════════════════════
  FOR HUMANS:
    moves the viewport across a grid of 100vw × 100vh pages.
    tap a nav tab to slide to the next cell.
    ⊞ zooms out to show the whole grid — tap any cell to snap in.
    tabs hide automatically at grid edges.

  FOR AI:
    1. call initNav({ cols, rows, canvas }) once after DOM ready.
       canvas = the grid DOM element. must already have cells in it.
    2. window.NAV is exposed after init:
         NAV.goTo(col, row)   — navigate to a cell
         NAV.update(c, r)     — call after cols/rows change
         NAV.zoomOut()        — show overview
         NAV.zoomIn(col, row) — snap to a cell from overview
         NAV.cur              — getter for current {col, row}
    3. no will-change — avoids GPU compositing stacking bugs.
       transition lives on #canvas.snap (added/removed per goTo).
    4. nav tab IDs: nav-u nav-d nav-l nav-r
       zoom button ID: btn-zoom
       all optional — missing elements are skipped safely.

  RESOURCES:
    nav.css      — shared styles for .nav .cell .tap #canvas
    3x3.html     — primary working canvas
    canvas/index.html — entry point
  ═══════════════════════════════════════════════════════════════════
*/

function initNav({ cols, rows, canvas, home, neighbors, thumb }) {
  let COLS = cols, ROWS = rows
  let cur = { col: 0, row: 0 }, zoomed = false

  // ── goTo ────────────────────────────────────────────

  function goTo(col, row) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return
    cur = { col, row }
    canvas.classList.add('snap')
    // a 1×1 cell (every deep-link bean) has nothing to pan. setting ANY transform on
    // the canvas (= <body>) makes body the containing block for position:fixed, so the
    // edge nav tabs anchor to the tall page at top:50% (= "halfway down") instead of the
    // viewport. only transform when there's a real multi-cell grid to slide.
    canvas.style.transform = (COLS > 1 || ROWS > 1)
      ? `translate(${-col * 100}vw,${-row * 100}vh)`
      : 'none'
    canvas.addEventListener('transitionend',
      () => canvas.classList.remove('snap'), { once: true })
    _tabs()
    window.dispatchEvent(new Event('nav:arrive'))
  }

  // ── tabs ─────────────────────────────────────────────

  function _tabs() {
    const get = id => document.getElementById(id)
    if (neighbors) {
      // neighbor-aware: show tab only if that direction has a URL
      get('nav-u')?.classList.toggle('off', !neighbors.up)
      get('nav-d')?.classList.toggle('off', !neighbors.down)
      get('nav-l')?.classList.toggle('off', !neighbors.left)
      get('nav-r')?.classList.toggle('off', !neighbors.right)
    } else {
      get('nav-u')?.classList.toggle('off', cur.row === 0)
      get('nav-d')?.classList.toggle('off', cur.row === ROWS - 1)
      get('nav-l')?.classList.toggle('off', cur.col === 0)
      get('nav-r')?.classList.toggle('off', cur.col === COLS - 1)
    }
  }

  // ── zoom out ──────────────────────────────────────────

  function zoomOut() {
    zoomed = true
    const sc = 1 / Math.max(COLS, ROWS)
    const vw = innerWidth, vh = innerHeight
    const ox = (vw - COLS * vw * sc) / 2
    const oy = (vh - ROWS * vh * sc) / 2
    canvas.classList.add('snap')
    canvas.style.transform = `translate(${ox}px,${oy}px) scale(${sc})`
    canvas.addEventListener('transitionend',
      () => canvas.classList.remove('snap'), { once: true })
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const el = document.createElement('div')
      el.className = 'tap'
      el.style.cssText =
        `left:${ox + c * vw * sc}px;top:${oy + r * vh * sc}px;` +
        `width:${vw * sc}px;height:${vh * sc}px`
      el.addEventListener('click', () => zoomIn(c, r))
      document.body.appendChild(el)
    }
  }

  // ── zoom in ───────────────────────────────────────────

  function zoomIn(col, row) {
    zoomed = false
    document.querySelectorAll('.tap').forEach(t => t.remove())
    goTo(col, row)
  }

  // ── update — call after COLS/ROWS change ──────────────

  function update(newCols, newRows) {
    COLS = newCols
    ROWS = newRows
    _tabs()
  }

  // ── resize — re-snap so vw/vh units stay correct ──────

  window.addEventListener('resize', () => {
    if (!zoomed) goTo(cur.col, cur.row)
  })

  // ── control panel — theme / zoom / gear ──────────────
  // each cell has independent theme + zoom state.
  // changing cell → panel reflects that cell's settings.
  // applying theme/zoom writes to the cell element only.

  const THEMES = ['FLIP', 'DARK', 'LIGHT', 'COSMIC']

  // per-cell state keyed by "col,row"
  const cellState = {}
  function _cellKey()  { return `${cur.col},${cur.row}` }
  function _cellEl()   { return canvas.children[cur.row * COLS + cur.col] }
  function _getState() {
    if (!cellState[_cellKey()]) cellState[_cellKey()] = { themeIdx: 0, zoomVal: 1.0 }
    return cellState[_cellKey()]
  }

  function _applyToCell() {
    const s  = _getState()
    const el = _cellEl()
    if (!el) return
    el.dataset.theme = THEMES[s.themeIdx].toLowerCase()
    el.style.setProperty('--zoom', s.zoomVal)
  }

  function _syncPanel(panel) {
    const s = _getState()
    panel.querySelector('#ctrl-theme-name').textContent = THEMES[s.themeIdx]
    panel.querySelector('#ctrl-zoom-val').textContent   = s.zoomVal.toFixed(1)
  }

  function _buildCtrl() {
    const panel = document.createElement('div')
    panel.id = 'ctrl-panel'
    panel.classList.add('hidden')
    panel.innerHTML = `
      <div class="ctrl-row">
        <button class="ctrl-arrow" id="ctrl-theme-l">‹</button>
        <span class="ctrl-name" id="ctrl-theme-name">${THEMES[0]}</span>
        <button class="ctrl-arrow" id="ctrl-theme-r">›</button>
      </div>
      <div class="ctrl-row">
        <button class="ctrl-arrow" id="ctrl-zoom-m">−</button>
        <span class="ctrl-val" id="ctrl-zoom-val">1.0</span>
        <button class="ctrl-arrow" id="ctrl-zoom-p">+</button>
      </div>
      <button class="ctrl-gear" id="ctrl-gear">⚙</button>
    `
    // mount into #zoom-bar if page provides one, else body
    const zoomBar = document.getElementById('zoom-bar')
    if (zoomBar) zoomBar.appendChild(panel)
    else document.body.appendChild(panel)

    // sync on every navigation
    window.addEventListener('nav:arrive', () => _syncPanel(panel))

    const _makeAutoHide = window.CC?.makeAutoHide ?? function(
      els, { hideDelay = 5000 } = {}
    ) {
      let hideTimer = null, deaf = false
      const WAKE = ['mousemove','keydown','touchstart','scroll','wheel','click','pointerdown']
      function hide() {
        clearTimeout(hideTimer)
        els.forEach(el => el.classList.add('hidden'))
        deaf = true; setTimeout(() => { deaf = false }, 1000)
      }
      function show() {
        if (deaf) return
        els.forEach(el => el.classList.remove('hidden'))
        clearTimeout(hideTimer); hideTimer = setTimeout(hide, hideDelay)
      }
      WAKE.forEach(ev => window.addEventListener(ev, show, { passive: true }))
      return { show, hide }
    }

    const navTabs = ['nav-u','nav-d','nav-l','nav-r','btn-zoom']
      .map(id => document.getElementById(id)).filter(Boolean)

    // PHONE: with swipe nav off, the arrows ARE the navigation — never hide them.
    // The auto-hide was written for a mouse, where a mousemove brings them straight
    // back. On touch there is no hover: the tap that wakes them is spent waking them,
    // and the 1s "deaf" window after a hide swallows the tap entirely. So on a coarse
    // pointer only the control panel auto-hides; the tabs stay up. (Sum, 9 Aug 2026)
    const _coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches
    const ah = _makeAutoHide(_coarse ? [panel] : [panel, ...navTabs], { hideDelay: 3000 })
    ah.hide()

    panel.querySelector('#ctrl-gear').addEventListener('click', () => ah.hide())

    panel.querySelector('#ctrl-theme-l').addEventListener('click', () => {
      const s = _getState()
      s.themeIdx = (s.themeIdx - 1 + THEMES.length) % THEMES.length
      _syncPanel(panel); _applyToCell()
    })
    panel.querySelector('#ctrl-theme-r').addEventListener('click', () => {
      const s = _getState()
      s.themeIdx = (s.themeIdx + 1) % THEMES.length
      _syncPanel(panel); _applyToCell()
    })
    panel.querySelector('#ctrl-zoom-m').addEventListener('click', () => {
      const s = _getState()
      s.zoomVal = Math.max(0.5, +(s.zoomVal - 0.1).toFixed(1))
      _syncPanel(panel); _applyToCell()
    })
    panel.querySelector('#ctrl-zoom-p').addEventListener('click', () => {
      const s = _getState()
      s.zoomVal = Math.min(2.0, +(s.zoomVal + 0.1).toFixed(1))
      _syncPanel(panel); _applyToCell()
    })
  }

  _buildCtrl()

  // ── capture + go — used by every nav action ───────────

  function _captureAndGo(dest) {
    if (thumb?.iframeCanvas) {
      try {
        const gc = document.querySelector('iframe').contentDocument.getElementById(thumb.iframeCanvas)
        if (gc) localStorage.setItem(thumb.key, gc.toDataURL('image/jpeg', 0.7))
      } catch(e) {}
      location = dest; return
    }
    if (thumb?.el && window.html2canvas) {
      const el = document.querySelector(thumb.el)
      const hide = (thumb.hide || []).map(s => document.querySelector(s)).filter(Boolean)
      hide.forEach(n => n.style.visibility = 'hidden')
      html2canvas(el, { useCORS: true, scale: 0.25, logging: false })
        .then(c => { localStorage.setItem(thumb.key, c.toDataURL('image/jpeg', 0.7)) })
        .catch(() => {})
        .finally(() => { location = dest })
      return
    }
    location = dest
  }

  // ── wire tab buttons ──────────────────────────────────

  document.getElementById('nav-u')
    ?.addEventListener('click', () => neighbors?.up ? _captureAndGo(neighbors.up) : goTo(cur.col, cur.row - 1))
  document.getElementById('nav-d')
    ?.addEventListener('click', () => neighbors?.down ? _captureAndGo(neighbors.down) : goTo(cur.col, cur.row + 1))
  document.getElementById('nav-l')
    ?.addEventListener('click', () => neighbors?.left ? _captureAndGo(neighbors.left) : goTo(cur.col - 1, cur.row))
  document.getElementById('nav-r')
    ?.addEventListener('click', () => neighbors?.right ? _captureAndGo(neighbors.right) : goTo(cur.col + 1, cur.row))
  document.getElementById('btn-zoom')
    ?.addEventListener('click', () => {
      if (COLS === 1 && ROWS === 1) {
        _captureAndGo(sessionStorage.getItem('grid') || home || '../3x3.html')
        return
      }
      zoomed ? zoomIn(cur.col, cur.row) : zoomOut()
    })

  // ── expose ────────────────────────────────────────────

  window.NAV = {
    goTo, zoomOut, zoomIn, update,
    get cur() { return { ...cur } }
  }

  _tabs()
}
