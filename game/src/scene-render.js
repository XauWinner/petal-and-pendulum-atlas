// Panel rendering: one glasshouse room, drawn whole — sky through the window
// motif, wall pattern, shelves, hanging vines, string lights, tiled floor —
// then its keepsakes. Both panels share this painter, so the twins match
// everywhere except where a difference was planted.

import { mulberry32 } from './random.js';
import { drawKeepsake, shade } from './keepsakes.js';
import { PANEL_W, PANEL_H } from './differences.js';

function windowPath(ctx, motif, x, y, w, h) {
  ctx.beginPath();
  if (motif === 'round') {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (motif === 'hex') {
    const cx = x + w / 2, cy = y + h / 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const px = cx + Math.cos(a) * w * 0.52, py = cy + Math.sin(a) * h * 0.52;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (motif === 'gothic') {
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h * 0.42);
    ctx.quadraticCurveTo(x, y + h * 0.08, x + w / 2, y);
    ctx.quadraticCurveTo(x + w, y + h * 0.08, x + w, y + h * 0.42);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  } else {
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }
}

function drawSky(ctx, plate, x, y, w, h) {
  const { palette } = plate;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, palette.sky[0]);
  sky.addColorStop(1, palette.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  const rng = mulberry32(plate.seed + 99);
  const night = plate.motif === 'gothic' && plate.seed % 3 === 0 || palette.sky[1] === '#171233' || palette.sky[1] === '#101736';
  if (night) {
    ctx.fillStyle = 'rgba(255,250,220,0.9)';
    for (let i = 0; i < 46; i++) {
      ctx.beginPath();
      ctx.arc(x + rng() * w, y + rng() * h * 0.7, 0.8 + rng() * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fdf6d8';
    ctx.beginPath(); ctx.arc(x + w * 0.74, y + h * 0.24, 21, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = palette.sky[0];
    ctx.beginPath(); ctx.arc(x + w * 0.74 + 11, y + h * 0.24 - 6, 18, 0, Math.PI * 2); ctx.fill();
  } else {
    const sun = ctx.createRadialGradient(x + w * 0.72, y + h * 0.26, 4, x + w * 0.72, y + h * 0.26, 74);
    sun.addColorStop(0, 'rgba(255,250,215,0.98)');
    sun.addColorStop(0.35, 'rgba(255,236,170,0.75)');
    sun.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [cx, cy, s] of [[0.24, 0.2, 1], [0.52, 0.13, 0.7], [0.84, 0.42, 0.8]]) {
      ctx.beginPath();
      ctx.ellipse(x + w * cx, y + h * cy, 30 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(x + w * cx + 18 * s, y + h * cy + 3, 20 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // distant rooftops and hills through the glass
  ctx.fillStyle = 'rgba(70,90,80,0.4)';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  for (let i = 0; i <= 8; i++) {
    ctx.lineTo(x + (w / 8) * i, y + h * (0.78 + Math.sin(i * 1.7 + plate.seed) * 0.07));
  }
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(60,70,90,0.45)';
  const rng2 = mulberry32(plate.seed + 7);
  for (let i = 0; i < 7; i++) {
    const bx = x + rng2() * w * 0.92, bw = 22 + rng2() * 30, bh = 26 + rng2() * 44;
    ctx.fillRect(bx, y + h - bh, bw, bh);
    ctx.beginPath();
    ctx.moveTo(bx - 3, y + h - bh); ctx.lineTo(bx + bw / 2, y + h - bh - 13); ctx.lineTo(bx + bw + 3, y + h - bh);
    ctx.closePath(); ctx.fill();
  }
}

export function drawRoom(ctx, plate) {
  const { palette } = plate;
  const wall = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  wall.addColorStop(0, palette.wall);
  wall.addColorStop(1, palette.wallDeep);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // wallpaper sprigs
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 10; col++) {
      const x = 30 + col * 62 + (row % 2) * 31, y = 26 + row * 58;
      ctx.beginPath(); ctx.ellipse(x, y, 4.5, 8, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 8, y + 4, 4, 7, -0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // three windows of the plate's motif
  for (const wx of [36, 222, 408]) {
    ctx.save();
    windowPath(ctx, plate.motif, wx, 22, 156, 238);
    ctx.clip();
    drawSky(ctx, plate, wx, 22, 156, 238);
    ctx.restore();
    windowPath(ctx, plate.motif, wx, 22, 156, 238);
    ctx.strokeStyle = palette.trim; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,220,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = palette.trim; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(wx + 78, 26); ctx.lineTo(wx + 78, 258);
    ctx.moveTo(wx + 4, 142); ctx.lineTo(wx + 152, 142);
    ctx.stroke();
  }
  // string lights across the top
  const rng = mulberry32(plate.seed + 31);
  ctx.strokeStyle = 'rgba(40,30,20,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(PANEL_W / 2, 52, PANEL_W, 12);
  ctx.stroke();
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = t * PANEL_W;
    const y = 12 + Math.sin(t * Math.PI) * 30 + rng() * 2;
    const glow = ctx.createRadialGradient(x, y + 7, 1, x, y + 7, 15);
    glow.addColorStop(0, 'rgba(255,224,140,0.85)');
    glow.addColorStop(1, 'rgba(255,224,140,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y + 7, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 3 === 0 ? palette.accent : '#ffe9a8';
    ctx.beginPath(); ctx.arc(x, y + 7, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,64,25,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // hanging vines at the edges
  for (const vineX of [16, PANEL_W - 16]) {
    ctx.strokeStyle = 'rgba(46,94,52,0.85)'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(vineX, 0);
    ctx.quadraticCurveTo(vineX + (vineX < 100 ? 14 : -14), 150, vineX, 300);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const y = 26 + i * 32;
      const sway = Math.sin(i * 1.3 + vineX) * 8;
      ctx.fillStyle = i % 2 ? '#3e7d44' : '#57a05a';
      ctx.beginPath();
      ctx.ellipse(vineX + sway + (vineX < 100 ? 9 : -9), y, 10, 5.4, vineX < 100 ? 0.6 : -0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // shelves with brackets
  for (const shelfY of [196, 322, 448]) {
    ctx.fillStyle = 'rgba(30,20,12,0.3)';
    ctx.fillRect(14, shelfY + 11, PANEL_W - 28, 7);
    const wood = ctx.createLinearGradient(0, shelfY, 0, shelfY + 13);
    wood.addColorStop(0, shade(palette.floor, 34));
    wood.addColorStop(1, palette.floor);
    ctx.fillStyle = wood;
    ctx.beginPath(); ctx.roundRect(10, shelfY, PANEL_W - 20, 13, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(40,26,14,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(16, shelfY + 4); ctx.lineTo(PANEL_W - 16, shelfY + 4); ctx.stroke();
    ctx.fillStyle = palette.trim;
    for (const bx of [54, 300, 546]) {
      ctx.beginPath();
      ctx.moveTo(bx - 9, shelfY + 13); ctx.lineTo(bx + 9, shelfY + 13); ctx.lineTo(bx, shelfY + 30);
      ctx.closePath(); ctx.fill();
    }
  }
  // tiled floor and rug
  ctx.fillStyle = palette.floor;
  ctx.fillRect(0, 468, PANEL_W, PANEL_H - 468);
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,246,220,0.16)' : 'rgba(30,20,12,0.16)';
    ctx.beginPath();
    ctx.moveTo(i * 54 - 30, PANEL_H);
    ctx.lineTo(i * 54 + 6, 468);
    ctx.lineTo(i * 54 + 60, 468);
    ctx.lineTo(i * 54 + 42, PANEL_H);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = palette.accent;
  ctx.beginPath(); ctx.ellipse(PANEL_W / 2, 500, 168, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = palette.trim; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(PANEL_W / 2, 500, 150, 13, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,246,220,0.8)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(190 + i * 28, 500, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // warm vignette unifies the room
  const vignette = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, 190, PANEL_W / 2, PANEL_H / 2, 460);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(24,14,8,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// Draw a full panel: room, hanging pieces on their cords, shelf keepsakes.
export function drawPanel(ctx, plate, keepsakes) {
  drawRoom(ctx, plate);
  for (const object of keepsakes) {
    if (object.hanging && !object.hidden) {
      ctx.strokeStyle = 'rgba(40,30,20,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(object.x, 30); ctx.lineTo(object.x, object.y - 78 * object.size); ctx.stroke();
    }
  }
  const sorted = [...keepsakes].sort((a, b) => a.y - b.y);
  for (const object of sorted) drawKeepsake(ctx, object);
}
