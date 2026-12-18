// sponsors.js — THE SPONSORS CARD. green $ for an icon (the cash-or-death mark). just two lines, each a
// door OUT to a sibling site in a NEW TAB — the church (the Wei) and the store (Oz). the same two doors
// also live in the desktop brand-sub under the logo. theme-aware text (inherits the card's themed color —
// no fixed-surface trap); only the $ icon is fixed green. no underlines, no arrows — full camo: the two
// lines read as plain words; the links reveal only on hover.

window.CARD_BUILDERS = window.CARD_BUILDERS || {}

function buildSponsors() {
  const link = 'color:inherit;text-decoration:none'
  const door = link   // no underline, no tell — they're just words until you hover/click
  const body = `
    <div style="padding:24px 22px;display:flex;flex-direction:column;gap:18px;font-size:18px;font-weight:600">
      <a href="page/wei-church.html" target="_blank" rel="noopener" style="${link}">Do you know the Wei?</a>
      <a href="page/store/cash-or-death.html" target="_blank" rel="noopener" style="${door}">The Wei to Oz</a>
    </div>`

  return window.makeCard({
    id: 'sponsors',
    icon: { css: '<b style="color:#2fae4e;font-weight:900;font-family:Georgia,serif">$</b>' },   // the green $
    title: 'sponsors',
    body,
    bottom: false,
  })
}

window.CARD_BUILDERS.sponsors = buildSponsors
