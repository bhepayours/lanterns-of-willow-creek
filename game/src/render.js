// Renderer: every scene is painted in code — gradients, shapes, silhouettes.
// No images, no fonts from the network; the system serif/sans stack only.
import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';
import { ITEMS, NPCS, QUESTS, ROOMS, flag, questDone } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, lh, size, color) {
  ctx.fillStyle = color;
  ctx.font = `500 ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
  return cy;
}

// ---------------------------------------------------------------- item icons
export function drawItemIcon(ctx, icon, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const u = s / 40;
  ctx.lineWidth = 2 * u;
  ctx.strokeStyle = '#3a2a18';
  switch (icon) {
    case 'lantern':
      ctx.fillStyle = '#d8a23a'; ctx.fillRect(-8 * u, -14 * u, 16 * u, 22 * u);
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-5 * u, -11 * u, 10 * u, 16 * u);
      ctx.strokeStyle = '#3a2a18'; ctx.strokeRect(-8 * u, -14 * u, 16 * u, 22 * u);
      ctx.beginPath(); ctx.arc(0, -14 * u, 5 * u, Math.PI, 0); ctx.stroke();
      break;
    case 'matches':
      ctx.fillStyle = '#b0492f'; ctx.fillRect(-12 * u, -8 * u, 24 * u, 16 * u);
      ctx.fillStyle = '#f2e3c2'; ctx.fillRect(-12 * u, -8 * u, 24 * u, 5 * u);
      ctx.fillStyle = '#e8b13a'; ctx.fillRect(-9 * u, 2 * u, 3 * u, 12 * u);
      ctx.fillStyle = '#e8b13a'; ctx.fillRect(-1 * u, 2 * u, 3 * u, 12 * u);
      ctx.fillStyle = '#e8b13a'; ctx.fillRect(7 * u, 2 * u, 3 * u, 12 * u);
      break;
    case 'key':
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.arc(-6 * u, 0, 7 * u, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1 * u, 0); ctx.lineTo(14 * u, 0); ctx.moveTo(10 * u, 0); ctx.lineTo(10 * u, 6 * u); ctx.moveTo(14 * u, 0); ctx.lineTo(14 * u, 6 * u); ctx.stroke();
      break;
    case 'map':
      ctx.fillStyle = '#efe3c2'; ctx.fillRect(-13 * u, -10 * u, 26 * u, 20 * u);
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 1.5 * u; ctx.strokeRect(-13 * u, -10 * u, 26 * u, 20 * u);
      ctx.beginPath(); ctx.moveTo(-10 * u, 6 * u); ctx.quadraticCurveTo(0, -8 * u, 10 * u, -4 * u); ctx.stroke();
      ctx.fillStyle = '#b0492f'; ctx.beginPath(); ctx.arc(10 * u, -4 * u, 2.5 * u, 0, Math.PI * 2); ctx.fill();
      break;
    case 'honey':
      ctx.fillStyle = '#e8a13a'; rr(ctx, -9 * u, -8 * u, 18 * u, 20 * u, 4 * u); ctx.fill();
      ctx.fillStyle = '#c97e1e'; ctx.fillRect(-9 * u, -8 * u, 18 * u, 6 * u);
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-6 * u, -13 * u, 12 * u, 5 * u);
      break;
    case 'bread':
      ctx.fillStyle = '#d89a4a'; ctx.beginPath(); ctx.ellipse(0, 2 * u, 15 * u, 9 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 1.5 * u;
      ctx.beginPath(); ctx.moveTo(-8 * u, -4 * u); ctx.lineTo(-4 * u, 2 * u); ctx.moveTo(0, -6 * u); ctx.lineTo(4 * u, 0); ctx.moveTo(8 * u, -4 * u); ctx.lineTo(11 * u, 2 * u); ctx.stroke();
      break;
    case 'hook':
      ctx.strokeStyle = '#8a8a9a'; ctx.lineWidth = 4 * u;
      ctx.beginPath(); ctx.moveTo(0, -14 * u); ctx.lineTo(0, 4 * u); ctx.arc(0, 4 * u, 8 * u, Math.PI * 1.5, Math.PI * 0.5, false); ctx.stroke();
      break;
    case 'rod':
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3 * u;
      ctx.beginPath(); ctx.moveTo(-14 * u, 12 * u); ctx.lineTo(14 * u, -12 * u); ctx.stroke();
      ctx.strokeStyle = '#aaa'; ctx.lineWidth = 1.5 * u;
      ctx.beginPath(); ctx.moveTo(14 * u, -12 * u); ctx.lineTo(10 * u, 8 * u); ctx.stroke();
      break;
    case 'coin':
      ctx.fillStyle = '#d8d8e8'; ctx.beginPath(); ctx.arc(0, 0, 11 * u, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a8a9a'; ctx.lineWidth = 2 * u; ctx.stroke();
      text(ctx, 'S', 0, 5 * u, 14, '#7a7a8a', 'center', '700');
      break;
    case 'moonstone':
      ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.moveTo(0, -13 * u); ctx.lineTo(10 * u, -2 * u); ctx.lineTo(6 * u, 12 * u); ctx.lineTo(-6 * u, 12 * u); ctx.lineTo(-10 * u, -2 * u); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5a8ab8'; ctx.lineWidth = 1.5 * u; ctx.stroke();
      break;
    case 'candle':
      ctx.fillStyle = '#f5efdd'; ctx.fillRect(-4 * u, -6 * u, 8 * u, 18 * u);
      ctx.fillStyle = '#ffb13a'; ctx.beginPath(); ctx.ellipse(0, -11 * u, 3.5 * u, 6 * u, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'rope':
      ctx.strokeStyle = '#b89a6a'; ctx.lineWidth = 3 * u;
      ctx.beginPath(); ctx.arc(0, 0, 11 * u, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 6 * u, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'bottle':
      ctx.fillStyle = '#5a8a5a'; rr(ctx, -6 * u, -4 * u, 12 * u, 18 * u, 4 * u); ctx.fill();
      ctx.fillRect(-3 * u, -12 * u, 6 * u, 9 * u);
      break;
    case 'water':
      ctx.fillStyle = '#5a8a5a'; rr(ctx, -6 * u, -4 * u, 12 * u, 18 * u, 4 * u); ctx.fill();
      ctx.fillStyle = '#7ab8e8'; rr(ctx, -4 * u, 2 * u, 8 * u, 10 * u, 3 * u); ctx.fill();
      ctx.fillRect(-3 * u, -12 * u, 6 * u, 9 * u);
      break;
    case 'ember':
      ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.ellipse(0, 0, 7 * u, 11 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.ellipse(0, 3 * u, 4 * u, 6 * u, 0, 0, Math.PI * 2); ctx.fill();
      break;
    default:
      ctx.fillStyle = '#999'; ctx.fillRect(-10 * u, -10 * u, 20 * u, 20 * u);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- characters
function drawPerson(ctx, x, y, color, cloak, scale = 1, glow = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (glow) {
    const g = ctx.createRadialGradient(0, -60, 4, 0, -60, 70);
    g.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    g.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -60, 70, 0, Math.PI * 2); ctx.fill();
  }
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  // cloak
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-20, -52, -10, -66); ctx.lineTo(10, -66); ctx.quadraticCurveTo(20, -52, 16, 0); ctx.closePath(); ctx.fill();
  // head + hood
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -74, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, -76, 14, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -76); ctx.lineTo(-10, -92); ctx.lineTo(10, -92); ctx.lineTo(14, -76); ctx.closePath(); ctx.fill();
  // lantern in hand
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(14, -48); ctx.lineTo(24, -40); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(26, -36, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawNpc(ctx, npc, t) {
  const bob = Math.sin(t * 2 + npc.x) * 2;
  const colors = { bram: ['#7a5a9a', '#5a4a7a'], sari: ['#c96a5a', '#e8b13a'], doru: ['#4a5a6a', '#3a3a3a'], nia: ['#4aa8c8', '#7ad8e8'] };
  const [c, cloak] = colors[npc.id] || ['#888', '#666'];
  ctx.save();
  if (npc.id === 'nia') {
    const g = ctx.createRadialGradient(npc.x, npc.y - 60, 4, npc.x, npc.y - 60, 90);
    g.addColorStop(0, 'rgba(140, 220, 255, 0.5)');
    g.addColorStop(1, 'rgba(140, 220, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(npc.x, npc.y - 60, 90, 0, Math.PI * 2); ctx.fill();
  }
  ctx.translate(0, bob);
  drawPerson(ctx, npc.x, npc.y, c, cloak, 1, npc.id === 'nia');
  // name tag
  ctx.fillStyle = 'rgba(20, 16, 8, 0.65)';
  ctx.font = "600 13px Georgia, serif";
  const tw = ctx.measureText(npc.name).width + 18;
  rr(ctx, npc.x - tw / 2, npc.y - 118, tw, 22, 11); ctx.fill();
  text(ctx, npc.name, npc.x, npc.y - 102, 13, '#ffe9b0', 'center');
  ctx.restore();
}

// ---------------------------------------------------------------- scenes
function paintSky(ctx, room, t) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, room.sky[0]);
  g.addColorStop(1, room.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  // sun or moon
  if (room.id === 'shrine') {
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath(); ctx.arc(1080, 110, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(242, 234, 216, 0.25)';
    ctx.beginPath(); ctx.arc(1080, 110, 70, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath(); ctx.arc(1080, 100, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 201, 0.35)';
    ctx.beginPath(); ctx.arc(1080, 100, 64, 0, Math.PI * 2); ctx.fill();
  }
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 430 + t * 6) % (VIEW_W + 240)) - 120;
    ctx.beginPath(); ctx.ellipse(cx, 80 + i * 46, 70, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 40, 88 + i * 46, 50, 16, 0, 0, Math.PI * 2); ctx.fill();
  }
  // hills
  ctx.fillStyle = 'rgba(90, 110, 70, 0.45)';
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.quadraticCurveTo(300, GROUND_Y - 90, 640, GROUND_Y - 30); ctx.quadraticCurveTo(980, GROUND_Y - 80, VIEW_W, GROUND_Y - 20); ctx.lineTo(VIEW_W, GROUND_Y); ctx.closePath(); ctx.fill();
}

function paintGround(ctx, room) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  g.addColorStop(0, room.ground);
  g.addColorStop(1, room.ground2);
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 24; i++) {
    const x = (i * 137) % VIEW_W;
    const y = GROUND_Y + 20 + ((i * 53) % 200);
    ctx.beginPath(); ctx.ellipse(x, y, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function house(ctx, x, y, w, h, wall, roof) {
  ctx.fillStyle = wall; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + w / 2, y - 60); ctx.lineTo(x + w + 14, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + w / 2 - 14, y + h - 60, 28, 44);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x + 18, y + 30, 26, 26);
  ctx.fillRect(x + w - 44, y + 30, 26, 26);
}

function paintRoomDressing(ctx, room, state, t) {
  const id = room.id;
  if (id === 'square') {
    house(ctx, 60, 300, 150, 180, '#e8c9a0', '#a85a3a');
    house(ctx, 1070, 300, 150, 180, '#d8b890', '#8a4a3a');
    // notice board
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(985, 330, 110, 110);
    ctx.fillStyle = '#f2e3c2'; ctx.fillRect(993, 338, 94, 94);
    ctx.fillStyle = '#b0492f'; ctx.fillRect(1005, 350, 70, 18);
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(1005, 376, 70, 6); ctx.fillRect(1005, 388, 70, 6); ctx.fillRect(1005, 400, 46, 6);
    // well
    ctx.fillStyle = '#8a8a8a'; ctx.beginPath(); ctx.ellipse(245, 480, 66, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.ellipse(245, 474, 52, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(185, 380, 12, 100); ctx.fillRect(295, 380, 12, 100);
    ctx.fillStyle = '#a85a3a'; ctx.beginPath(); ctx.moveTo(175, 384); ctx.lineTo(245, 340); ctx.lineTo(315, 384); ctx.closePath(); ctx.fill();
    if (flag(state, 'coinFished')) { ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(245, 470, 8, 0, Math.PI * 2); ctx.fill(); }
    // flower pot with key hint
    ctx.fillStyle = '#b0492f'; ctx.beginPath(); ctx.moveTo(1060, 500); ctx.lineTo(1140, 500); ctx.lineTo(1130, 540); ctx.lineTo(1070, 540); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a8a3a'; ctx.beginPath(); ctx.arc(1080, 490, 16, 0, Math.PI * 2); ctx.arc(1100, 482, 18, 0, Math.PI * 2); ctx.arc(1120, 490, 16, 0, Math.PI * 2); ctx.fill();
    if (!state.taken.has('pot')) { ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(1100, 470, 5, 0, Math.PI * 2); ctx.fill(); }
    // dry fountain
    ctx.fillStyle = '#9a9a9a'; ctx.beginPath(); ctx.ellipse(490, 500, 70, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a7a7a'; ctx.fillRect(482, 430, 16, 70); ctx.fillStyle = '#b8b8b8'; ctx.beginPath(); ctx.ellipse(490, 428, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
    // festival banners
    ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(240, 300); ctx.quadraticCurveTo(640, 260, 1040, 300); ctx.stroke();
    const cols = ['#d84a4a', '#e8a13a', '#5a9a6a', '#4a7ab8'];
    for (let i = 0; i < 9; i++) {
      const bx = 300 + i * 80;
      const by = 300 - Math.sin((bx - 240) / 800 * Math.PI) * 26;
      ctx.fillStyle = cols[i % 4];
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 17, by + 34); ctx.closePath(); ctx.fill();
    }
  } else if (id === 'mill') {
    // mill building
    ctx.fillStyle = '#c9a06a'; ctx.fillRect(520, 280, 240, 240);
    ctx.fillStyle = '#8a4a3a'; ctx.beginPath(); ctx.moveTo(500, 284); ctx.lineTo(640, 200); ctx.lineTo(780, 284); ctx.closePath(); ctx.fill();
    ctx.fillStyle = flag(state, 'millOpen') ? '#ffe9a8' : '#3a2a18';
    ctx.fillRect(600, 380, 80, 140);
    ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 3; ctx.strokeRect(600, 380, 80, 140);
    if (flag(state, 'millOpen')) { ctx.fillStyle = '#5a3a2a'; ctx.fillRect(600, 380, 80, 10); }
    // wheel
    ctx.save(); ctx.translate(985, 430);
    if (flag(state, 'wheelOn')) ctx.rotate(t * 0.6);
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = '#7ab8d8'; ctx.fillRect(920, 500, 130, 30);
    // sacks
    ctx.fillStyle = '#c9b18a';
    ctx.beginPath(); ctx.ellipse(230, 500, 60, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(300, 510, 50, 28, 0, 0, Math.PI * 2); ctx.fill();
    // chest
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(330, 480, 110, 60); ctx.fillStyle = '#a87c4a'; ctx.fillRect(330, 480, 110, 18);
    ctx.fillStyle = '#c9a227'; ctx.fillRect(378, 495, 14, 22);
    // rope
    ctx.strokeStyle = '#b89a6a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(1125, 510, 24, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(1125, 510, 14, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'bakery') {
    house(ctx, 60, 300, 200, 220, '#e8b890', '#a85a3a');
    // oven
    ctx.fillStyle = '#8a4a3a'; ctx.fillRect(180, 340, 180, 180);
    ctx.fillStyle = '#3a2a18'; ctx.beginPath(); ctx.arc(270, 460, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(270, 470, 30, 0, Math.PI); ctx.fill();
    // shelf with honey
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(1000, 340, 140, 12); ctx.fillRect(1000, 410, 140, 12);
    if (!state.taken.has('shelf')) { ctx.fillStyle = '#e8a13a'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(1030 + i * 40, 322, 12, 0, Math.PI * 2); ctx.fill(); } }
    ctx.fillStyle = '#e8a13a'; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(1040 + i * 40, 392, 12, 0, Math.PI * 2); ctx.fill(); }
    // counter
    ctx.fillStyle = '#a87c4a'; ctx.fillRect(420, 470, 180, 70);
    ctx.fillStyle = '#f2e3c2'; ctx.fillRect(420, 462, 180, 10);
    ctx.fillStyle = '#d89a4a'; ctx.beginPath(); ctx.ellipse(470, 458, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(540, 458, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'forge') {
    ctx.fillStyle = '#5a3a2a'; ctx.fillRect(60, 280, 1160, 40);
    ctx.fillStyle = '#8a4a3a'; ctx.fillRect(180, 320, 200, 200);
    ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(280, 420, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(280, 420, 22, 0, Math.PI * 2); ctx.fill();
    // anvil
    ctx.fillStyle = '#3a3a3a'; ctx.fillRect(400, 470, 110, 26); ctx.fillRect(430, 496, 50, 40); ctx.fillRect(410, 534, 90, 10);
    // bellows
    ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(980, 480); ctx.lineTo(1100, 440); ctx.lineTo(1100, 520); ctx.closePath(); ctx.fill();
    // quench barrel
    ctx.fillStyle = '#4a5a6a'; ctx.fillRect(190, 460, 110, 80); ctx.fillStyle = '#7ab8d8'; ctx.beginPath(); ctx.ellipse(245, 462, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
    // sparks
    ctx.fillStyle = '#ffd23a';
    for (let i = 0; i < 6; i++) {
      const sx = 280 + Math.sin(t * 3 + i * 2.1) * 30;
      const sy = 400 - ((t * 40 + i * 23) % 90);
      ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === 'dock') {
    // water
    ctx.fillStyle = '#4a8ab8'; ctx.fillRect(0, 560, VIEW_W, 120);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 5; i++) {
      const wx = ((i * 260 + t * 24) % (VIEW_W + 200)) - 100;
      ctx.beginPath(); ctx.ellipse(wx, 600 + i * 18, 60, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    // dock planks
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(520, 470, 400, 90);
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(520 + i * 66, 470); ctx.lineTo(520 + i * 66, 560); ctx.stroke(); }
    // shed
    ctx.fillStyle = '#a87c4a'; ctx.fillRect(170, 360, 150, 160);
    ctx.fillStyle = '#6a4a3a'; ctx.beginPath(); ctx.moveTo(160, 364); ctx.lineTo(245, 300); ctx.lineTo(330, 364); ctx.closePath(); ctx.fill();
    // boat
    ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.moveTo(1080, 500); ctx.lineTo(1220, 500); ctx.lineTo(1190, 540); ctx.lineTo(1110, 540); ctx.closePath(); ctx.fill();
    // bottle in mud
    if (!state.taken.has('bottle')) { ctx.fillStyle = '#5a8a5a'; ctx.beginPath(); ctx.arc(490, 520, 12, 0, Math.PI * 2); ctx.fill(); }
    // nia's ripples
    if (flag(state, 'niaHere')) {
      ctx.strokeStyle = 'rgba(180, 230, 255, 0.7)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(935, 510, 60 + Math.sin(t * 2) * 8, 14, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (id === 'willow') {
    // big willow
    ctx.strokeStyle = '#5a4a2a'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.moveTo(430, 540); ctx.quadraticCurveTo(420, 380, 380, 260); ctx.stroke();
    ctx.strokeStyle = '#6a8a4a'; ctx.lineWidth = 10;
    for (let i = 0; i < 7; i++) {
      const bx = 330 + i * 26;
      ctx.beginPath(); ctx.moveTo(380 + (i - 3) * 14, 280); ctx.quadraticCurveTo(bx, 380, bx - 10, 500 + (i % 2) * 10); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(90, 150, 70, 0.8)';
    ctx.beginPath(); ctx.ellipse(400, 230, 150, 70, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(300, 280, 90, 50, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(500, 280, 90, 50, 0, 0, Math.PI * 2); ctx.fill();
    // paper lantern
    const lit = flag(state, 'willowLit');
    if (lit) {
      const g = ctx.createRadialGradient(815, 310, 4, 815, 310, 90);
      g.addColorStop(0, 'rgba(255, 210, 110, 0.7)');
      g.addColorStop(1, 'rgba(255, 210, 110, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(815, 310, 90, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(815, 250); ctx.lineTo(815, 280); ctx.stroke();
    ctx.fillStyle = lit ? '#ffb13a' : '#f2e3c2';
    ctx.beginPath(); ctx.ellipse(815, 315, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b0492f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(815, 300, 34, 10, 0, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(815, 330, 34, 10, 0, 0, Math.PI); ctx.stroke();
    // bench + stones
    ctx.fillStyle = '#9a9a9a'; ctx.fillRect(560, 490, 130, 26); ctx.fillRect(575, 516, 16, 24); ctx.fillRect(660, 516, 16, 24);
    ctx.fillStyle = '#b8b8b8';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(930 + i * 60, 520 + (i % 2) * 14, 34, 14, 0, 0, Math.PI * 2); ctx.fill(); }
  } else if (id === 'library') {
    // shelves
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(180, 250, 220, 290);
    const cols = ['#b0492f', '#4a7ab8', '#5a9a6a', '#e8a13a', '#7a5a9a'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
      ctx.fillStyle = cols[(r + c) % 5];
      ctx.fillRect(192 + c * 30, 264 + r * 68, 22, 52);
    }
    // desk + candle
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(620, 470, 200, 16); ctx.fillRect(640, 486, 14, 54); ctx.fillRect(786, 486, 14, 54);
    if (!state.taken.has('desk')) {
      ctx.fillStyle = '#f5efdd'; ctx.fillRect(700, 428, 12, 42);
      ctx.fillStyle = '#ffb13a'; ctx.beginPath(); ctx.ellipse(706, 422, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f2e3c2'; ctx.beginPath(); ctx.moveTo(660, 470); ctx.lineTo(760, 470); ctx.lineTo(740, 440); ctx.lineTo(680, 440); ctx.closePath(); ctx.fill();
    // globe
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(1070, 500, 10, 40);
    ctx.fillStyle = '#4a7ab8'; ctx.beginPath(); ctx.arc(1075, 460, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a9a6a'; ctx.beginPath(); ctx.ellipse(1060, 450, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1092, 478, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'shrine') {
    // hill + shrine platform
    ctx.fillStyle = '#6a5a8a'; ctx.beginPath(); ctx.ellipse(640, 540, 420, 60, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a7ab8'; ctx.fillRect(560, 200, 160, 300);
    ctx.fillStyle = '#4a3a6a'; ctx.beginPath(); ctx.moveTo(540, 204); ctx.lineTo(640, 140); ctx.lineTo(740, 204); ctx.closePath(); ctx.fill();
    // grand lantern
    const lit = flag(state, 'shrineLit');
    if (lit) {
      const g = ctx.createRadialGradient(640, 330, 10, 640, 330, 260);
      g.addColorStop(0, 'rgba(255, 210, 110, 0.85)');
      g.addColorStop(1, 'rgba(255, 210, 110, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(640, 330, 260, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lit ? '#ffb13a' : '#3a2a4a';
    ctx.beginPath(); ctx.ellipse(640, 330, 56, 84, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8a23a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#d8a23a'; ctx.fillRect(620, 240, 40, 14); ctx.fillRect(620, 410, 40, 14);
    // bowls
    const bowls = [
      { x: 425, filled: flag(state, 'bowlMoon'), col: '#bfe8ff' },
      { x: 855, filled: flag(state, 'bowlCandle'), col: '#ffe9a8' },
      { x: 640, filled: flag(state, 'bowlLantern'), col: '#ffb13a' },
    ];
    for (const b of bowls) {
      ctx.fillStyle = '#8a7ab8'; ctx.beginPath(); ctx.ellipse(b.x, 520, 46, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a4a72'; ctx.beginPath(); ctx.ellipse(b.x, 516, 38, 12, 0, 0, Math.PI * 2); ctx.fill();
      if (b.filled) { ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, 512, 10, 0, Math.PI * 2); ctx.fill(); }
    }
    // fireflies when lit
    if (lit) {
      ctx.fillStyle = '#ffe9a8';
      for (let i = 0; i < 14; i++) {
        const fx = 300 + ((i * 97 + t * 30) % 680);
        const fy = 200 + ((i * 61 + t * 18) % 260);
        ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

// ---------------------------------------------------------------- hotspot markers
function paintHotspots(ctx, room, state, t, hoverId) {
  for (const hs of [...room.hotspots, ...room.exits]) {
    if (hs.kind === 'item' && state.taken.has(hs.id)) continue;
    if (hs.kind === 'npc' && hs.npc === 'nia' && !flag(state, 'niaHere')) continue;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3 + hs.x);
    const isHover = hoverId === hs.id;
    const cx = hs.x + hs.w / 2;
    const cy = hs.y - 8;
    // marker dot above hotspot
    ctx.fillStyle = isHover ? '#ffd23a' : `rgba(255, 210, 58, ${0.55 + pulse * 0.4})`;
    ctx.beginPath(); ctx.arc(cx, cy, isHover ? 9 : 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a18';
    ctx.font = "700 11px Georgia, serif";
    ctx.textAlign = 'center';
    ctx.fillText('✦', cx, cy + 4);
    // outline on hover
    if (isHover) {
      ctx.strokeStyle = '#ffd23a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, hs.x, hs.y, hs.w, hs.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // label (above the hotspot when it sits low, so it never collides with the inventory strip)
    const labelBelow = hs.y + hs.h + 28 < 696;
    const ly = labelBelow ? hs.y + hs.h + 4 : hs.y - 30;
    ctx.font = "600 14px Georgia, serif";
    const w = ctx.measureText(hs.label).width + 16;
    ctx.fillStyle = 'rgba(20, 16, 8, 0.72)';
    rr(ctx, cx - w / 2, ly, w, 24, 12); ctx.fill();
    text(ctx, hs.label, cx, ly + 17, 14, isHover ? '#ffd23a' : '#f2e3c2', 'center');
    // exit arrows
    if (hs.kind === 'exit') {
      ctx.fillStyle = '#ffe9b0';
      ctx.font = "700 20px Georgia, serif";
      ctx.textAlign = 'center';
      const arrow = hs.to === 'square' ? '▼' : hs.y < 200 ? '▲' : hs.x < 100 ? '◀' : hs.x > 1100 ? '▶' : '▼';
      ctx.fillText(arrow, cx, hs.y + hs.h / 2 + 8);
    }
  }
}

// ---------------------------------------------------------------- HUD
function paintHud(ctx, state, t) {
  // top bar: room name + objective
  ctx.fillStyle = 'rgba(20, 16, 8, 0.78)';
  rr(ctx, 16, 12, 560, 56, 12); ctx.fill();
  const room = ROOMS[state.room];
  text(ctx, room.name, 32, 38, 22, '#ffe9b0');
  text(ctx, room.blurb, 32, 58, 13, '#d8c9a8', 'left', '500');
  // quest log
  const done = QUESTS.filter((q) => questDone(state, q.id)).length;
  ctx.fillStyle = 'rgba(20, 16, 8, 0.78)';
  rr(ctx, VIEW_W - 316, 12, 300, 30 + QUESTS.length * 20 + 8, 12); ctx.fill();
  text(ctx, `Quests  ${done}/${QUESTS.length}`, VIEW_W - 300, 36, 15, '#ffe9b0');
  QUESTS.forEach((q, i) => {
    const y = 58 + i * 20;
    ctx.fillStyle = questDone(state, q.id) ? '#8ad88a' : '#d8c9a8';
    ctx.font = "500 13px Georgia, serif";
    ctx.textAlign = 'left';
    ctx.fillText(`${questDone(state, q.id) ? '✓' : '○'} ${q.title}`, VIEW_W - 300, y);
  });
  // floating message
  if (state.message && state.messageT > 0) {
    ctx.font = "600 15px Georgia, serif";
    const w = ctx.measureText(state.message).width + 28;
    ctx.fillStyle = 'rgba(20, 16, 8, 0.8)';
    rr(ctx, (VIEW_W - w) / 2, 84, w, 32, 16); ctx.fill();
    text(ctx, state.message, VIEW_W / 2, 106, 15, '#ffe9b0', 'center');
  }
}

function paintDialog(ctx, state) {
  if (!state.dialogOpen || state.dialog.length === 0) return;
  const line = state.dialog[0];
  const y = 596;
  ctx.fillStyle = 'rgba(24, 18, 10, 0.92)';
  rr(ctx, 90, y, VIEW_W - 180, 92, 14); ctx.fill();
  ctx.strokeStyle = '#d8a23a'; ctx.lineWidth = 2;
  rr(ctx, 90, y, VIEW_W - 180, 92, 14); ctx.stroke();
  text(ctx, line.speaker, 116, y + 30, 16, '#ffd23a');
  wrapText(ctx, line.text, 116, y + 58, VIEW_W - 280, 22, 16, '#f5efdd');
  text(ctx, 'click / Space ▸', VIEW_W - 130, y + 76, 12, '#b8a888', 'right', '500');
}

function paintInventory(ctx, state, t) {
  const y = 700;
  ctx.fillStyle = 'rgba(20, 16, 8, 0.88)';
  rr(ctx, 16, y, VIEW_W - 32, 84, 14); ctx.fill();
  ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1.5;
  rr(ctx, 16, y, VIEW_W - 32, 84, 14); ctx.stroke();
  text(ctx, 'INVENTORY', 36, y + 28, 13, '#c9b890', 'left', '700');
  const hint = state.selected
    ? `Using: ${ITEMS[state.selected].name} — click a hotspot`
    : 'Click an item, then click the world to use it';
  ctx.font = "500 12px Georgia, serif";
  ctx.fillStyle = '#a89878';
  ctx.textAlign = 'left';
  ctx.fillText(hint, 36, y + 54);
  if (state.selected) ctx.fillText('Click the item again to put it away', 36, y + 70);
  state.inventory.forEach((id, i) => {
    const x = 260 + i * 76;
    const sel = state.selected === id;
    ctx.fillStyle = sel ? 'rgba(255, 210, 58, 0.35)' : 'rgba(255, 255, 255, 0.08)';
    rr(ctx, x, y + 10, 64, 64, 10); ctx.fill();
    ctx.strokeStyle = sel ? '#ffd23a' : '#8a7a5a';
    ctx.lineWidth = sel ? 3 : 1.5;
    rr(ctx, x, y + 10, 64, 64, 10); ctx.stroke();
    drawItemIcon(ctx, ITEMS[id].icon, x + 32, y + 34, 40);
    ctx.font = "500 11px Georgia, serif";
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2e3c2';
    ctx.fillText(ITEMS[id].name, x + 32, y + 68);
  });
  // hovered item description
  if (state.hoverItem) {
    const item = ITEMS[state.hoverItem];
    if (item) {
      ctx.font = "500 13px Georgia, serif";
      const w = ctx.measureText(item.desc).width + 24;
      ctx.fillStyle = 'rgba(20, 16, 8, 0.92)';
      rr(ctx, VIEW_W / 2 - w / 2, y - 34, w, 28, 10); ctx.fill();
      text(ctx, item.desc, VIEW_W / 2, y - 15, 13, '#ffe9b0', 'center', '500');
    }
  }
}

function paintTitle(ctx, t) {
  ctx.fillStyle = 'rgba(16, 10, 24, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const g = ctx.createRadialGradient(640, 300, 10, 640, 300, 420);
  g.addColorStop(0, 'rgba(255, 210, 110, 0.25)');
  g.addColorStop(1, 'rgba(255, 210, 110, 0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'The Lanterns of', 640, 240, 44, '#f2e3c2', 'center');
  text(ctx, 'WILLOW CREEK', 640, 310, 72, '#ffd23a', 'center', '700');
  text(ctx, 'A point-and-click tale of light, lost and found', 640, 352, 20, '#d8c9a8', 'center', '500');
  wrapText(ctx, 'The festival lanterns have gone dark, and the creek has gone quiet. You are Mira, keeper of the old lantern. Find the map, trade with the village, win the river’s moonstone — and light the Grand Lantern before the festival ends.', 340, 420, 600, 28, 17, '#f5efdd');
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255, 210, 58, ${pulse})`;
  rr(ctx, 490, 560, 300, 56, 28); ctx.fill();
  text(ctx, 'Click to begin', 640, 596, 22, '#3a2a18', 'center', '700');
  text(ctx, 'Click to walk · click a glowing ✦ hotspot to use it · click an inventory item, then a hotspot, to use it', 640, 660, 14, '#b8a888', 'center', '500');
  text(ctx, 'Keyboard: arrows/WASD walk · Tab cycles hotspots · Enter uses · 1–9 selects items · Esc closes', 640, 686, 14, '#b8a888', 'center', '500');
}

function paintEnd(ctx, state) {
  ctx.fillStyle = 'rgba(16, 10, 24, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'THE LIGHTS RETURN', 640, 300, 56, '#ffd23a', 'center', '700');
  text(ctx, 'Willow Creek glows again — and so does the creek, the mill, and every window in the village.', 640, 350, 19, '#f5efdd', 'center', '500');
  text(ctx, `Quests complete: ${state.questsDone.size}/${QUESTS.length}   ·   Interactions: ${state.moves}`, 640, 400, 17, '#d8c9a8', 'center', '500');
  text(ctx, 'Thank you for playing. Click to play again.', 640, 470, 18, '#ffe9b0', 'center', '500');
}

// ---------------------------------------------------------------- main draw
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  function draw(state, screen, t) {
    const room = ROOMS[state.room];
    paintSky(ctx, room, t);
    paintRoomDressing(ctx, room, state, t);
    paintGround(ctx, room);
    // NPCs (nia only when present)
    for (const npcId of room.npcs) {
      if (npcId === 'nia' && !flag(state, 'niaHere')) continue;
      drawNpc(ctx, NPCS[npcId], t);
    }
    // player (Mira) with lantern glow
    const p = state.player;
    const bob = p.walking ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 2) * 1.5;
    ctx.save();
    ctx.translate(0, -bob);
    drawPerson(ctx, p.x, p.y, '#b0492f', '#7a3a5a', 1, true);
    ctx.restore();
    paintHotspots(ctx, room, state, t, state.hover);
    paintHud(ctx, state, t);
    paintDialog(ctx, state);
    paintInventory(ctx, state, t);
    if (screen === SCREEN_TITLE) paintTitle(ctx, t);
    if (screen === SCREEN_END || state.won) paintEnd(ctx, state);
  }
  return { draw };
}
