// Headless playthrough test: plays the whole game start-to-finish through the
// real interaction code (no browser) and asserts every quest completes.
// Usage: node scripts/playtest.mjs
import { createState, ROOMS, hasItem, flag } from '../game/src/world.js';
import { interact } from '../game/src/interact.js';

let failures = 0;
function check(cond, label) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`);
  if (!cond) failures += 1;
}
function hs(room, id) {
  const r = ROOMS[room];
  return [...r.hotspots, ...r.exits].find((h) => h.id === id);
}
function go(state, exitId) { interact(state, hs(state.room, exitId)); }
function use(state, item, hotspotId) {
  state.selected = item;
  interact(state, hs(state.room, hotspotId));
}

const s = createState();
s.started = true;

// Q1: key in the flower pot, unlock the mill, take the map
interact(s, hs('square', 'pot'));
check(hasItem(s, 'key'), 'picked up brass key from flower pot');
go(s, 'to-mill');
check(s.room === 'mill', 'walked to the old mill');
use(s, 'key', 'milldoor');
check(flag(s, 'millOpen') && s.questsDone.has('q1'), 'mill unlocked, Q1 complete, wheel turning');
interact(s, hs('mill', 'chest'));
check(hasItem(s, 'map'), 'found the old map in the chest');
interact(s, hs('mill', 'rope'));
check(hasItem(s, 'rope'), 'took the rope');

// Q2: honey for Sari -> bread
go(s, 'to-square'); go(s, 'to-bakery');
interact(s, hs('bakery', 'shelf'));
check(hasItem(s, 'honey'), 'took the honey jar');
use(s, 'honey', 'sari');
check(hasItem(s, 'bread') && s.questsDone.has('q2'), 'Sari traded honey for bread, Q2 complete');

// Q3: bread for Doru -> iron hook
go(s, 'to-square'); go(s, 'to-mill'); go(s, 'to-forge');
use(s, 'bread', 'doru');
check(hasItem(s, 'hook') && s.questsDone.has('q3'), 'Doru traded bread for the iron hook, Q3 complete');

// Q4: hook the silver coin out of the well
go(s, 'to-mill'); go(s, 'to-square');
use(s, 'hook', 'well');
check(hasItem(s, 'coin') && s.questsDone.has('q4'), 'fished the silver coin from the well, Q4 complete');

// Q5: the river spirit appears at the dock and trades the coin for a moonstone
go(s, 'to-dock');
check(flag(s, 'niaHere'), 'Nia the river spirit rose when the coin arrived');
use(s, 'coin', 'nia');
check(hasItem(s, 'moonstone') && s.questsDone.has('q5'), 'Nia traded the coin for a moonstone, Q5 complete');

// Side events: bottle of creek water, willow lantern
interact(s, hs('dock', 'bottle'));
check(hasItem(s, 'bottle'), 'took the empty bottle');
use(s, 'bottle', 'water');
check(hasItem(s, 'water'), 'bottled creek water');
go(s, 'to-square'); go(s, 'to-willow');
use(s, 'matches', 'paperlantern');
check(flag(s, 'willowLit'), 'willow paper lantern lit (event)');

// Candle from the library
go(s, 'to-library');
interact(s, hs('library', 'desk'));
check(hasItem(s, 'candle'), 'took the white candle');
go(s, 'to-willow');

// Q6: fill the three bowls and light the Grand Lantern
go(s, 'to-shrine');
use(s, 'moonstone', 'bowl1');
check(flag(s, 'bowlMoon'), 'moonstone placed in the Moon Bowl');
use(s, 'candle', 'bowl2');
check(flag(s, 'bowlCandle'), 'candle placed in the Flame Bowl');
use(s, 'lantern', 'bowl3');
check(flag(s, 'bowlLantern'), 'lantern placed in the Keeper Bowl');
use(s, 'matches', 'grand');
check(flag(s, 'shrineLit') && s.won && s.questsDone.has('q6'), 'Grand Lantern lit, Q6 complete, game won');
check(s.questsDone.size === 6, 'all 6 quests complete');
check(hasItem(s, 'ember'), 'received the Ember of Dawn');
check(s.inventory.join(',') === 'matches,map,rope,hook,water,ember', `final inventory is matches, map, rope, hook, water, ember (got: ${s.inventory.join(', ')})`);

// Wrong combinations fail gracefully (no crash, no state change)
const s2 = createState();
s2.started = true;
use(s2, 'matches', 'well');
check(!s2.won && s2.dialog.length > 0, 'wrong use shows a line instead of breaking');

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
