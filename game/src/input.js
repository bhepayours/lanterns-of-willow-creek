// Mouse + keyboard input for the canvas game.
// Click: walk / use hotspot / pick inventory item / advance dialogue.
// Hover: highlight hotspot under the cursor and show item descriptions.
import { ROOMS } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas, state, onHotspot, onGround, onInventory, onAdvance) {
  let hoverId = null;
  let hoverItem = null;

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1280,
      y: ((e.clientY - r.top) / r.height) * 800,
    };
  }

  function hotspotAt(x, y) {
    const room = ROOMS[state.room];
    const all = [...room.hotspots, ...room.exits];
    for (let i = all.length - 1; i >= 0; i -= 1) {
      const hs = all[i];
      if (hs.kind === 'item' && state.taken.has(hs.id)) continue;
      if (hs.kind === 'npc' && hs.npc === 'nia' && !state.flags.has('niaHere')) continue;
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
    }
    return null;
  }

  function inventoryAt(x, y) {
    if (y < 710 || y > 774) return null;
    const i = Math.floor((x - 260) / 76);
    if (i >= 0 && i < state.inventory.length) return state.inventory[i];
    return null;
  }

  canvas.addEventListener('mousemove', (e) => {
    const { x, y } = toGame(e);
    const hs = hotspotAt(x, y);
    hoverId = hs ? hs.id : null;
    state.hover = hoverId;
    hoverItem = inventoryAt(x, y);
    state.hoverItem = hoverItem;
    canvas.style.cursor = hs || hoverItem ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    const { x, y } = toGame(e);
    if (state.dialogOpen) { onAdvance(); return; }
    const item = inventoryAt(x, y);
    if (item) { onInventory(item); return; }
    const hs = hotspotAt(x, y);
    if (hs) { onHotspot(hs); return; }
    onGround(x, y);
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const { x, y } = toGame(e);
    const hs = hotspotAt(x, y);
    if (hs && !state.dialogOpen) onHotspot(hs, true);
  });

  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (state.dialogOpen) onAdvance();
      return;
    }
    if (e.key === 'Escape') {
      if (state.selected) state.selected = null;
      else if (state.dialogOpen) onAdvance();
      return;
    }
    if (/^[1-9]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if (i < state.inventory.length) onInventory(state.inventory[i]);
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const room = ROOMS[state.room];
      const all = [...room.hotspots, ...room.exits].filter((hs) => {
        if (hs.kind === 'item' && state.taken.has(hs.id)) return false;
        if (hs.kind === 'npc' && hs.npc === 'nia' && !state.flags.has('niaHere')) return false;
        return true;
      });
      if (all.length === 0) return;
      const idx = all.findIndex((hs) => hs.id === state.hover);
      const next = all[(idx + 1) % all.length];
      state.hover = next.id;
      state.player.tx = next.x + next.w / 2;
      return;
    }
    keys.add(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  // WASD / arrows: direct walking. Returns -1, 0 or 1 each frame.
  function direction() {
    let d = 0;
    if (keys.has('arrowleft') || keys.has('a')) d -= 1;
    if (keys.has('arrowright') || keys.has('d')) d += 1;
    return d;
  }

  return { direction, hotspotAt };
}
