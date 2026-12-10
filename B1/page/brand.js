// brand.js — Cash or Death
// swap this file for The Wei or DRTL. engine (index.html) stays the same.

(function () {

  // ── CSS vars ───────────────────────────────────────────────────
  var s = document.createElement('style')
  s.textContent = [
    ':root {',
    '  --p:   #cc0000;',
    '  --pb:  #ff1a1a;',
    '  --bdr: rgba(204,0,0,0.3);',
    '  --crd: #1a0000;',
    '  --bg:  #0a0000;',
    '  --nav: #060606;',
    '  --n2:  #0d0000;',
    '  --bone:#f0ead8;',
    '  --gold:#c8a84b;',
    '  --blue:#00d4ff;',
    '  --mut: #776655;',
    '  --grn: #86efac;',
    '  --yel: #fef08a;',
    '}'
  ].join('\n')
  document.head.appendChild(s)

  // ── brand identity ─────────────────────────────────────────────
  window.BRAND = {
    name:      'CASH OR DEATH',        // the logo — click it, get the manifesto (openRant)
    tagline:   '',                     // removed: the bar is gags only, no quote
    joke:      'Sponsored by Inevitability',
    activeNav: 'cash-or-death',

    // ── third bar = GAGS ONLY ────────────────────────────────────
    // type: 'link' = navigate, 'popup' = trigger id, 'stub' = coming soon toast
    gags: [
      { label: 'Memento Mori',            type: 'stub'  },
      { label: 'Buy Now, Die Later',      type: 'stub'  },
      { label: 'The Invisible Hand',      type: 'stub'  },
      { label: 'Cash Grab',               type: 'stub'  },
      { label: 'Medical Debt',            type: 'stub'  },
      { label: 'Final Expense',           type: 'stub'  },
      { label: 'Existential Dread',       type: 'popup', id: 'openDread' },
      { label: 'Existential AI',          type: 'popup', id: 'openExistAI' },
      { label: 'Recession-Proof™',        type: 'stub'  },
      { label: 'Estate Sale (Yours)',     type: 'stub'  },
      { label: 'No Refunds in the Afterlife', type: 'stub' },
      { label: 'Sell Your Sole',          type: 'popup', id: 'openSole' },
      { label: 'Returns',                 type: 'popup', id: 'openReturns' },
    ]
  }

})()
