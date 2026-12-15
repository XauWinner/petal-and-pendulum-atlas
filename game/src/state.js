// Game state and rules: scoring with streaks and a streak shield, paid tools
// (hint, loupe, blink), timed and relaxed modes, grades, stars, stamps and
// the atlas progress that carries over between plates and visits.

import { PLATES } from './plates.js';
import { buildPlateScene, differenceAtPoint } from './differences.js';

export const TOOL_COSTS = { hint: 150, loupe: 75, blink: 50, wrongScore: 50, wrongSeconds: 5 };

const SAVE_KEY = 'petal-and-pendulum-atlas-v1';

export function loadProgress() {
  const fresh = { unlocked: 1, stars: {}, best: {}, stamps: [], totalScore: 0, mode: 'timed' };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fresh;
    return { ...fresh, ...JSON.parse(raw) };
  } catch {
    return fresh;
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Private browsing may refuse storage; the game still plays.
  }
}

export function createRun(plateIndex, mode) {
  const plate = PLATES[plateIndex];
  const scene = buildPlateScene(plate, plateIndex);
  return {
    screen: 'play',
    plateIndex,
    plate,
    scene,
    mode,
    found: new Set(),
    foundOrder: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    shield: false,
    mistakes: 0,
    hintsUsed: 0,
    toolsUsed: 0,
    secondsLeft: plate.seconds,
    secondsUsed: 0,
    hint: null,
    loupeOn: false,
    blinkUntil: 0,
    paused: false,
    finished: null,
    message: `${plate.diffs} differences hide in the ${plate.name}.`,
    messageUntil: 0,
  };
}

export function remainingCount(run) {
  return run.scene.differences.length - run.found.size;
}

export function gradeFor(run) {
  const total = run.scene.differences.length;
  const clean = run.mistakes === 0 && run.hintsUsed === 0;
  const timeBonus = run.mode === 'timed' ? run.secondsLeft / run.plate.seconds : 0.35;
  const quality = run.found.size / total * 0.62 + timeBonus * 0.26
    + Math.max(0, 0.12 - run.mistakes * 0.025 - run.hintsUsed * 0.02);
  if (run.found.size === total && clean && timeBonus > 0.3) return { grade: 'S', stars: 3 };
  if (quality >= 0.86) return { grade: 'A', stars: 3 };
  if (quality >= 0.72) return { grade: 'B', stars: 2 };
  if (quality >= 0.56) return { grade: 'C', stars: 1 };
  return { grade: 'D', stars: 1 };
}

// Resolve one mark attempt at panel coordinates. Returns an outcome the
// caller turns into sound, particles and words.
export function attemptMark(run, x, y) {
  if (run.finished || run.paused) return { type: 'ignored' };
  const difference = differenceAtPoint(run.scene.differences, run.found, x, y);
  if (!difference) {
    run.mistakes += 1;
    if (run.shield) {
      run.shield = false;
      run.message = 'Streak shield spent — no penalty!';
      return { type: 'shielded', x, y };
    }
    run.streak = 0;
    run.score = Math.max(0, run.score - TOOL_COSTS.wrongScore);
    if (run.mode === 'timed') run.secondsLeft = Math.max(0, run.secondsLeft - TOOL_COSTS.wrongSeconds);
    run.message = run.mode === 'timed' ? 'Not there — minus 5 seconds.' : 'Not there — minus 50.';
    return { type: 'wrong', x, y };
  }
  run.found.add(difference.id);
  run.foundOrder.push(difference.id);
  run.streak += 1;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  if (run.streak > 0 && run.streak % 5 === 0 && !run.shield) {
    run.shield = true;
    run.message = 'Five in a row — streak shield earned!';
  }
  const points = 100 + (run.streak - 1) * 25;
  run.score += points;
  if (run.hint && run.hint.differenceId === difference.id) run.hint = null;
  const done = remainingCount(run) === 0;
  if (done) finishRun(run, true);
  else if (!run.shield || run.streak % 5 !== 0) {
    run.message = `${remainingCount(run)} still hiding…`;
  }
  return { type: 'found', difference, points, order: run.foundOrder.length, done };
}

export function finishRun(run, won) {
  if (run.finished) return run.finished;
  if (won && run.mode === 'timed') run.score += Math.ceil(run.secondsLeft) * 5;
  const { grade, stars } = won ? gradeFor(run) : { grade: '—', stars: 0 };
  run.finished = { won, grade, stars, finalScore: run.score };
  run.screen = won ? 'won' : 'lost';
  return run.finished;
}

// A hint pulses around the neighbourhood of one unfound difference — close
// enough to help, never an exact arrow — and costs score plus clock.
export function useHint(run, now) {
  if (run.finished || run.paused || remainingCount(run) === 0) return null;
  const unfound = run.scene.differences.filter((d) => !run.found.has(d.id));
  const target = unfound[run.hintsUsed % unfound.length];
  run.hintsUsed += 1;
  run.toolsUsed += 1;
  run.score = Math.max(0, run.score - TOOL_COSTS.hint);
  if (run.mode === 'timed') run.secondsLeft = Math.max(1, run.secondsLeft - 10);
  run.hint = { x: target.x, y: target.y, differenceId: target.id, until: now + 3.2 };
  run.message = 'The blue pulse circles one hiding place. (−150)';
  return run.hint;
}

export function toggleLoupe(run) {
  if (run.finished || run.paused) return run.loupeOn;
  run.loupeOn = !run.loupeOn;
  if (run.loupeOn) {
    run.toolsUsed += 1;
    run.score = Math.max(0, run.score - TOOL_COSTS.loupe);
    run.message = 'Twin loupe on — it magnifies both panels. (−75)';
  }
  return run.loupeOn;
}

export function useBlink(run, now) {
  if (run.finished || run.paused) return false;
  run.toolsUsed += 1;
  run.score = Math.max(0, run.score - TOOL_COSTS.blink);
  run.blinkUntil = now + 2.6;
  run.message = 'Blink compare: the right panel flickers over the left. (−50)';
  return true;
}

// Carry-over: stars and a stamp per plate, the next plate unlocked, best
// score kept, atlas total accumulated.
export function recordFinish(progress, run) {
  if (!run.finished || !run.finished.won) return progress;
  const index = run.plateIndex;
  progress.stars[index] = Math.max(progress.stars[index] || 0, run.finished.stars);
  progress.best[index] = Math.max(progress.best[index] || 0, run.finished.finalScore);
  if (!progress.stamps.includes(index)) progress.stamps.push(index);
  progress.unlocked = Math.max(progress.unlocked, Math.min(PLATES.length, index + 2));
  progress.totalScore += run.finished.finalScore;
  saveProgress(progress);
  return progress;
}

export function tickRun(run, dt) {
  if (run.paused || run.finished || run.screen !== 'play') return null;
  run.secondsUsed += dt;
  if (run.mode !== 'timed') return null;
  const before = Math.ceil(run.secondsLeft);
  run.secondsLeft -= dt;
  if (run.secondsLeft <= 0) {
    run.secondsLeft = 0;
    finishRun(run, false);
    return 'time-up';
  }
  if (Math.ceil(run.secondsLeft) !== before && run.secondsLeft <= 10.5) return 'tick';
  return null;
}
