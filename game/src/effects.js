// Juice: gold marker rings that bloom on a find, petal bursts, floating score
// words, wrong-click crosses, hint pulses and the keyboard reticle.

export function createEffects() {
  return { particles: [], floaters: [], crosses: [], rings: [] };
}

export function burstPetals(effects, x, y, colour = '#ffd166') {
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 150;
    effects.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.85 + Math.random() * 0.4,
      age: 0,
      size: 3 + Math.random() * 5,
      colour: i % 3 === 0 ? '#ef476f' : i % 3 === 1 ? colour : '#a8e6cf',
      spin: Math.random() * Math.PI,
    });
  }
  effects.rings.push({ x, y, age: 0, life: 0.55 });
}

export function floatScore(effects, x, y, text, colour = '#ffe45e') {
  effects.floaters.push({ x, y, text, colour, age: 0, life: 1.25 });
}

export function markWrong(effects, x, y) {
  effects.crosses.push({ x, y, age: 0, life: 0.7 });
}

export function updateEffects(effects, dt) {
  for (const list of [effects.particles, effects.floaters, effects.crosses, effects.rings]) {
    for (const item of list) item.age += dt;
  }
  for (const p of effects.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.vx *= 0.985;
    p.spin += dt * 6;
  }
  for (const f of effects.floaters) f.y -= 42 * dt;
  effects.particles = effects.particles.filter((p) => p.age < p.life);
  effects.floaters = effects.floaters.filter((f) => f.age < f.life);
  effects.crosses = effects.crosses.filter((c) => c.age < c.life);
  effects.rings = effects.rings.filter((r) => r.age < r.life);
}

export function drawEffects(ctx, effects) {
  for (const ring of effects.rings) {
    const t = ring.age / ring.life;
    ctx.strokeStyle = `rgba(255,212,84,${0.9 * (1 - t)})`;
    ctx.lineWidth = 4 * (1 - t) + 1;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, 14 + t * 46, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of effects.particles) {
    const t = 1 - p.age / p.life;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin);
    ctx.globalAlpha = Math.min(1, t * 1.6);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const cross of effects.crosses) {
    const t = cross.age / cross.life;
    ctx.strokeStyle = `rgba(230,57,70,${1 - t})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const r = 13;
    ctx.beginPath();
    ctx.moveTo(cross.x - r, cross.y - r); ctx.lineTo(cross.x + r, cross.y + r);
    ctx.moveTo(cross.x + r, cross.y - r); ctx.lineTo(cross.x - r, cross.y + r);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const floater of effects.floaters) {
    const t = floater.age / floater.life;
    ctx.globalAlpha = 1 - t * t;
    ctx.font = 'bold 25px Georgia, serif';
    ctx.strokeStyle = 'rgba(40,26,10,0.85)';
    ctx.lineWidth = 5;
    ctx.strokeText(floater.text, floater.x, floater.y);
    ctx.fillStyle = floater.colour;
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
}

// The satisfying gold ring stamped on both panels for every find, with a
// small numbered seal so the hunt's progress reads at a glance.
export function drawFoundMarker(ctx, x, y, order, pulse = 0) {
  const radius = 34 + Math.sin(pulse * 4) * 1.6;
  ctx.save();
  ctx.shadowColor = 'rgba(255,190,60,0.9)';
  ctx.shadowBlur = 13;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,250,230,0.95)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y, radius - 4.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.strokeStyle = '#fdf6e0';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(x + radius * 0.72, y - radius * 0.72, 11.5, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(order), x + radius * 0.72, y - radius * 0.72 + 0.5);
  ctx.restore();
}

export function drawHintPulse(ctx, x, y, age) {
  for (let i = 0; i < 3; i++) {
    const t = ((age * 0.55 + i / 3) % 1);
    ctx.strokeStyle = `rgba(120,220,255,${0.85 * (1 - t)})`;
    ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(x, y, 22 + t * 88, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(120,220,255,0.16)';
  ctx.beginPath(); ctx.arc(x, y, 96, 0, Math.PI * 2); ctx.fill();
}

export function drawReticle(ctx, x, y, time) {
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.6;
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 5;
  const r = 17 + Math.sin(time * 5) * 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.moveTo(x + dx * (r + 3), y + dy * (r + 3));
    ctx.lineTo(x + dx * (r + 11), y + dy * (r + 11));
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
}
