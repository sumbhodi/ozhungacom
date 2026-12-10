# ozhunga

### a grid. also a building. mostly a doorway you can't get lost in.

---

## why

I got lost on Cloudflare once and couldn't find my way back.

so the rule is: every room has the same door, and the door
always goes to the same map, and the map is the building from above.
press `⊞` anywhere — you are never more than one tap from home.

and every room is a **sealed website.**
drop it into the grid, it joins with nav.
copy it out to the desktop, it still runs alone.
nothing reaches across a folder wall, so nothing breaks when it moves.
that is the bean. it is the whole trick.

---

## the address

each cell is a folder named for its coordinate: `COLUMN` + `ROW`.

```
columns:  … w  x  y  z  A  B  C  D …   lowercase runs LEFT forever
rows:     1 (top)   2   3 (bottom)  …   numbers run DOWN forever
```

the core is `A·B·C × 1·2·3`. the center is `B2`.
grow by adding a folder at the next coordinate. there is no edge.

today: `B2` the wei · `A2` snake · `z2` ping · `y2` space ·
`x2` jenga · `w2` jenga II (off-map easter egg) · `A3` koshas.
docking next: `A1` blog · `B1` store · `C2` jar · `B3` the practice.

---

## FOR HUMANS — how to add a room

1. make a folder named for where it goes — `C2` for the jar.
2. put a sealed website inside it (its own index, its own assets).
3. tell its four neighbors who it is, and tell it who they are.
4. drop a card image at the root, add one tile to `3x3.html`.

that's it. no build step. no database. no AI to publish —
just `npx wrangler pages deploy .` and the room is on the internet.

**advice:** build the room first, open it by URL, *then* wire the nav.
a page with no nav link is still a page.
a nav link to a page that doesn't exist is just a broken promise.

---

## FOR AI — the cell contract

1. `<coord>/index.html` sets `nav_config` in sessionStorage, then
   redirects to the content page. neighbors are **URLs**, not coordinates.
2. the content page loads `../../nav/nav-inject.js` — it reads the
   config and injects the `← ↑ → ↓ ⊞` tabs. a missing inject = no arrows.
3. a `null` neighbor hides that tab. a URL neighbor shows it.
4. paths are **relative only.** never reach outside the cell's folder.
5. if a cell is on an edge (its config can go stale in sessionStorage),
   the content page must **self-heal** — re-write its own `nav_config`
   on every load, in `<head>`, before nav-inject. see `A2` (snake), `A3`.

---

## notes / gotchas (learned the hard way)

- **phantom tab → a stale neighbor.** sessionStorage kept a dead link.
  fix is not CSS. fix is the self-heal above. (snake taught us this twice.)
- **no arrows in a cell → it never loaded nav-inject.** add the one line.
- **a duplicate grid inside a cell → an old fossil.** the cell should be
  one sealed site, not a copy of the whole building. (the B1 store fossil.)
- the map is `3x3.html`. full-bleed cards, **zero text** — the cards carry
  their own punchlines. don't label them; you'll step on the joke.

---

*look into the void and tell me when it turns lavender.*
