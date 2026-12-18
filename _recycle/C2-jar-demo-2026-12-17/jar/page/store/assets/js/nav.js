;(function () {
  var cfg   = window.OZ_NAV || {}
  var page  = cfg.page  || ''
  var theme = cfg.theme || 'purple'

  // Per-theme tokens
  var T = theme === 'red' ? {
    bg1:  '#111111',   bg2: '#1a0000',  bg3: '#0d0000',
    b:    'rgba(204,0,0,0.3)',
    a1:   '#c8a84b',   a2:  '#ff1a1a',
    logo: '#c8a84b',   logoS: '#ff1a1a',
    shad: '0 2px 20px rgba(204,0,0,0.25)',
    cc:   '#c8a84b',
    searchBg: '#1a1a1a',
  } : {
    bg1:  '#130020',   bg2: '#1a0030',  bg3: '#0e0020',
    b:    'rgba(199,125,255,0.2)',
    a1:   '#c77dff',   a2:  '#ff79c6',
    logo: '#c77dff',   logoS: '#ff79c6',
    shad: '0 2px 24px rgba(199,125,255,0.15)',
    cc:   '#fef08a',
    searchBg: '#0f001a',
  }

  // Per-line gag overrides
  var acctTop = cfg.acctTop || 'Hello, Jaims'
  var acctBot = cfg.acctBot || 'Account &amp; Lists ▾'
  var retTop  = cfg.retTop  || 'Returns'
  var retBot  = cfg.retBot  || '&amp; Orders'

  // Nav2 links
  var n2 = [
    { k: 'store',         h: 'all.html',           l: '☰ All',         c: 'ozn-all' },
    { k: 'cash-or-death', h: 'cash-or-death.html', l: 'Cash or Death', c: '' },
    { k: 'wei',           h: 'the-center.html',    l: 'The Wei',       c: '' },
    { k: 'drtl',          h: 'drtl.html',          l: 'DRTL',          c: '' },
    { k: 'koshas',        h: 'koshas.html',         l: 'The Koshas ✦',  c: '' },
    { k: 'book',          h: 'book.html',           l: 'Books',         c: '' },
    { k: 'free-will',     h: 'free-will.html',      l: 'Free Will',     c: '' },
    { k: 'di-polar',      h: 'di-polar.html',       l: 'Di-Polar',      c: '' },
  ]

  // Nav3 links
  var n3 = [
    { k: 'existential-dread', h: 'existential-dread.html', l: 'Existential Dread' },
    { k: 'free-will',         h: 'free-will.html',          l: 'Free Will Dept.'   },
    { k: 'koshas',            h: 'koshas.html',              l: 'The Koshas'        },
    { k: 'di-polar',          h: 'di-polar.html',           l: 'Di-Polar'          },
    { k: 'book',              h: 'book.html',                l: 'Books'             },
    { k: 'wei',               h: 'the-center.html',          l: 'Philosophy'        },
  ]

  // allow page-level nav2/nav3 overrides: cfg.nav2 = [{l,h,c,k}, ...]
  if (cfg.nav2) n2 = cfg.nav2
  if (cfg.nav3) n3 = cfg.nav3

  function n2html() {
    return n2.map(function (x) {
      var cls = 'ozn-n2a' + (x.c ? ' ' + x.c : '') + (x.k === page ? ' ozn-active' : '')
      return '<a class="' + cls + '" href="' + x.h + '">' + x.l + '</a>'
    }).join('')
  }

  function n3html() {
    return n3.map(function (x) {
      var cls = 'ozn-n3a' + (x.k === page ? ' ozn-n3-active' : '')
      return '<a class="' + cls + '" href="' + x.h + '">' + x.l + '</a>'
    }).join('')
  }

  var css = [
    '.ozn-nav1{background:' + T.bg1 + ';border-bottom:1px solid ' + T.b + ';display:flex;align-items:center;gap:.5rem;padding:.5rem 1.5rem;position:sticky;top:0;z-index:200;box-shadow:' + T.shad + ';}',
    '.ozn-logo{font-family:Impact,sans-serif;font-size:1.6rem;color:' + T.logo + ';letter-spacing:.05em;text-decoration:none;white-space:nowrap;}',
    '.ozn-logo span{color:' + T.logoS + ';}',
    '.ozn-loc{display:flex;flex-direction:column;font-size:.7rem;color:' + T.a1 + ';opacity:.7;padding:0 .75rem;white-space:nowrap;line-height:1.3;cursor:pointer;}',
    '.ozn-loc:hover{opacity:1;}',
    '.ozn-loc strong{color:#f0e6ff;font-size:.8rem;opacity:1;}',
    '.ozn-search{display:flex;flex:1;height:40px;border-radius:.4rem;overflow:hidden;border:2px solid ' + T.a1 + ';box-shadow:0 0 6px ' + T.a1 + '33;}',
    '.ozn-search select{background:' + T.bg2 + ';color:' + T.a1 + ';border:none;padding:0 .5rem;font-size:.75rem;cursor:pointer;border-right:1px solid ' + T.b + ';}',
    '.ozn-search input{flex:1;background:' + T.searchBg + ';color:#f0e6ff;border:none;padding:0 1rem;font-size:.9rem;outline:none;}',
    '.ozn-search input::placeholder{color:' + T.a1 + ';opacity:.5;}',
    '.ozn-search button{background:' + T.a1 + ';border:none;padding:0 1rem;cursor:pointer;font-size:1rem;color:#08000f;transition:background .1s;}',
    '.ozn-search button:hover{background:' + T.a2 + ';color:#fff;}',
    '.ozn-acct{display:flex;flex-direction:column;font-size:.7rem;color:' + T.a1 + ';opacity:.7;white-space:nowrap;line-height:1.3;padding:0 .5rem;cursor:pointer;}',
    '.ozn-acct strong{color:#f0e6ff;font-size:.85rem;opacity:1;}',
    '.ozn-acct:hover strong{color:' + T.a1 + ';}',
    '.ozn-cart{display:flex;align-items:center;gap:.3rem;color:#f0e6ff;font-weight:700;white-space:nowrap;padding:0 .5rem;cursor:pointer;text-decoration:none;}',
    '.ozn-cart:hover{color:' + T.a1 + ';}',
    '.ozn-cc{color:' + T.cc + ';font-size:1.1rem;font-weight:900;}',
    '.ozn-nav2{background:' + T.bg2 + ';display:flex;align-items:center;padding:0 1rem;border-bottom:1px solid ' + T.b + ';flex-wrap:wrap;}',
    '.ozn-n2a{color:#f0e6ff;text-decoration:none;padding:.5rem .75rem;font-size:.85rem;white-space:nowrap;transition:color .1s;border:1px solid transparent;border-radius:.25rem;}',
    '.ozn-n2a:hover{border-color:#f0e6ff;}',
    '.ozn-active{color:' + T.a1 + ' !important;border-bottom:2px solid ' + T.a1 + ' !important;}',
    '.ozn-all{font-weight:700;color:' + T.a1 + ';background:' + T.a1 + '1a;}',
    '.ozn-pill{border:1px solid ' + T.a2 + ' !important;border-radius:2rem !important;color:' + T.a2 + ' !important;padding:.25rem .75rem !important;font-size:.8rem;}',
    '.ozn-nav3{background:' + T.bg3 + ';display:flex;padding:0 1.5rem;border-bottom:1px solid ' + T.b + ';flex-wrap:wrap;}',
    '.ozn-n3a{color:' + T.a1 + ';opacity:.7;text-decoration:none;padding:.4rem .75rem;font-size:.8rem;white-space:nowrap;transition:color .1s;}',
    '.ozn-n3a:hover,.ozn-n3-active{color:' + T.a1 + ';opacity:1;}',
  ].join('\n')

  var html = [
    '<nav class="ozn-nav1">',
    '  <a class="ozn-logo" href="index.html">oz<span>hung</span>a</a>',
    '  <div class="ozn-loc" onclick="window.OZ_LOC&&OZ_LOC.openPicker()" title="Change location">',
    '    <span>Deliver to Jaims</span>',
    '    <strong>📍 <span class="ozn-loc-city">SLC UT 84111</span></strong>',
    '  </div>',
    '  <div class="ozn-search">',
    '    <select aria-label="Shop by kind"><option>All</option><option>Prints</option><option>Stickers</option><option>Apparel</option><option>Mugs</option><option>Koshas</option><option>Books</option></select>',
    '    <input class="ozn-search-input" type="text" placeholder="Search Ozhunga..." onfocus="window.OZ_SEARCH&&OZ_SEARCH.open()">',
    '    <button onclick="window.OZ_SEARCH&&OZ_SEARCH.open()">🔍</button>',
    '  </div>',
    '  <a class="ozn-acct" href="account.html"><span>' + acctTop + '</span><strong>' + acctBot + '</strong></a>',
    '  <a class="ozn-acct" href="returns.html"><span>' + retTop + '</span><strong>' + retBot + '</strong></a>',
    '  <a class="ozn-cart" href="cart.html"><span>🛒</span> <span class="ozn-cc ozn-cart-count">0</span> Cart</a>',
    '</nav>',
    '<nav class="ozn-nav2">' + n2html() + '</nav>',
    '<nav class="ozn-nav3">' + n3html() + '</nav>',
  ].join('\n')

  // inject CSS
  if (!document.getElementById('oz-nav-css')) {
    var s = document.createElement('style')
    s.id = 'oz-nav-css'
    s.textContent = css
    document.head.appendChild(s)
  }

  // inject HTML
  var target = document.getElementById('oz-nav')
  if (!target) {
    target = document.createElement('div')
    target.id = 'oz-nav'
    document.body.insertBefore(target, document.body.firstChild)
  }
  target.innerHTML = html

  // load modules
  function _script(src) {
    var el = document.createElement('script')
    el.src = src; document.head.appendChild(el)
  }
  var base = (function () {
    var scripts = document.querySelectorAll('script[src*="nav.js"]')
    if (scripts.length) return scripts[0].src.replace('nav.js','')
    return 'assets/js/'
  })()
  _script(base + 'location.js')
  _script(base + 'cart.js')
  _script(base + 'search.js')
  _script(base + 'account.js')
})()
