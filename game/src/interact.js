// All interactions: talking, picking up, using items on hotspots, exits.
// Each returns nothing; it mutates state and queues dialogue.
import { GROUND_Y } from './config.js';
import { ITEMS, NPCS, ROOMS, addItem, completeQuest, flag, hasItem, note, removeItem, say, setFlag } from './world.js';

function talk(state, npcId) {
  const npc = NPCS[npcId];
  if (npcId === 'bram') {
    if (!flag(state, 'millOpen')) {
      say(state, npc.name, 'Mira! The festival lanterns are dark and the creek has gone quiet. The old mill holds a map to the shrine — but its door is locked, and I lost the key in a flower pot years ago.');
      say(state, 'Mira', '(A flower pot… in the square. Let me look around.)');
    } else if (!state.questsDone.has('q6')) {
      say(state, npc.name, 'The map points to the shrine on the hill. Moonstone, candle and your lantern — the old rhyme says the three must burn together.');
    } else {
      say(state, npc.name, 'The lights are back, Mira. Willow Creek shines again because of you.');
    }
  } else if (npcId === 'sari') {
    if (hasItem(state, 'honey')) {
      say(state, npc.name, 'Oh! Honey! Just what my festival buns need. Here — take this warm bread, and tell Doru I said hello. He has not eaten all day.');
      removeItem(state, 'honey');
      addItem(state, 'bread');
      completeQuest(state, 'q2');
    } else if (hasItem(state, 'bread')) {
      say(state, npc.name, 'That bread is for Doru, dear. He gets cranky when he is hungry — and a cranky smith makes no hooks.');
    } else {
      say(state, npc.name, 'No bread today, love — the festival buns need honey, and my jars are empty. Bring me a jar of honey and I will bake you the warmest loaf.');
    }
  } else if (npcId === 'doru') {
    if (hasItem(state, 'bread')) {
      say(state, npc.name, 'Bread! Warm bread! You are a lifesaver, Mira. Take this iron hook — I forged it this morning. It will pull anything out of the dark.');
      removeItem(state, 'bread');
      addItem(state, 'hook');
      completeQuest(state, 'q3');
    } else if (hasItem(state, 'hook')) {
      say(state, npc.name, 'That hook will hold. Try the old well — things fall in there that the creek wants back.');
    } else {
      say(state, npc.name, 'No time to chat, Mira. The forge is cold, my belly is empty, and the festival is tonight. Bring me something warm to eat.');
    }
  } else if (npcId === 'nia') {
    if (hasItem(state, 'coin')) {
      say(state, npc.name, 'A silver coin… the creek kept it for fifty years. You return what was lost, so I return what was kept: a moonstone, for the shrine.');
      removeItem(state, 'coin');
      addItem(state, 'moonstone');
      completeQuest(state, 'q5');
    } else if (hasItem(state, 'moonstone')) {
      say(state, npc.name, 'The moonstone hums for the shrine, Mira. Place it in the Moon Bowl, with a candle and your lantern.');
    } else {
      say(state, npc.name, 'I am Nia, keeper of the creek. I collect what the water keeps — and I trade in kind. Bring me something the creek has lost.');
    }
  }
}

function useItemOn(state, itemId, hs) {
  const item = ITEMS[itemId];
  // Mill door + key
  if (hs.id === 'milldoor' && itemId === 'key') {
    removeItem(state, 'key');
    setFlag(state, 'millOpen');
    setFlag(state, 'wheelOn');
    completeQuest(state, 'q1');
    say(state, 'Mira', 'The key turns! The mill door creaks open — and listen… the wheel is turning again!');
    return true;
  }
  // Well + hook -> silver coin (event: something shiny)
  if (hs.id === 'well' && itemId === 'hook') {
    if (hasItem(state, 'coin') || flag(state, 'coinFished')) { say(state, 'Mira', 'Nothing left down there but cold water.'); return true; }
    setFlag(state, 'coinFished');
    addItem(state, 'coin');
    completeQuest(state, 'q4');
    say(state, 'Mira', 'Got it! The hook caught something shiny — a silver coin!');
    return true;
  }
  // Well + rope -> nothing special
  if (hs.id === 'well' && itemId === 'rope') {
    say(state, 'Mira', 'I could climb down with the rope… but the hook is the better tool for fishing things out.');
    return true;
  }
  // Paper lantern + candle / matches -> willow lit (event)
  if (hs.id === 'paperlantern' && (itemId === 'candle' || itemId === 'matches')) {
    if (flag(state, 'willowLit')) { say(state, 'Mira', 'The willow lantern already glows warmly.'); return true; }
    setFlag(state, 'willowLit');
    say(state, 'Mira', 'There — the paper lantern glows. Even one small light makes the old willow feel alive again.');
    return true;
  }
  // Creek water + bottle
  if (hs.id === 'water' && itemId === 'bottle') {
    removeItem(state, 'bottle');
    addItem(state, 'water');
    say(state, 'Mira', 'Bottled creek water. Clear and cold. The shrine bowls like offerings, I think.');
    return true;
  }
  // Shrine bowls
  if (hs.id === 'bowl1' && itemId === 'moonstone') {
    removeItem(state, 'moonstone');
    setFlag(state, 'bowlMoon');
    say(state, 'Mira', 'The moonstone settles into the Moon Bowl. It glows pale blue.');
    checkShrine(state);
    return true;
  }
  if (hs.id === 'bowl2' && itemId === 'candle') {
    removeItem(state, 'candle');
    setFlag(state, 'bowlCandle');
    say(state, 'Mira', 'The candle stands in the Flame Bowl, ready for a spark.');
    checkShrine(state);
    return true;
  }
  if (hs.id === 'bowl3' && itemId === 'lantern') {
    removeItem(state, 'lantern');
    setFlag(state, 'bowlLantern');
    say(state, 'Mira', 'My old lantern rests in the Keeper Bowl. It feels right, somehow.');
    checkShrine(state);
    return true;
  }
  // Shrine bowls + matches = light the grand lantern
  if (hs.id === 'grand' && itemId === 'matches') {
    if (flag(state, 'bowlMoon') && flag(state, 'bowlCandle') && flag(state, 'bowlLantern')) {
      lightShrine(state);
    } else {
      say(state, 'Mira', 'The Grand Lantern needs its three bowls filled first: moonstone, candle, and my lantern.');
    }
    return true;
  }
  // Shrine bowls + water = offering
  if ((hs.id === 'bowl1' || hs.id === 'bowl2' || hs.id === 'bowl3') && itemId === 'water') {
    say(state, 'Mira', 'I pour a little creek water as an offering. The shrine seems… pleased?');
    return true;
  }
  // Fishing rod at the creek
  if (hs.id === 'water' && itemId === 'rod') {
    say(state, 'Mira', 'I cast the line… and reel in an old boot. The creek keeps its treasures for the well, it seems.');
    return true;
  }
  // NPCs + items (giving)
  if (hs.kind === 'npc') {
    if (hs.npc === 'sari' && itemId === 'honey') { talk(state, 'sari'); return true; }
    if (hs.npc === 'doru' && itemId === 'bread') { talk(state, 'doru'); return true; }
    if (hs.npc === 'nia' && itemId === 'coin') { talk(state, 'nia'); return true; }
    say(state, 'Mira', `I do not think ${NPCS[hs.npc].name} wants the ${item.name.toLowerCase()}.`);
    return true;
  }
  return false;
}

function checkShrine(state) {
  if (flag(state, 'bowlMoon') && flag(state, 'bowlCandle') && flag(state, 'bowlLantern') && !flag(state, 'shrineLit')) {
    say(state, 'Mira', 'All three bowls are filled. One spark is all it needs now — matches on the Grand Lantern.');
  }
}

function lightShrine(state) {
  setFlag(state, 'shrineLit');
  addItem(state, 'ember');
  completeQuest(state, 'q6');
  state.won = true;
  say(state, 'Narrator', 'The Grand Lantern blazes gold! Light spills down the hill, lanterns bloom along the creek, and Willow Creek glows again.');
}

function lookAt(state, hs) {
  const looks = {
    well: 'The old well is deep and dark. Something glints at the bottom — too far to reach by hand.',
    board: '“FESTIVAL OF LIGHTS — TONIGHT! Bring a lantern. Bring a friend.” The poster is faded but hopeful.',
    fountain: 'The fountain ran dry years ago. A stone fish stares at the sky, unimpressed.',
    wheel: flag(state, 'wheelOn') ? 'The mill wheel turns again, slow and proud, splashing creek water.' : 'The mill wheel hangs still, choked with leaves. It needs the mill to wake up.',
    sacks: 'Grain sacks, soft with dust. Mice have been here — there are tiny footprints everywhere.',
    oven: 'The brick oven roars softly. Inside, buns rise like little suns.',
    counter: 'Flour, jam and a neat row of festival tickets. Sari runs a tidy shop.',
    anvil: 'Doru’s anvil, scarred by a thousand hammers. It rings if you tap it.',
    bellows: 'The bellows wheeze when you squeeze them. The forge fire answers with a roar.',
    quench: 'The quench barrel steams. Something in there hisses, then goes quiet.',
    water: 'The creek runs slow and green, full of secrets. Nia the river spirit lives beneath it.',
    boat: 'The old rowboat leaks a little, but it has carried a hundred festival nights.',
    willowtree: 'The old willow has stood here longer than the village. Its branches are hung with paper lanterns.',
    stones: 'Stepping stones across a shallow bend. The water giggles over them.',
    bench: 'A stone bench, worn smooth by a hundred watchers of sunsets.',
    shelves: 'Cookbooks, star charts, a history of the creek — and one very chewed romance novel.',
    globe: 'An old globe, its oceans painted in faded blue. Willow Creek is a speck on it.',
    grand: flag(state, 'shrineLit') ? 'The Grand Lantern blazes, and its light warms the whole valley.' : 'The Grand Lantern, dark and waiting. Three bowls stand below it: Moon, Flame, Keeper.',
    bowl1: flag(state, 'bowlMoon') ? 'The Moon Bowl glows pale blue with the moonstone.' : 'The Moon Bowl waits for something that holds moonlight.',
    bowl2: flag(state, 'bowlCandle') ? 'The Flame Bowl holds a tall white candle.' : 'The Flame Bowl waits for a candle.',
    bowl3: flag(state, 'bowlLantern') ? 'The Keeper Bowl holds your old lantern.' : 'The Keeper Bowl waits for the keeper’s own lantern.',
  };
  if (looks[hs.id]) say(state, 'Mira', looks[hs.id]);
  else if (hs.kind === 'npc') talk(state, hs.npc);
  else note(state, hs.label);
}

// Main entry: the player clicked a hotspot.
export function interact(state, hs) {
  state.moves += 1;
  // Item use takes priority when one is selected.
  if (state.selected) {
    const used = useItemOn(state, state.selected, hs);
    state.selected = null;
    if (used) return;
  }
  switch (hs.kind) {
    case 'npc': {
      if (hs.npc === 'nia' && !flag(state, 'niaHere')) {
        say(state, 'Mira', 'Only ripples. The river spirit shows herself to those who carry what the creek has lost.');
        return;
      }
      talk(state, hs.npc);
      return;
    }
    case 'item': {
      if (state.taken.has(hs.id)) { say(state, 'Mira', 'Nothing more here.'); return; }
      if (hs.needs && !flag(state, hs.needs)) {
        say(state, 'Mira', hs.needs === 'millOpen' ? 'The chest is inside the mill — the door is locked.' : 'Not yet.');
        return;
      }
      state.taken.add(hs.id);
      addItem(state, hs.item);
      say(state, 'Mira', hs.takeText || `Picked up: ${ITEMS[hs.item].name}.`);
      return;
    }
    case 'door': {
      if (hs.id === 'milldoor') {
        if (flag(state, 'millOpen')) {
          say(state, 'Mira', 'The mill door stands open. Inside: dust, grain sacks, and a wooden chest.');
        } else {
          say(state, 'Mira', 'Locked tight. The keyhole is shaped like a brass key…');
          note(state, 'The mill door is locked. You need a key.');
        }
      }
      return;
    }
    case 'exit': {
      state.room = hs.to;
      state.player.x = 640;
      state.player.tx = 640;
      state.player.y = GROUND_Y + 40;
      const room = ROOMS[hs.to];
      note(state, room.name);
      // Event: Nia appears when the player reaches the dock carrying the silver coin.
      if (hs.to === 'dock' && hasItem(state, 'coin') && !flag(state, 'niaHere')) {
        setFlag(state, 'niaHere');
        say(state, 'River Spirit Nia', 'The water stirs… and a spirit rises, dripping moonlight. “You carry what the creek lost.”');
      }
      return;
    }
    default:
      lookAt(state, hs);
  }
}

// Right-click (or long look): examine without using.
export function examine(state, hs) {
  if (hs.kind === 'npc') talk(state, hs.npc);
  else lookAt(state, hs);
}
