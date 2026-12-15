// Frame and furniture: the brass HUD with counter, clock and score, the tool
// buttons, the atlas album of sixteen plates, and the win / lose / pause
// overlays. Everything the player reads is drawn here.

import { PLATES, TOTAL_DIFFERENCES, plateDifficultyLabel } from './plates.js';
import { PANEL_W, PANEL_H, buildPlateScene } from './differences.js';
import { drawPanel } from './scene-render.js';
import { drawFoundMarker, drawHintPulse, drawReticle } from './effects.js';
import { remainingCount, TOOL_COSTS } from './state.js';
import { formatClock } from './random.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const LEFT_PANEL = { x: 28, y: 92 };
export const RIGHT_PANEL = { x: 652, y: 92 };

export const TOOL_BUTTONS = [
  { id: 'hint', label: 'Hint', key: 'H', cost: TOOL_COSTS.hint, x: 28, y: 640, w: 150, h: 52 },
  { id: 'loupe', label: 'Twin loupe', key: 'L', cost: TOOL_COSTS.loupe, x: 190, y: 640, w: 178, h: 52 },
  { id: 'blink', label: 'Blink compare', key: 'B', cost: TOOL_COSTS.blink, x: 380, y: 640, w: 196, h: 52 },
  { id: 'pause', label: 'Pause', key: 'P', cost: 0, x: 1046, y: 640, w: 104, h: 52 },
  { id: 'album', label: 'Atlas', key: 'Esc', cost: 0, x: 1162, y: 640, w: 90, h: 52 },
];

const panelCanvasCache = new Map();

export function panelCanvas(plateIndex, side) {
  const key = `${plateIndex}:${side}`;
  if (!panelCanvasCache.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = PANEL_W;
    canvas.height = PANEL_H;
    const scene = buildPlateScene(PLATES[plateIndex], plateIndex);
    drawPanel(canvas.getContext('2d'), PLATES[plateIndex], side === 'left' ? scene.left : scene.right);
    panelCanvasCache.set(key, canvas);
  }
  return panelCanvasCache.get(key);
}

function rounded(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function text(ctx, value, x, y, font, colour, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function drawBackdrop(ctx) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#22331f');
  bg.addColorStop(0.55, '#182619');
  bg.addColorStop(1, '#101a10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,230,170,0.05)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % VIEW_W, y = (i * 97) % VIEW_H;
    ctx.beginPath(); ctx.ellipse(x, y, 9, 4.5, i, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPanelFrame(ctx, origin, label, accent) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rounded(ctx, origin.x - 7, origin.y - 7, PANEL_W + 14, PANEL_H + 14, 16, '#3a2c1c', '#c9a35f');
  ctx.restore();
  rounded(ctx, origin.x - 7, origin.y - 7, PANEL_W + 14, PANEL_H + 14, 16, null, 'rgba(255,230,170,0.35)');
  rounded(ctx, origin.x + 14, origin.y - 20, 118, 26, 13, '#22331f', accent);
  text(ctx, label, origin.x + 73, origin.y - 6.5, 'bold 14px Georgia, serif', '#ffe9a8', 'center');
}

export function drawPlayFrame(ctx, run, ui) {
  drawBackdrop(ctx);
  const left = panelCanvas(run.plateIndex, 'left');
  const right = panelCanvas(run.plateIndex, 'right');
  drawPanelFrame(ctx, LEFT_PANEL, 'ORIGINAL', '#7fb069');
  drawPanelFrame(ctx, RIGHT_PANEL, 'THE TWIN', '#ef476f');
  ctx.drawImage(left, LEFT_PANEL.x, LEFT_PANEL.y);
  ctx.drawImage(right, RIGHT_PANEL.x, RIGHT_PANEL.y);

  // Blink compare: the twin flickers over the original.
  const blinking = ui.time < run.blinkUntil;
  if (blinking && Math.floor(ui.time * 3.2) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.drawImage(right, LEFT_PANEL.x, LEFT_PANEL.y);
    ctx.restore();
    rounded(ctx, LEFT_PANEL.x + 176, LEFT_PANEL.y + 16, 248, 36, 18, 'rgba(24,18,40,0.85)', '#78dcff');
    text(ctx, 'BLINK COMPARE', LEFT_PANEL.x + 300, LEFT_PANEL.y + 35, 'bold 19px Georgia, serif', '#bdefff', 'center');
  }

  // Found markers stamped on both panels, hint pulse on both too.
  run.foundOrder.forEach((differenceId, order) => {
    const d = run.scene.differences[differenceId];
    drawFoundMarker(ctx, LEFT_PANEL.x + d.x, LEFT_PANEL.y + d.y, order + 1, ui.time);
    drawFoundMarker(ctx, RIGHT_PANEL.x + d.x, RIGHT_PANEL.y + d.y, order + 1, ui.time);
  });
  if (run.hint && ui.time < run.hint.until) {
    drawHintPulse(ctx, LEFT_PANEL.x + run.hint.x, LEFT_PANEL.y + run.hint.y, ui.time);
    drawHintPulse(ctx, RIGHT_PANEL.x + run.hint.x, RIGHT_PANEL.y + run.hint.y, ui.time);
  }
  if (run.screen === 'lost') {
    for (const d of run.scene.differences) {
      if (run.found.has(d.id)) continue;
      drawHintPulse(ctx, LEFT_PANEL.x + d.x, LEFT_PANEL.y + d.y, ui.time);
      drawHintPulse(ctx, RIGHT_PANEL.x + d.x, RIGHT_PANEL.y + d.y, ui.time);
    }
  }

  // Twin loupe: one lens, magnifying the same spot in both panels at once.
  if (run.loupeOn && ui.mouse) {
    for (const [origin, image] of [[LEFT_PANEL, left], [RIGHT_PANEL, right]]) {
      const lx = Math.max(origin.x + 74, Math.min(origin.x + PANEL_W - 74, ui.mouse.x + (origin === RIGHT_PANEL ? PANEL_W + 24 : 0)));
      const ly = Math.max(origin.y + 74, Math.min(origin.y + PANEL_H - 74, ui.mouse.y));
      const sx = lx - origin.x, sy = ly - origin.y;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(lx, ly, 76, 0, Math.PI * 2);
      ctx.fillStyle = '#fdf6e0'; ctx.fill();
      ctx.clip();
      ctx.drawImage(image, sx - 42, sy - 42, 84, 84, lx - 76, ly - 76, 152, 152);
      ctx.restore();
      ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(lx, ly, 76, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,246,220,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(lx, ly, 70, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lx + 54, ly + 54); ctx.lineTo(lx + 88, ly + 88); ctx.stroke();
      text(ctx, '2.2×', lx, ly + 58, 'bold 17px Georgia, serif', '#3a2a12', 'center');
    }
  }
  if (ui.reticleVisible) {
    drawReticle(ctx, LEFT_PANEL.x + ui.reticle.x, LEFT_PANEL.y + ui.reticle.y, ui.time);
    drawReticle(ctx, RIGHT_PANEL.x + ui.reticle.x, RIGHT_PANEL.y + ui.reticle.y, ui.time);
  }
  drawTopBar(ctx, run, ui);
  drawBottomBar(ctx, run, ui);
}

function drawTopBar(ctx, run, ui) {
  rounded(ctx, 0, 0, VIEW_W, 78, 0, 'rgba(16,24,15,0.92)');
  ctx.fillStyle = '#c9a35f';
  ctx.fillRect(0, 76, VIEW_W, 2.5);
  text(ctx, 'PETAL & PENDULUM', 28, 26, 'bold 27px Georgia, serif', '#ffe9a8');
  text(ctx, `${run.plate.name} · ${run.plate.room}`, 28, 56, '16px Georgia, serif', '#cfe3c2');
  // The counter of how many remain — the biggest number on the frame.
  const leftCount = remainingCount(run);
  rounded(ctx, 512, 10, 256, 58, 29, '#fdf6e0', '#c9a35f');
  text(ctx, `${leftCount} LEFT`, 640, 33, 'bold 36px Georgia, serif', '#7a2e1d', 'center');
  text(ctx, `of ${run.scene.differences.length} differences`, 640, 58, '13.5px Georgia, serif', '#7a5a33', 'center');
  // Clock with pressure bar.
  const timed = run.mode === 'timed';
  const clockText = timed ? formatClock(run.secondsLeft) : formatClock(run.secondsUsed);
  const danger = timed && run.secondsLeft <= 30 && !run.finished;
  const pulse = danger ? 1 + Math.sin(ui.time * 8) * 0.06 : 1;
  ctx.save();
  ctx.translate(900, 30);
  ctx.scale(pulse, pulse);
  text(ctx, timed ? `⏱ ${clockText}` : `☀ ${clockText}`, 0, 0, 'bold 31px Georgia, serif', danger ? '#ff6b6b' : '#ffe9a8', 'center');
  ctx.restore();
  rounded(ctx, 812, 52, 176, 13, 6.5, 'rgba(255,246,220,0.18)');
  const fraction = timed ? Math.max(0, run.secondsLeft / run.plate.seconds) : 1;
  rounded(ctx, 812, 52, 176 * fraction, 13, 6.5, danger ? '#e63946' : fraction < 0.4 ? '#f2a03d' : '#7fb069');
  text(ctx, timed ? 'timed plate' : 'relaxed plate', 900, 71, '12.5px Georgia, serif', '#cfe3c2', 'center');
  text(ctx, `Score ${run.score.toLocaleString('en-US')}`, 1252, 27, 'bold 27px Georgia, serif', '#ffffff', 'right');
  const streakText = run.streak >= 2 ? `🔥 streak ×${run.streak}` : 'streak —';
  text(ctx, `${streakText}${run.shield ? '  🛡 shield' : ''}`, 1252, 57, '16px Georgia, serif', run.shield ? '#a8e6cf' : '#ffd9a0', 'right');
}

function drawBottomBar(ctx, run, ui) {
  for (const button of TOOL_BUTTONS) {
    const active = (button.id === 'loupe' && run.loupeOn) || (button.id === 'blink' && ui.time < run.blinkUntil);
    const hover = ui.mouse && ui.mouse.x >= button.x && ui.mouse.x <= button.x + button.w
      && ui.mouse.y >= button.y && ui.mouse.y <= button.y + button.h;
    rounded(ctx, button.x, button.y, button.w, button.h, 14,
      active ? '#7a5a1e' : hover ? '#3d5a34' : '#2c4428', active ? '#ffe45e' : '#c9a35f');
    const label = button.cost ? `${button.label}  −${button.cost}` : button.label;
    text(ctx, label, button.x + button.w / 2, button.y + 20, 'bold 17px Georgia, serif', '#fdf6e0', 'center');
    text(ctx, `key ${button.key}`, button.x + button.w / 2, button.y + 40, '12.5px Georgia, serif', '#cfe3c2', 'center');
  }
  // Progress pips for every difference on the plate.
  const total = run.scene.differences.length;
  const pipStart = 812 - (total * 26) / 2;
  for (let i = 0; i < total; i++) {
    const x = pipStart + i * 26 + 10;
    ctx.beginPath(); ctx.arc(x, 656, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < run.found.size ? '#ffd166' : 'rgba(255,246,220,0.22)';
    ctx.fill();
    ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 1.6; ctx.stroke();
    if (i < run.found.size) text(ctx, '✓', x, 657, 'bold 11px Georgia, serif', '#5e3a18', 'center');
  }
  text(ctx, run.message, 812, 688, 'italic 17px Georgia, serif', '#ffe9c9', 'center');
}

export function drawAlbum(ctx, progress, ui) {
  drawBackdrop(ctx);
  text(ctx, 'PETAL & PENDULUM', 640, 42, 'bold 44px Georgia, serif', '#ffe9a8', 'center');
  text(ctx, `The Glasshouse Atlas · 16 plates · ${TOTAL_DIFFERENCES} differences · 8 ways a twin can lie`,
    640, 80, '19px Georgia, serif', '#cfe3c2', 'center');
  const starTotal = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  rounded(ctx, 330, 98, 620, 40, 20, 'rgba(253,246,224,0.12)', '#c9a35f');
  text(ctx, `★ ${starTotal}/48 stars    ✦ ${progress.stamps.length}/16 stamps    Atlas score ${progress.totalScore.toLocaleString('en-US')}    Mode: ${progress.mode.toUpperCase()} (T)`,
    640, 119, 'bold 18px Georgia, serif', '#fdf6e0', 'center');
  const cardW = 296, cardH = 124, gap = 14, startX = 28, startY = 152;
  PLATES.forEach((plate, index) => {
    const col = index % 4, row = Math.floor(index / 4);
    const x = startX + col * (cardW + gap), y = startY + row * (cardH + 10);
    const locked = index >= progress.unlocked;
    const hover = ui.mouse && ui.mouse.x >= x && ui.mouse.x <= x + cardW && ui.mouse.y >= y && ui.mouse.y <= y + cardH;
    const selected = ui.albumCursor === index;
    rounded(ctx, x, y, cardW, cardH, 14, locked ? 'rgba(30,38,30,0.9)' : '#fdf6e0',
      selected ? '#ffe45e' : hover && !locked ? '#ffe9a8' : '#c9a35f');
    if (!locked) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(x + 8, y + 8, 128, 108, 10); ctx.clip();
      ctx.drawImage(panelCanvas(index, 'left'), x + 8, y + 8, 128, 108);
      ctx.restore();
    } else {
      text(ctx, '🔒', x + 72, y + 56, '40px Georgia, serif', '#8aa887', 'center');
      text(ctx, 'sealed', x + 72, y + 92, 'italic 15px Georgia, serif', '#8aa887', 'center');
    }
    const ink = locked ? '#8aa887' : '#3a2c1c';
    text(ctx, plate.name, x + 148, y + 26, 'bold 17.5px Georgia, serif', ink);
    text(ctx, plate.room.split('·')[0].trim(), x + 148, y + 48, '13.5px Georgia, serif', locked ? '#71856e' : '#7a5a33');
    text(ctx, `${plate.diffs} differences · ${plateDifficultyLabel(index)}`, x + 148, y + 70, '14.5px Georgia, serif', ink);
    const stars = progress.stars[index] || 0;
    text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), x + 148, y + 94, '19px Georgia, serif', '#e8a317');
    if (progress.stamps.includes(index)) {
      ctx.save();
      ctx.translate(x + cardW - 40, y + 34);
      ctx.rotate(-0.28);
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
      text(ctx, '✿', 0, -6, '17px Georgia, serif', '#c0392b', 'center');
      text(ctx, 'FOUND', 0, 10, 'bold 9.5px Georgia, serif', '#c0392b', 'center');
      ctx.restore();
    }
    if (progress.best[index]) {
      text(ctx, `best ${progress.best[index].toLocaleString('en-US')}`, x + 148, y + 112, '12.5px Georgia, serif', '#7a5a33');
    }
  });
  text(ctx, 'Click a plate or use arrow keys + Enter · T toggles timed / relaxed · M sound · Find every difference before the clock runs out',
    640, 706, '15.5px Georgia, serif', '#cfe3c2', 'center');
}

export function albumCardAt(x, y) {
  const cardW = 296, cardH = 124, gap = 14, startX = 28, startY = 152;
  for (let index = 0; index < PLATES.length; index++) {
    const cx = startX + (index % 4) * (cardW + gap);
    const cy = startY + Math.floor(index / 4) * (cardH + 10);
    if (x >= cx && x <= cx + cardW && y >= cy && y <= cy + cardH) return index;
  }
  return -1;
}

export function drawOverlay(ctx, run, progress, ui) {
  if (run.paused && !run.finished) {
    ctx.fillStyle = 'rgba(10,16,10,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    rounded(ctx, 440, 250, 400, 220, 22, '#fdf6e0', '#c9a35f');
    text(ctx, '⏸ Paused', 640, 312, 'bold 42px Georgia, serif', '#3a2c1c', 'center');
    text(ctx, 'The glasshouse holds its breath.', 640, 356, '18px Georgia, serif', '#7a5a33', 'center');
    text(ctx, 'P resume · R restart plate · Esc atlas', 640, 404, '17px Georgia, serif', '#3a2c1c', 'center');
    return;
  }
  if (!run.finished) return;
  const { won, grade, stars, finalScore } = run.finished;
  ctx.fillStyle = won ? 'rgba(16,26,14,0.55)' : 'rgba(26,12,12,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rounded(ctx, 390, 168, 500, 384, 26, '#fdf6e0', '#c9a35f');
  if (won) {
    text(ctx, `Plate complete!`, 640, 222, 'bold 40px Georgia, serif', '#3a2c1c', 'center');
    text(ctx, run.plate.name, 640, 260, 'italic 20px Georgia, serif', '#7a5a33', 'center');
    ctx.save();
    ctx.translate(640, 338);
    ctx.fillStyle = grade === 'S' ? '#e8a317' : '#7fb069';
    ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    text(ctx, grade, 0, 3, 'bold 58px Georgia, serif', '#ffffff', 'center');
    ctx.restore();
    text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), 640, 424, '36px Georgia, serif', '#e8a317', 'center');
    text(ctx, `Score ${finalScore.toLocaleString('en-US')} · best streak ×${run.bestStreak} · ${run.mistakes} mistakes · ${run.hintsUsed} hints`,
      640, 462, '17.5px Georgia, serif', '#3a2c1c', 'center');
    const stampNote = progress.stamps.includes(run.plateIndex)
      ? `✿ Stamp pressed into the atlas · ${progress.stamps.length}/16 collected`
      : '✿ Stamp pressed into the atlas';
    text(ctx, stampNote, 640, 492, '16.5px Georgia, serif', '#c0392b', 'center');
    text(ctx, run.plateIndex + 1 < PLATES.length ? 'Enter: next plate · R: replay · Esc: atlas' : 'Enter / Esc: back to the atlas',
      640, 524, '16px Georgia, serif', '#7a5a33', 'center');
  } else {
    text(ctx, 'The light has gone…', 640, 240, 'bold 40px Georgia, serif', '#7a2e1d', 'center');
    text(ctx, `${run.found.size} of ${run.scene.differences.length} found on ${run.plate.name}.`,
      640, 292, '20px Georgia, serif', '#3a2c1c', 'center');
    text(ctx, 'The blue pulses reveal what was still hiding.', 640, 330, '17px Georgia, serif', '#7a5a33', 'center');
    text(ctx, `Score ${finalScore.toLocaleString('en-US')} · best streak ×${run.bestStreak}`,
      640, 386, '19px Georgia, serif', '#3a2c1c', 'center');
    text(ctx, 'R: try the plate again · Esc: atlas', 640, 470, '17px Georgia, serif', '#7a5a33', 'center');
  }
}
