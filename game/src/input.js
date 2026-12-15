// Input: mouse marks on either panel, tool buttons, album cards, and a full
// keyboard path — arrows move a twin reticle, Enter marks, H/L/B fire the
// paid tools, P pauses, R restarts, T toggles the mode, M mutes.

import { LEFT_PANEL, RIGHT_PANEL, TOOL_BUTTONS, albumCardAt } from './hud.js';
import { PANEL_W, PANEL_H } from './differences.js';
import { clamp } from './random.js';

export function panelPointAt(x, y) {
  for (const origin of [LEFT_PANEL, RIGHT_PANEL]) {
    if (x >= origin.x && x <= origin.x + PANEL_W && y >= origin.y && y <= origin.y + PANEL_H) {
      return { x: x - origin.x, y: y - origin.y, origin };
    }
  }
  return null;
}

export function toolButtonAt(x, y) {
  return TOOL_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

export function attachInput(canvas, handlers) {
  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  canvas.addEventListener('pointermove', (event) => handlers.onMove(toView(event)));
  canvas.addEventListener('pointerdown', (event) => {
    const point = toView(event);
    handlers.onMove(point);
    handlers.onPress(point);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();
    handlers.onKey(key, event.shiftKey);
  });
}

export function moveReticle(reticle, key, fast) {
  const step = fast ? 42 : 15;
  if (key === 'ArrowLeft' || key === 'a') reticle.x -= step;
  if (key === 'ArrowRight' || key === 'd') reticle.x += step;
  if (key === 'ArrowUp' || key === 'w') reticle.y -= step;
  if (key === 'ArrowDown' || key === 's') reticle.y += step;
  reticle.x = clamp(reticle.x, 8, PANEL_W - 8);
  reticle.y = clamp(reticle.y, 8, PANEL_H - 8);
  return reticle;
}

export { albumCardAt };
