// Procedural WebAudio: chimes that climb with the streak, a soft wrong buzz,
// hint shimmer, clock ticks under pressure and a small win fanfare. No files.

let context = null;
let muted = false;
let ambientNodes = null;

export function ensureAudio() {
  if (!context && typeof window !== 'undefined' && window.AudioContext) {
    context = new window.AudioContext();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopAmbient();
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, start, duration, type = 'sine', gain = 0.16) {
  if (!context || muted) return;
  const osc = context.createOscillator();
  const amp = context.createGain();
  const at = context.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(gain, at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(amp).connect(context.destination);
  osc.start(at);
  osc.stop(at + duration + 0.05);
}

export function playFind(streak) {
  ensureAudio();
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const base = scale[Math.min(streak, scale.length - 1)];
  tone(base, 0, 0.34, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
  tone(base * 2, 0.14, 0.46, 'sine', 0.09);
}

export function playWrong() {
  ensureAudio();
  tone(164.81, 0, 0.24, 'sawtooth', 0.07);
  tone(155.56, 0.05, 0.28, 'sawtooth', 0.06);
}

export function playHint() {
  ensureAudio();
  [880, 1108.73, 1318.51].forEach((freq, i) => tone(freq, i * 0.09, 0.5, 'sine', 0.09));
}

export function playTick() {
  tone(1174.66, 0, 0.07, 'square', 0.035);
}

export function playShield() {
  ensureAudio();
  tone(659.25, 0, 0.3, 'triangle', 0.14);
  tone(987.77, 0.08, 0.36, 'triangle', 0.11);
}

export function playWin() {
  ensureAudio();
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
    tone(freq, i * 0.13, 0.72, 'triangle', 0.17);
    tone(freq / 2, i * 0.13, 0.72, 'sine', 0.08);
  });
}

export function playLose() {
  ensureAudio();
  [392, 349.23, 311.13, 261.63].forEach((freq, i) => tone(freq, i * 0.2, 0.55, 'triangle', 0.13));
}

export function startAmbient() {
  ensureAudio();
  if (!context || muted || ambientNodes) return;
  const gain = context.createGain();
  gain.gain.value = 0.028;
  const oscA = context.createOscillator();
  const oscB = context.createOscillator();
  oscA.type = 'sine'; oscA.frequency.value = 196;
  oscB.type = 'sine'; oscB.frequency.value = 294.5;
  const lfo = context.createOscillator();
  const lfoGain = context.createGain();
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 0.012;
  lfo.connect(lfoGain).connect(gain.gain);
  oscA.connect(gain); oscB.connect(gain);
  gain.connect(context.destination);
  oscA.start(); oscB.start(); lfo.start();
  ambientNodes = { gain, oscA, oscB, lfo };
}

export function stopAmbient() {
  if (!ambientNodes) return;
  for (const node of [ambientNodes.oscA, ambientNodes.oscB, ambientNodes.lfo]) node.stop();
  ambientNodes.gain.disconnect();
  ambientNodes = null;
}
