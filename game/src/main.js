// Petal & Pendulum — The Glasshouse Atlas. Boot, the frame loop, screen
// routing between atlas and plate, and turning mark outcomes into sound,
// petals and words. Sixteen plates, 148 differences, eight ways to lie.

import { PLATES } from './plates.js';
import { KIND_NAMES } from './plates.js';
import {
  loadProgress, saveProgress, createRun, attemptMark, useHint,
  toggleLoupe, useBlink, recordFinish, tickRun, remainingCount, finishRun,
} from './state.js';
import {
  VIEW_W, VIEW_H, LEFT_PANEL, RIGHT_PANEL,
  drawPlayFrame, drawAlbum, drawOverlay,
} from './hud.js';
import { attachInput, panelPointAt, toolButtonAt, moveReticle, albumCardAt } from './input.js';
import { createEffects, burstPetals, floatScore, markWrong, updateEffects, drawEffects } from './effects.js';
import {
  ensureAudio, toggleMute, isMuted, playFind, playWrong, playHint,
  playTick, playShield, playWin, playLose, startAmbient,
} from './audio.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const progress = loadProgress();
const effects = createEffects();
const ui = {
  time: 0,
  mouse: { x: 430, y: 330 },
  reticle: { x: 300, y: 250 },
  reticleVisible: false,
  albumCursor: 0,
};
let screen = 'album';
let run = null;
let recordedFinish = false;
let shakeUntil = 0;

function announce(message) {
  statusLine.textContent = message;
}

function startPlate(index) {
  if (index >= progress.unlocked) {
    announce('That plate is still sealed. Finish the one before it.');
    return;
  }
  run = createRun(index, progress.mode);
  recordedFinish = false;
  screen = 'play';
  ui.reticleVisible = false;
  ensureAudio();
  startAmbient();
  announce(run.message);
}

function backToAlbum() {
  screen = 'album';
  run = null;
}

function handleOutcome(outcome, panelX, panelY) {
  if (!outcome || outcome.type === 'ignored') return;
  const origins = [LEFT_PANEL, RIGHT_PANEL];
  if (outcome.type === 'found') {
    playFind(run.streak);
    for (const origin of origins) {
      burstPetals(effects, origin.x + outcome.difference.x, origin.y + outcome.difference.y);
    }
    floatScore(effects, LEFT_PANEL.x + outcome.difference.x, LEFT_PANEL.y + outcome.difference.y - 46,
      `+${outcome.points}${run.streak >= 2 ? `  ×${run.streak}` : ''}`);
    run.message = outcome.done
      ? 'Every difference found!'
      : `Found ${KIND_NAMES[outcome.difference.kind]} — ${remainingCount(run)} left.`;
    announce(run.message);
    if (outcome.done) {
      playWin();
      if (!recordedFinish) {
        recordFinish(progress, run);
        recordedFinish = true;
      }
    }
  } else if (outcome.type === 'wrong') {
    playWrong();
    shakeUntil = ui.time + 0.32;
    for (const origin of origins) markWrong(effects, origin.x + panelX, origin.y + panelY);
    announce(run.message);
  } else if (outcome.type === 'shielded') {
    playShield();
    floatScore(effects, LEFT_PANEL.x + panelX, LEFT_PANEL.y + panelY - 30, 'SHIELD!', '#a8e6cf');
    announce(run.message);
  }
}

function markAt(panelX, panelY) {
  if (!run || screen !== 'play') return;
  handleOutcome(attemptMark(run, panelX, panelY), panelX, panelY);
}

function fireTool(id) {
  if (!run) return;
  if (id === 'hint') {
    if (useHint(run, ui.time)) { playHint(); announce(run.message); }
  } else if (id === 'loupe') {
    toggleLoupe(run);
    announce(run.message);
  } else if (id === 'blink') {
    if (useBlink(run, ui.time)) { playHint(); announce(run.message); }
  } else if (id === 'pause') {
    if (!run.finished) run.paused = !run.paused;
  } else if (id === 'album') {
    backToAlbum();
  }
}

attachInput(canvas, {
  onMove(point) {
    ui.mouse = point;
  },
  onPress(point) {
    ensureAudio();
    if (screen === 'album') {
      const index = albumCardAt(point.x, point.y);
      if (index >= 0) startPlate(index);
      return;
    }
    const button = toolButtonAt(point.x, point.y);
    if (button) { fireTool(button.id); return; }
    if (run && run.finished) return;
    if (run && run.paused) { run.paused = false; return; }
    const panel = panelPointAt(point.x, point.y);
    if (panel) {
      ui.reticle = { x: panel.x, y: panel.y };
      markAt(panel.x, panel.y);
    }
  },
  onKey(key, shiftKey) {
    ensureAudio();
    const lower = key.toLowerCase();
    if (lower === 'm') {
      announce(toggleMute() ? 'Sound off.' : 'Sound on.');
      if (!isMuted()) startAmbient();
      return;
    }
    if (screen === 'album') {
      if (key.startsWith('Arrow')) {
        const delta = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : key === 'ArrowDown' ? 4 : -4;
        ui.albumCursor = Math.max(0, Math.min(PLATES.length - 1, ui.albumCursor + delta));
      } else if (key === 'Enter' || key === ' ') {
        startPlate(ui.albumCursor);
      } else if (lower === 't') {
        progress.mode = progress.mode === 'timed' ? 'relaxed' : 'timed';
        saveProgress(progress);
        announce(`Mode: ${progress.mode}.`);
      }
      return;
    }
    if (!run) return;
    if (key === 'Escape') { backToAlbum(); return; }
    if (lower === 'r') { startPlate(run.plateIndex); return; }
    if (run.finished) {
      if (key === 'Enter' && run.finished.won && run.plateIndex + 1 < PLATES.length) {
        startPlate(run.plateIndex + 1);
      } else if (key === 'Enter') {
        backToAlbum();
      }
      return;
    }
    if (lower === 'p') { run.paused = !run.paused; return; }
    if (run.paused) return;
    if (key.startsWith('Arrow') || ['w', 'a', 's', 'd'].includes(lower)) {
      ui.reticleVisible = true;
      moveReticle(ui.reticle, key.length === 1 ? lower : key, shiftKey);
    } else if (key === 'Enter' || key === ' ') {
      ui.reticleVisible = true;
      markAt(ui.reticle.x, ui.reticle.y);
    } else if (lower === 'h') fireTool('hint');
    else if (lower === 'l') fireTool('loupe');
    else if (lower === 'b') fireTool('blink');
  },
});

// Deterministic staged scenes for the maker's screenshots: the same game,
// opened mid-hunt on a chosen plate. ?shot=cover|album|blink|won
function stageScreenshot(name) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) return;
  progress.unlocked = PLATES.length;
  for (let i = 0; i < 11; i++) {
    progress.stars[i] = i % 3 === 0 ? 3 : 2;
    progress.best[i] = 1400 + i * 130;
    if (!progress.stamps.includes(i)) progress.stamps.push(i);
  }
  progress.totalScore = 18450;
  if (shot === 'album') {
    screen = 'album';
    ui.albumCursor = 11;
    return;
  }
  const plateIndex = shot === 'blink' ? 14 : shot === 'won' ? 11 : 15;
  run = createRun(plateIndex, 'timed');
  screen = 'play';
  const findCount = shot === 'won' ? run.scene.differences.length : shot === 'blink' ? 4 : 5;
  for (let i = 0; i < findCount; i++) {
    const d = run.scene.differences[i];
    run.found.add(d.id);
    run.foundOrder.push(d.id);
  }
  run.streak = shot === 'won' ? 12 : 5;
  run.bestStreak = run.streak;
  run.shield = shot !== 'won';
  run.score = shot === 'won' ? 0 : 1250;
  run.secondsLeft = shot === 'blink' ? 47 : 83;
  run.message = shot === 'blink'
    ? 'Blink compare: the right panel flickers over the left. (−50)'
    : `${remainingCount(run)} still hiding in the ${run.plate.name}…`;
  if (shot === 'cover') {
    const target = run.scene.differences[findCount];
    run.hint = { x: target.x, y: target.y, differenceId: target.id, until: 1e9 };
    run.hintsUsed = 1;
    run.loupeOn = true;
    ui.mouse = { x: LEFT_PANEL.x + 392, y: LEFT_PANEL.y + 300 };
    ui.time = 2.4;
  }
  if (shot === 'blink') {
    run.blinkUntil = 1e9;
    ui.time = 0.1; // a flicker-on frame
  }
  if (shot === 'won') {
    run.mistakes = 0;
    run.hintsUsed = 0;
    run.score = 1980;
    run.secondsLeft = 96;
    // The real finish path, so the grade, stars and stamp are honest.
    finishRun(run, true);
    recordFinish(progress, run);
  }
}

stageScreenshot();

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  const staged = new URLSearchParams(location.search).has('shot');
  if (!staged) ui.time += dt;
  if (screen === 'play' && run) {
    if (!staged) {
      const event = tickRun(run, dt);
      if (event === 'tick') playTick();
      if (event === 'time-up') { playLose(); announce('Time up. The blue pulses reveal what was hiding.'); }
    }
    ctx.save();
    if (ui.time < shakeUntil) {
      ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
    }
    drawPlayFrame(ctx, run, ui);
    drawEffects(ctx, effects);
    drawOverlay(ctx, run, progress, ui);
    ctx.restore();
  } else {
    drawAlbum(ctx, progress, ui);
  }
  updateEffects(effects, staged ? 0 : dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
