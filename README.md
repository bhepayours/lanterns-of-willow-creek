# The Lanterns of Willow Creek

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bhepayours/lanterns-of-willow-creek/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bhepayours/lanterns-of-willow-creek/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure built for the make.fun bounty
**“Make the best point and click game”**
(`best-point-and-click-game-20261206-2000`).

You are **Mira**, keeper of the old lantern. The festival lanterns of Willow
Creek have gone dark and the creek has gone quiet. Find the map, trade with
the village, win the river spirit’s moonstone — and light the Grand Lantern
before the festival ends.

## Play

Open `game/index.html` in a desktop browser (Chrome recommended), or serve
the folder:

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

No build step, no network requests, no external assets: all art is painted
in code (canvas), all sound is absent by design, and the only file the page
loads is its own `./src/main.js` module tree.

### Controls

- **Click** to walk · click a glowing ✦ hotspot to use it
- **Click an inventory item**, then click something in the world, to use it
- **Right-click** a hotspot to examine it
- **Arrows / WASD** walk · **Tab** cycles hotspots · **Enter / Space** uses or
  advances dialogue · **1–9** selects an inventory item · **Esc** puts an
  item away

## Contents

- **8 rooms**: Village Square, Old Mill, Baker’s Shop, Blacksmith’s Forge,
  Riverside Dock, Old Willow, Elder’s Library, Lantern Shrine
- **4 NPCs**: Elder Bram, Baker Sari, Blacksmith Doru, River Spirit Nia
- **15 items**: lantern, matches, brass key, old map, honey jar, warm bread,
  iron hook, fishing rod, silver coin, moonstone, white candle, rope, empty
  bottle, river water, Ember of Dawn
- **6 quests**: The Locked Mill · A Baker’s Trade · The Smith’s Hunger ·
  Something Shiny · The River’s Price · Light the Grand Lantern
- **4 world events**: the mill wheel turns again · the river spirit rises ·
  the willow lantern is lit · the Grand Lantern ignites (ending)
- **8+ interactions**: talking, trading, unlocking, fishing a coin out of the
  well, lighting lanterns, filling the shrine’s three bowls

## Test

```sh
node --check game/src/*.js        # syntax check every game module
node scripts/playtest.mjs         # headless full playthrough, start to win
node main.ts                      # builds out/ + out/dossier.json (see below)
```

Screenshots are real renders of the game’s own code, staged deterministically
with `?shot=start|play|dialog|end&seed=7` (see `game/src/shots.js` and
`shots.json`):

```sh
node serve.ts --port 8123
node scripts/shots.mjs 8123       # writes screenshots/1-start.jpg … 4-end.jpg
```

## Hand in

`main.ts` (Node 22+, standard library only) copies `game/` and `screenshots/`
from this directory to `/output` (or `$MAKEFUN_OUTPUT_DIR` outside the
grader) and writes `/output/dossier.json` with `buildDossier` from the
unchanged kit library in `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`. All story, names, art and code are original.
