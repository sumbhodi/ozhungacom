# join · the place-in-line paywall

*a sealed bean. open it at `ozhunga.com/join/`. wire it in ten minutes.*

---

## what this is

you are not selling a thing.
you are selling **first** — and, for the good stuff, selling **the only key.**

there's a free shelf, and it's real*:
selected all-audiences work, a few world-bettering tools,
the gradeschool cut, the dad jokes. the store's open to everyone.

the **good stuff** lives behind the line:
PG-13, most of the tech, the full apps, the books and cartoons.
members hold it first; some of it drops to the free shelf later,
some of it never leaves.

*\* the free shelf is the gradeschool cut — selected, all-audiences,
some redacted to the bare minimum. store/merch/towels = buy anytime, no tier.*

four doors:
periwinkle `$19.99` · lavender `$9.99` · purple `$1.99` · blue `free shelf`.

the paid three open a Lemon Squeezy checkout.
blue just browses the free shelf.

~~right now it's in **test mode**~~ — **WIRED, and live.** (updated 12 Aug 2026:
the three links are pasted in `CONFIG.checkout`, the page senses it, the buttons open
real checkouts. the paragraph below is kept as the record of how it was done.
membership count: one — the proprietor, `0-000-000-001`. no drops pending.
the safety stays: leave any link empty `''` and that door falls back to test mode on
its own.)

---

## the ten-minute wiring (done — kept as the record; it's your money rail)

**1. make the store.**
lemonsqueezy.com → sign up → create a store.
they are the merchant of record — they hold the money,
they pay the tax, you never touch it.

**2. make three subscription products.**
one per paid door. monthly recurring.

| product | price | recurrence |
|---|---|---|
| Periwinkle — front of the line | $19.99 | monthly |
| Lavender — thirty days back | $9.99 | monthly |
| Purple — later still | $1.99 | monthly |

**3. grab each checkout link.**
on each product: **Share → Checkout Overlay → Copy link.**
you get three URLs that look like
`https://YOURSTORE.lemonsqueezy.com/buy/xxxx-xxxx`.

**4. paste them in.**
open `join/index.html`, find the `CONFIG.checkout` block near the bottom,
drop each link between the quotes:

```js
checkout: {
  periwinkle: 'https://YOURSTORE.lemonsqueezy.com/buy/....',
  lavender:   'https://YOURSTORE.lemonsqueezy.com/buy/....',
  purple:     'https://YOURSTORE.lemonsqueezy.com/buy/....'
}
```

the test banner disappears. the buttons go live.
(or hand me the three links and i'll paste them.)

**5. test with LS test mode ON first.**
flip your LS store to test mode, run a fake card,
watch the overlay open and the "success" land. then flip it live.

---

## the gate you set for yourself

you said: *a Utah lawyer blesses the comp language before real money moves.*
that's your gate, not mine.
this page is **ready to take money** — it doesn't **have** to, until you say.
keep it in test mode till the blessing clears. mondayish is plenty of room.

---

## go live

```sh
cd /Users/sumbodi/Local/ozhunga
npx wrangler pages deploy . --project-name=ozhunga --commit-dirty=true
```

then it's at `ozhunga.com/join/`.

---

## dock it into the grid (optional, later)

the page works standalone by URL — a page with no nav link is still a page.
when you want it in the map, point a cell's `index.html` at it,
or drop a `join-card.png` tile into `3x3.html`.
`C1` (the pitch) is the natural neighbor — the pitch, then the door.

---

*the towel is a lie · the rice is real · you pay for the wait you skip · gowf.*
