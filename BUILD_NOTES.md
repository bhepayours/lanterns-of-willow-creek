# BUILD NOTES — The Lanterns of Willow Creek

Bounty: `best-point-and-click-game-20261206-2000` (“Make the best point and
click game”). Built 7 Dec 2026, ~04:30–05:00 WIB, in this VM.

## What was built

Original point-and-click adventure, vanilla JS + canvas, no dependencies,
no network requests, no external assets. All scenes are painted in code
(`game/src/render.js`); all logic is in `game/src/world.js` (rooms/NPCs/
items/quests) and `game/src/interact.js`.

- 8 rooms, 4 NPCs, 15 items, 6 quests, 4 world events, 8+ interactions,
  title screen, dialogue system, inventory strip, quest log, ending screen.
- `main.ts` is the kit starter’s hand-in program, used unchanged: it copies
  `game/` + `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and
  writes `dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` is the kit’s copy, byte-identical (sha256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`).
  Kit downloaded from the official URL
  `https://make.fun/c/best-point-and-click-game-20261206-2000/kit`
  (HTTP 200, 8 890 219 bytes).
- `serve.ts` is the kit starter’s static server (dev convenience only).
- `scripts/shots.mjs` renders the 4 screenshots headlessly with Playwright
  Chromium 159 (installed in this VM via `npx playwright install chromium`).
  `scripts/playtest.mjs` is the headless full-playthrough test.

## Local test results

All commands run from the repo root; all passed.

```
$ for f in game/src/*.js; do node --check "$f"; done
OK config.js, input.js, interact.js, main.js, render.js, shots.js, world.js

$ node scripts/playtest.mjs
PASS picked up brass key from flower pot … PASS Grand Lantern lit, Q6 complete,
game won … PASS all 6 quests complete … PASS wrong use shows a line instead
of breaking
ALL CHECKS PASSED   (24 checks)

$ node scripts/shots.mjs 8123
1-start.jpg: 76462 bytes (OK <=256KiB)
2-play.jpg:  70809 bytes (OK <=256KiB)
3-dialog.jpg: 63347 bytes (OK <=256KiB)
4-end.jpg:   54900 bytes (OK <=256KiB)

$ node /tmp/shotter/smoke.mjs 8123   (interactive: title -> talk -> walk -> pickup)
SMOKE OK: title -> talk -> walk -> pickup, no page errors

$ mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
main.ts exit=0
dossier schema: makefun/dossier/v1 | cover: 0 | images: 4 | text bytes: 70017
out/ = 772K total (game 84K, screenshots 268K, dossier.json 426K)
```

Screenshots were inspected visually: cover (1-start.jpg) shows the painted
Village Square, Mira + Elder Bram, labelled hotspots (Old Well, Notice Board,
Flower Pot, exits), a dialogue line, and the inventory strip with 2 objects
(Old Lantern, Matches). 2-play shows the Willow with 5 inventory items and
2/6 quests done; 3-dialog shows Sari’s dialogue in the bakery; 4-end shows
the lit Grand Lantern and “THE LIGHTS RETURN”.

Bugs found and fixed during testing:
- `interact.js` used `GROUND_Y` without importing it — fixed; caught by the
  playtest on the first room change.
- Inventory hint text overlapped item names — hint shortened and moved.
- Favicon 404 in the console — fixed with an inline `data:,` icon link.

## What is still missing for submit (morning, main agent + user)

- **Nothing missing in this repo**: `main.ts`, `vendor/makefun-game.ts`,
  `game/`, `screenshots/` (4 real renders), `LICENSE` (MIT), `README.md`
  are all present and validated; `node main.ts` produces a valid dossier.
- **Not done here, by design**: no submission to make.fun, no GitHub repo,
  no wallet/seed-phrase use. Still needed at submit time: create the public
  GitHub repo under @bhepayours and push this directory; build the entry
  bundle with the kit CLI (`cli/makefun.mjs`, transcript bundle); submit
  from the user’s device with their Phantom wallet signature.
- Minor polish (optional, not blocking): the bottom-exit label hides behind
  the open dialogue box; the oven in the bakery reads as a dark circle.
