// The world of Willow Creek: rooms, NPCs, items, quests, events and every interaction.
// Everything is data + small pure-ish functions so the screenshot stager can set up any
// state deterministically. No network, no randomness in the logic itself.
import { GROUND_Y } from './config.js';

// ---------------------------------------------------------------- items
// icon: the key into render.js's item icon painter.
export const ITEMS = {
  lantern:  { id: 'lantern',  name: 'Old Lantern',   icon: 'lantern',  desc: 'Your trusty lantern. It has guided you since you were small.' },
  matches:  { id: 'matches',  name: 'Matches',      icon: 'matches',  desc: 'A box of matches. Strike one and the dark steps back.' },
  key:      { id: 'key',      name: 'Brass Key',     icon: 'key',      desc: 'A heavy brass key, warm from the sun. It smells of the mill.' },
  map:      { id: 'map',      name: 'Old Map',       icon: 'map',      desc: 'A map of the creek, inked in a shaky hand. An X marks the shrine.' },
  honey:    { id: 'honey',    name: 'Honey Jar',     icon: 'honey',    desc: 'Golden honey from the hives behind the bakery.' },
  bread:    { id: 'bread',    name: 'Warm Bread',    icon: 'bread',    desc: 'Still warm. Sari bakes the best bread in the valley.' },
  hook:     { id: 'hook',     name: 'Iron Hook',     icon: 'hook',     desc: 'A sturdy iron hook, fresh from Doru’s forge.' },
  rod:      { id: 'rod',      name: 'Fishing Rod',   icon: 'rod',      desc: 'A long willow fishing rod. The river is full of secrets.' },
  coin:     { id: 'coin',     name: 'Silver Coin',   icon: 'coin',     desc: 'A silver coin, fished from the old well. Someone lost it long ago.' },
  moonstone:{ id: 'moonstone',name: 'Moonstone',     icon: 'moonstone',desc: 'A stone that holds moonlight. It hums faintly, like a held note.' },
  candle:   { id: 'candle',   name: 'White Candle',  icon: 'candle',   desc: 'A tall white candle from the library desk.' },
  rope:     { id: 'rope',     name: 'Coiled Rope',   icon: 'rope',     desc: 'A coil of strong hemp rope.' },
  bottle:   { id: 'bottle',   name: 'Empty Bottle',  icon: 'bottle',   desc: 'An empty green bottle. It once held river water, or so the label says.' },
  water:    { id: 'water',    name: 'River Water',   icon: 'water',    desc: 'Clear creek water, bottled at the dock.' },
  ember:    { id: 'ember',    name: 'Ember of Dawn', icon: 'ember',    desc: 'The first ember of morning, kept safe in the shrine.' },
};

// ---------------------------------------------------------------- quests
export const QUESTS = [
  { id: 'q1', title: 'The Locked Mill',   hint: 'Find the brass key and open the old mill.' },
  { id: 'q2', title: "A Baker's Trade",   hint: 'Sari wants honey. Bring her a jar.' },
  { id: 'q3', title: "The Smith's Hunger",hint: 'Doru is hungry. Bread would loosen his grip on that hook.' },
  { id: 'q4', title: 'Something Shiny',   hint: 'Something glints at the bottom of the old well.' },
  { id: 'q5', title: "The River's Price", hint: 'The river spirit collects what the creek keeps. Offer her the coin.' },
  { id: 'q6', title: 'Light the Grand Lantern', hint: 'Moonstone, candle and lantern — together, at the shrine.' },
];

// ---------------------------------------------------------------- rooms
// hotspot: { id, label, x, y, w, h, kind: 'npc'|'item'|'door'|'scenery'|'exit', ... }
// exits:   { id, label, x, y, w, h, to }
function hs(id, label, x, y, w, h, kind, extra = {}) { return { id, label, x, y, w, h, kind, ...extra }; }
function ex(id, label, x, y, w, h, to) { return { id, label, x, y, w, h, kind: 'exit', to }; }

export const ROOMS = {
  square: {
    id: 'square', name: 'Village Square',
    sky: ['#f7c873', '#f2a35e'], ground: '#b98a56', ground2: '#a1763f',
    blurb: 'The heart of Willow Creek. Festival banners hang limp — the lanterns are dark.',
    npcs: ['bram'],
    hotspots: [
      hs('bram', 'Elder Bram', 620, 330, 90, 190, 'npc', { npc: 'bram' }),
      hs('well', 'Old Well', 180, 380, 130, 160, 'scenery'),
      hs('board', 'Notice Board', 950, 330, 130, 150, 'scenery'),
      hs('pot', 'Flower Pot', 1060, 470, 80, 70, 'item', { item: 'key', takeText: 'Something is buried in the soil — a brass key!' }),
      hs('fountain', 'Dry Fountain', 420, 430, 140, 110, 'scenery'),
    ],
    exits: [
      ex('to-mill', 'Old Mill', 20, 380, 70, 160, 'mill'),
      ex('to-bakery', "Baker's Shop", 1190, 380, 70, 160, 'bakery'),
      ex('to-dock', 'Riverside Dock', 560, 630, 160, 56, 'dock'),
      ex('to-willow', 'Willow Tree', 560, 60, 160, 60, 'willow'),
    ],
  },
  mill: {
    id: 'mill', name: 'The Old Mill',
    sky: ['#e8b06a', '#d98a4e'], ground: '#a9804e', ground2: '#966f3e',
    blurb: 'The mill wheel hangs still. Dust dances in the light from the broken roof.',
    npcs: [],
    hotspots: [
      hs('milldoor', 'Mill Door', 560, 300, 150, 240, 'door', { locked: true }),
      hs('wheel', 'Mill Wheel', 900, 330, 170, 210, 'scenery'),
      hs('sacks', 'Grain Sacks', 180, 440, 160, 100, 'scenery'),
      hs('chest', 'Wooden Chest', 330, 470, 110, 80, 'item', { item: 'map', needs: 'millOpen', takeText: 'Inside the chest: an old map of the creek!' }),
      hs('rope', 'Coiled Rope', 1080, 480, 90, 60, 'item', { item: 'rope', takeText: 'A coil of rope. Always useful, or so they say.' }),
    ],
    exits: [ex('to-square', 'Village Square', 1190, 380, 70, 160, 'square'),
            ex('to-forge', "Blacksmith's Forge", 560, 60, 160, 60, 'forge')],
  },
  bakery: {
    id: 'bakery', name: "Baker's Shop",
    sky: ['#f6c98a', '#e89a5e'], ground: '#c08a52', ground2: '#a97844',
    blurb: 'Warm air, flour dust and the smell of fresh bread. Sari kneads dough by the oven.',
    npcs: ['sari'],
    hotspots: [
      hs('sari', 'Baker Sari', 620, 330, 95, 190, 'npc', { npc: 'sari' }),
      hs('oven', 'Brick Oven', 180, 330, 180, 210, 'scenery'),
      hs('shelf', 'Honey Shelf', 1000, 330, 140, 150, 'item', { item: 'honey', takeText: 'A jar of golden honey. Sari will not miss one jar… will she?' }),
      hs('counter', 'Counter', 420, 460, 180, 80, 'scenery'),
    ],
    exits: [ex('to-square', 'Village Square', 20, 380, 70, 160, 'square')],
  },
  forge: {
    id: 'forge', name: "Blacksmith's Forge",
    sky: ['#d98a4e', '#b45a30'], ground: '#8a6a44', ground2: '#77592f',
    blurb: 'Sparks, smoke and the ring of the hammer. Doru wipes his brow and glares at the anvil.',
    npcs: ['doru'],
    hotspots: [
      hs('doru', 'Blacksmith Doru', 620, 330, 100, 190, 'npc', { npc: 'doru' }),
      hs('anvil', 'Anvil', 380, 450, 140, 90, 'scenery'),
      hs('bellows', 'Bellows', 980, 420, 120, 120, 'scenery'),
      hs('quench', 'Quench Barrel', 190, 450, 110, 90, 'scenery'),
    ],
    exits: [ex('to-mill', 'Old Mill', 560, 630, 160, 56, 'mill')],
  },
  dock: {
    id: 'dock', name: 'Riverside Dock',
    sky: ['#8fc7e8', '#5d9ec9'], ground: '#7a9a6a', ground2: '#5f8256',
    blurb: 'The creek runs slow and green. A wooden dock reaches out over the water.',
    npcs: ['nia'],
    hotspots: [
      hs('nia', 'River Spirit Nia', 880, 300, 110, 200, 'npc', { npc: 'nia', needs: 'niaHere' }),
      hs('shed', 'Fishing Shed', 170, 360, 150, 180, 'item', { item: 'rod', takeText: 'A fishing rod leans by the shed door. It looks barely used.' }),
      hs('water', 'The Creek', 560, 470, 320, 130, 'scenery'),
      hs('bottle', 'Empty Bottle', 460, 500, 60, 50, 'item', { item: 'bottle', takeText: 'An empty green bottle, half-buried in the mud.' }),
      hs('boat', 'Old Rowboat', 1080, 470, 140, 80, 'scenery'),
    ],
    exits: [ex('to-square', 'Village Square', 560, 60, 160, 60, 'square')],
  },
  willow: {
    id: 'willow', name: 'The Old Willow',
    sky: ['#a8d8a0', '#6fae7a'], ground: '#7fae62', ground2: '#689a52',
    blurb: 'A great willow bends over the path. Paper lanterns hang from its branches, unlit.',
    npcs: [],
    hotspots: [
      hs('willowtree', 'Old Willow', 300, 180, 260, 360, 'scenery'),
      hs('paperlantern', 'Paper Lantern', 760, 250, 110, 130, 'scenery', { lightable: true }),
      hs('stones', 'Stepping Stones', 900, 500, 200, 60, 'scenery'),
      hs('bench', 'Stone Bench', 560, 480, 130, 60, 'scenery'),
    ],
    exits: [
      ex('to-square', 'Village Square', 560, 630, 160, 56, 'square'),
      ex('to-shrine', 'Lantern Shrine', 560, 60, 160, 60, 'shrine'),
      ex('to-library', "Elder's Library", 1190, 380, 70, 160, 'library'),
    ],
  },
  library: {
    id: 'library', name: "Elder's Library",
    sky: ['#c9a06a', '#a87c4a'], ground: '#8a6a44', ground2: '#775838',
    blurb: 'Shelves of old books, a desk by the window, and the smell of candle wax.',
    npcs: [],
    hotspots: [
      hs('shelves', 'Book Shelves', 180, 250, 220, 290, 'scenery'),
      hs('desk', 'Reading Desk', 620, 420, 200, 120, 'item', { item: 'candle', takeText: 'A tall white candle sits on the desk, waiting for a flame.' }),
      hs('globe', 'Old Globe', 1020, 400, 110, 140, 'scenery'),
    ],
    exits: [ex('to-willow', 'Willow Tree', 20, 380, 70, 160, 'willow')],
  },
  shrine: {
    id: 'shrine', name: 'Lantern Shrine',
    sky: ['#7a6ab8', '#4a3a7a'], ground: '#5a4a72', ground2: '#4a3c60',
    blurb: 'At the top of the hill the Grand Lantern stands dark. Three small bowls wait below it.',
    npcs: [],
    hotspots: [
      hs('grand', 'Grand Lantern', 560, 180, 160, 300, 'scenery'),
      hs('bowl1', 'Moon Bowl', 380, 470, 90, 70, 'scenery', { bowl: 'moonstone' }),
      hs('bowl2', 'Flame Bowl', 810, 470, 90, 70, 'scenery', { bowl: 'candle' }),
      hs('bowl3', 'Keeper Bowl', 595, 500, 90, 70, 'scenery', { bowl: 'lantern' }),
    ],
    exits: [ex('to-willow', 'Willow Tree', 560, 630, 160, 56, 'willow')],
  },
};

// ---------------------------------------------------------------- NPCs
export const NPCS = {
  bram: { id: 'bram', name: 'Elder Bram', color: '#7a5a9a', x: 665, y: 520 },
  sari: { id: 'sari', name: 'Baker Sari', color: '#c96a5a', x: 667, y: 520 },
  doru: { id: 'doru', name: 'Blacksmith Doru', color: '#4a5a6a', x: 670, y: 520 },
  nia:  { id: 'nia',  name: 'River Spirit Nia', color: '#4aa8c8', x: 935, y: 500 },
};

// ---------------------------------------------------------------- state
export function createState() {
  return {
    room: 'square',
    player: { x: 640, y: GROUND_Y + 40, tx: 640, walking: false, dir: 1 },
    inventory: ['lantern', 'matches'],
    selected: null,
    dialog: [],            // queue of {speaker, text}
    dialogOpen: false,
    questsDone: new Set(),
    flags: new Set(),      // millOpen, wheelOn, niaHere, willowLit, bowlMoon, bowlCandle, bowlLantern, shrineLit
    taken: new Set(),      // hotspot ids already looted
    hover: null,           // hotspot id under cursor
    message: '',           // one-line floating note (also used for "that doesn't work")
    messageT: 0,
    started: false,        // title screen dismissed
    won: false,
    moves: 0,              // interactions performed, shown at the end
    log: [],               // short event log lines
  };
}

export function questDone(state, id) { return state.questsDone.has(id); }
export function hasItem(state, id) { return state.inventory.includes(id); }
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}
export function flag(state, name) { return state.flags.has(name); }
export function setFlag(state, name) { state.flags.add(name); }
export function say(state, speaker, text) {
  state.dialog.push({ speaker, text });
  state.dialogOpen = true;
}
export function note(state, text) {
  state.message = text;
  state.messageT = 3;
}
export function completeQuest(state, id) {
  if (state.questsDone.has(id)) return;
  state.questsDone.add(id);
  const q = QUESTS.find((x) => x.id === id);
  state.log.push(`Quest complete: ${q ? q.title : id}`);
}

// ---------------------------------------------------------------- events
// Four world events, each with a visible effect in the renderer.
export const EVENTS = [
  { id: 'wheel',  name: 'The mill wheel turns again', when: 'millOpen' },
  { id: 'nia',    name: 'The river spirit rises',     when: 'niaHere' },
  { id: 'willow', name: 'The willow lantern is lit',  when: 'willowLit' },
  { id: 'shrine', name: 'The Grand Lantern ignites',  when: 'shrineLit' },
];
