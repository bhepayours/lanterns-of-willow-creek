// Boot and the one loop: input every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. Screens: title, play, end.
// ?shot=start|play|dialog|end (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { GROUND_Y, STEP, WALK_SPEED } from './config.js';
import { createState } from './world.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createInput } from './input.js';
import { examine, interact } from './interact.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

if (shot) {
  const { state, screen } = stageShot(shot, seed);
  let painted = 0;
  function paint() {
    renderer.draw(state, screen, 2.0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
} else {
  runGame();
}

function runGame() {
  let state = createState();
  let screen = SCREEN_TITLE;
  let pending = null; // { hs, startedAt } — interaction that runs when Mira arrives
  let last = performance.now();
  let acc = 0;

  function advanceDialog() {
    state.dialog.shift();
    if (state.dialog.length === 0) state.dialogOpen = false;
  }

  function useHotspot(hs, examineOnly = false) {
    if (examineOnly) { examine(state, hs); return; }
    if (hs.kind === 'exit') { interact(state, hs); return; }
    const cx = hs.x + hs.w / 2;
    state.player.tx = Math.max(40, Math.min(1240, cx));
    pending = { hs, startedAt: performance.now() };
  }

  function onGround(x, y) {
    pending = null;
    state.player.tx = Math.max(40, Math.min(1240, x));
    state.player.y = Math.max(GROUND_Y + 10, Math.min(690, y));
  }

  function onInventory(item) {
    state.selected = state.selected === item ? null : item;
  }

  const input = createInput(canvas, state, useHotspot, onGround, onInventory, advanceDialog);

  function step(dt) {
    const p = state.player;
    // keyboard walking overrides the click target
    const dir = input.direction();
    if (dir !== 0) {
      p.tx = Math.max(40, Math.min(1240, p.x + dir * WALK_SPEED * dt));
      p.dir = dir;
    }
    const dx = p.tx - p.x;
    if (Math.abs(dx) > 4) {
      p.x += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
      p.walking = true;
      p.dir = Math.sign(dx);
    } else {
      p.walking = false;
    }
    if (state.messageT > 0) state.messageT -= dt;
    if (state.messageT <= 0) state.message = '';
    // pending interaction fires on arrival (or after 2.5 s, so it never stalls)
    if (pending) {
      const hs = pending.hs;
      const cx = hs.x + hs.w / 2;
      const arrived = Math.abs(p.x - cx) < 90;
      const stale = performance.now() - pending.startedAt > 2500;
      if (arrived || stale) {
        pending = null;
        interact(state, hs);
      }
    }
    if (state.won && screen === SCREEN_PLAY) {
      screen = SCREEN_END;
      announce('The Grand Lantern is lit. Willow Creek glows again. Thank you for playing.');
    }
  }

  canvas.addEventListener('click', () => {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      state.started = true;
      announce('Playing. The Village Square. Find the brass key.');
      return;
    }
    if (screen === SCREEN_END) {
      state = createState();
      state.started = true;
      screen = SCREEN_PLAY;
      pending = null;
      announce('Playing again. The Village Square.');
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (screen === SCREEN_PLAY) {
      acc += dt;
      while (acc >= STEP) { step(STEP); acc -= STEP; }
    }
    renderer.draw(state, screen, now / 1000);
  }

  announce('The Lanterns of Willow Creek. Click to begin.');
  requestAnimationFrame(frame);
}
