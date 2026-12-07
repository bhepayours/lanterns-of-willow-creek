// Staged screenshots behind ?shot=start|play|dialog|end (with &seed=N).
// Each one sets up a real game state — the same code the player runs — and
// returns the screen to draw over it, so the frame is what a short game
// really looks like. No randomness: the same shot always gives the same frame.
import { createState, setFlag, addItem, say } from './world.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function base() {
  const state = createState();
  state.started = true;
  return state;
}

/** Stage `name` on a fresh state and return { state, screen }. */
export function stageShot(name, seed) {
  void seed;
  if (name === 'play') {
    const state = base();
    state.room = 'willow';
    state.player.x = 560;
    state.player.tx = 560;
    state.inventory = ['lantern', 'matches', 'map', 'hook', 'coin'];
    setFlag(state, 'millOpen');
    setFlag(state, 'wheelOn');
    state.questsDone.add('q1');
    state.questsDone.add('q4');
    say(state, 'Mira', 'The old willow… the paper lanterns are unlit, but the path to the shrine is just past the hill. The river spirit is waiting at the dock — I can feel it.');
    return { state, screen: SCREEN_PLAY };
  }
  if (name === 'dialog') {
    const state = base();
    state.room = 'bakery';
    state.player.x = 480;
    state.player.tx = 480;
    state.inventory = ['lantern', 'matches', 'honey'];
    setFlag(state, 'millOpen');
    state.questsDone.add('q1');
    say(state, 'Baker Sari', 'No bread today, love — the festival buns need honey, and my jars are empty. Bring me a jar of honey and I will bake you the warmest loaf.');
    return { state, screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    const state = base();
    state.room = 'shrine';
    state.player.x = 640;
    state.player.tx = 640;
    state.inventory = ['ember', 'matches'];
    setFlag(state, 'millOpen');
    setFlag(state, 'bowlMoon');
    setFlag(state, 'bowlCandle');
    setFlag(state, 'bowlLantern');
    setFlag(state, 'shrineLit');
    for (const q of ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']) state.questsDone.add(q);
    state.moves = 24;
    state.won = true;
    return { state, screen: SCREEN_END };
  }
  // start (default): the square, Elder Bram talking, two items in the strip.
  const state = base();
  state.room = 'square';
  state.player.x = 480;
  state.player.tx = 480;
  state.inventory = ['lantern', 'matches'];
  say(state, 'Elder Bram', 'Mira! The festival lanterns are dark and the creek has gone quiet. The old mill holds a map to the shrine — but its door is locked, and I lost the key in a flower pot years ago.');
  return { state, screen: SCREEN_PLAY };
}
