// Scene building and the eight ways a twin panel can lie. A plate scene is a
// list of keepsakes on shelves; the right panel is the same list with exactly
// plate.diffs mutations applied, one per difference, each machine-checkable.

import { mulberry32, pickFrom, shuffledCopy } from './random.js';
import { DIFFERENCE_KINDS } from './plates.js';

export const PANEL_W = 600;
export const PANEL_H = 520;

export const OBJECT_COLOURS = [
  '#e4572e', '#f2a03d', '#ffd166', '#7fb069', '#2a9d8f',
  '#4361ee', '#7b5ea7', '#ef476f', '#06d6a0', '#c97b4a',
  '#e8e3d5', '#5a7d9a',
];

const SHELF_ROWS = [196, 322, 448];
const SLOT_X = [52, 122, 192, 262, 332, 402, 472, 542];

function buildKeepsakes(plate) {
  const rng = mulberry32(plate.seed);
  const keepsakes = [];
  let serial = 0;
  for (const shelfY of SHELF_ROWS) {
    for (const slotX of SLOT_X) {
      if (rng() < 0.14) continue; // a breathing gap on the shelf
      serial += 1;
      keepsakes.push({
        id: serial,
        kind: pickFrom(rng, plate.props),
        x: slotX + (rng() * 16 - 8),
        y: shelfY,
        size: 0.82 + rng() * 0.42,
        colour: pickFrom(rng, OBJECT_COLOURS),
        altColour: pickFrom(rng, OBJECT_COLOURS),
        count: 3 + Math.floor(rng() * 4),
        pattern: pickFrom(rng, ['stripes', 'dots', 'plain']),
        label: 3 + Math.floor(rng() * 40),
        turn: (rng() - 0.5) * 0.14,
        flip: rng() < 0.5 ? 1 : -1,
        seed: Math.floor(rng() * 1e9),
        hidden: false,
      });
    }
  }
  // Hanging keepsakes along the top rail and two floor pieces frame the room.
  for (const hangX of [96, 300, 504]) {
    serial += 1;
    keepsakes.push({
      id: serial, kind: pickFrom(rng, plate.props), x: hangX + (rng() * 24 - 12),
      y: 118, size: 0.78 + rng() * 0.3, colour: pickFrom(rng, OBJECT_COLOURS),
      altColour: pickFrom(rng, OBJECT_COLOURS), count: 3 + Math.floor(rng() * 4),
      pattern: pickFrom(rng, ['stripes', 'dots', 'plain']),
      label: 3 + Math.floor(rng() * 40), turn: (rng() - 0.5) * 0.2,
      flip: rng() < 0.5 ? 1 : -1, seed: Math.floor(rng() * 1e9), hidden: false,
      hanging: true,
    });
  }
  return keepsakes;
}

function applyMutation(twin, kind, rng) {
  switch (kind) {
    case 'vanish': twin.hidden = true; break;
    case 'recolor': {
      const palette = OBJECT_COLOURS.filter((c) => c !== twin.colour);
      twin.colour = palette[(twin.id * 5 + 3) % palette.length];
      break;
    }
    case 'resize': twin.size = twin.size > 1 ? twin.size * 0.6 : twin.size * 1.45; break;
    case 'turn': twin.turn += twin.flip > 0 ? 0.62 : -0.62; twin.flip *= -1; break;
    case 'count': twin.count += twin.count >= 6 ? -2 : 2; break;
    case 'pattern': twin.pattern = twin.pattern === 'stripes' ? 'dots' : 'stripes'; break;
    case 'shift': twin.x += twin.x > PANEL_W / 2 ? -30 : 30; break;
    case 'label': twin.label += twin.label > 30 ? -17 : 13; break;
    default: throw new Error(`unknown difference kind ${kind}`);
  }
  twin.mutatedBy = kind;
  return twin;
}

// Build both panels of a plate plus its difference list. Deterministic:
// the same plate always yields the same twins and the same differences.
export function buildPlateScene(plate, plateIndex = 0) {
  const left = buildKeepsakes(plate);
  const rng = mulberry32(plate.seed * 7 + 13);
  // Spread targets across the room: shuffle, then keep targets apart.
  const candidates = shuffledCopy(rng, left.filter((o) => !o.hanging));
  const targets = [];
  for (const candidate of candidates) {
    if (targets.length >= plate.diffs) break;
    const tooClose = targets.some((t) => Math.hypot(t.x - candidate.x, t.y - candidate.y) < 96);
    if (!tooClose) targets.push(candidate);
  }
  for (const candidate of candidates) {
    if (targets.length >= plate.diffs) break;
    if (!targets.includes(candidate)) targets.push(candidate);
  }
  const kinds = shuffledCopy(rng, DIFFERENCE_KINDS);
  const differences = targets.map((target, i) => {
    const kind = kinds[(i + plateIndex) % kinds.length] && i < kinds.length
      ? kinds[i]
      : DIFFERENCE_KINDS[(i + plateIndex * 3) % DIFFERENCE_KINDS.length];
    return {
      id: i,
      objectId: target.id,
      kind,
      x: target.x,
      y: target.y - 34 * target.size,
      radius: 40,
    };
  });
  const right = left.map((object) => ({ ...object }));
  for (const difference of differences) {
    const twin = right.find((o) => o.id === difference.objectId);
    applyMutation(twin, difference.kind, rng);
    if (difference.kind === 'shift') difference.x = (difference.x + twin.x) / 2;
    if (difference.kind === 'resize') difference.y = twin.y - 34 * Math.max(twin.size, 0.9);
  }
  return { left, right, differences };
}

// A click (in panel coordinates) finds the nearest unfound difference in reach.
export function differenceAtPoint(differences, foundIds, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const difference of differences) {
    if (foundIds.has(difference.id)) continue;
    const distance = Math.hypot(difference.x - x, difference.y - y);
    if (distance <= difference.radius && distance < bestDistance) {
      best = difference;
      bestDistance = distance;
    }
  }
  return best;
}

// Machine check used by the build verification: every mutation must really
// change its keepsake, and every difference must be clickable at its centre.
export function verifyPlateScene(plate, plateIndex = 0) {
  const { left, right, differences } = buildPlateScene(plate, plateIndex);
  const problems = [];
  if (differences.length !== plate.diffs) problems.push(`expected ${plate.diffs} differences, got ${differences.length}`);
  for (const difference of differences) {
    const before = left.find((o) => o.id === difference.objectId);
    const after = right.find((o) => o.id === difference.objectId);
    const changed = ['hidden', 'colour', 'size', 'turn', 'flip', 'count', 'pattern', 'x', 'label']
      .some((field) => before[field] !== after[field]);
    if (!changed) problems.push(`difference ${difference.id} (${difference.kind}) changes nothing`);
    const hit = differenceAtPoint(differences, new Set(), difference.x, difference.y);
    if (!hit) problems.push(`difference ${difference.id} is not clickable at its centre`);
    if (difference.x < 0 || difference.x > PANEL_W || difference.y < 0 || difference.y > PANEL_H) {
      problems.push(`difference ${difference.id} sits outside the panel`);
    }
  }
  return { ok: problems.length === 0, problems, differences };
}
