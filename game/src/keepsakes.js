// Keepsake art: every object in the glasshouse is drawn from code — ferns,
// clocks, teapots, birds, gears — in a flat storybook style with ink outlines,
// soft shading and a brass catalogue label. No image files anywhere.

import { mulberry32 } from './random.js';

const INK = 'rgba(38,28,20,0.55)';

function shape(ctx, fill, path) {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2));
}

function rect(ctx, x, y, w, h, fill, r = 3) {
  shape(ctx, fill, () => ctx.roundRect(x, y, w, h, r));
}

function leaf(ctx, x, y, length, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  shape(ctx, fill, () => {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.32, -length * 0.42, 0, -length);
    ctx.quadraticCurveTo(-length * 0.32, -length * 0.42, 0, 0);
  });
  ctx.strokeStyle = 'rgba(20,50,25,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(0, -length + 4); ctx.stroke();
  ctx.restore();
}

function pot(ctx, colour, w = 34) {
  shape(ctx, colour, () => {
    ctx.moveTo(-w / 2, -22); ctx.lineTo(w / 2, -22);
    ctx.lineTo(w / 2 - 6, 0); ctx.lineTo(-w / 2 + 6, 0); ctx.closePath();
  });
  rect(ctx, -w / 2 - 3, -29, w + 6, 9, shade(colour, -28), 3);
  ellipse(ctx, 0, -25, w / 2 - 2, 4, '#4a3220');
}

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clampByte = (v) => Math.max(0, Math.min(255, v));
  const r = clampByte((n >> 16) + amount);
  const g = clampByte(((n >> 8) & 0xff) + amount);
  const b = clampByte((n & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}

const DRAWERS = {
  fern(ctx, o) {
    pot(ctx, o.colour);
    const rng = mulberry32(o.seed);
    for (let i = 0; i < o.count + 4; i++) {
      const angle = -0.95 + (i / (o.count + 3)) * 1.9 + (rng() - 0.5) * 0.15;
      leaf(ctx, 0, -26, 42 + rng() * 20, angle, i % 2 ? '#3e7d44' : '#57a05a');
    }
  },
  flower(ctx, o) {
    pot(ctx, shade(o.colour, -10));
    ctx.strokeStyle = '#3e7d44'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(3, -46, 0, -60); ctx.stroke();
    leaf(ctx, -2, -40, 20, -0.9, '#57a05a');
    leaf(ctx, 2, -34, 17, 0.9, '#3e7d44');
    for (let i = 0; i < o.count + 2; i++) {
      const a = (i / (o.count + 2)) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 13, -68 + Math.sin(a) * 13, 10, 7, o.colour, a);
    }
    ellipse(ctx, 0, -68, 8, 8, '#ffd166');
    ellipse(ctx, -2, -70, 2.4, 2.4, '#c97b2d');
  },
  mushroom(ctx, o) {
    shape(ctx, '#f2e6cf', () => {
      ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-11, -30, -6, -38);
      ctx.lineTo(6, -38); ctx.quadraticCurveTo(11, -30, 9, 0); ctx.closePath();
    });
    shape(ctx, o.colour, () => {
      ctx.moveTo(-27, -36); ctx.quadraticCurveTo(-24, -66, 0, -68);
      ctx.quadraticCurveTo(24, -66, 27, -36); ctx.quadraticCurveTo(0, -27, -27, -36);
    });
    const rng = mulberry32(o.seed);
    for (let i = 0; i < o.count; i++) {
      ellipse(ctx, -17 + rng() * 34, -58 + rng() * 17, 3.6, 2.8, 'rgba(255,250,235,0.92)');
    }
    ellipse(ctx, -20, -6, 7, 5, shade(o.colour, 24));
    ellipse(ctx, 19, -4, 6, 4.4, shade(o.colour, 24));
  },
  lamp(ctx, o) {
    rect(ctx, -4, -52, 8, 46, '#5a4632', 2);
    ellipse(ctx, 0, -3, 17, 5, '#5a4632');
    shape(ctx, o.colour, () => {
      ctx.moveTo(-24, -50); ctx.lineTo(-13, -80); ctx.lineTo(13, -80); ctx.lineTo(24, -50); ctx.closePath();
    });
    const glow = ctx.createRadialGradient(0, -62, 2, 0, -62, 42);
    glow.addColorStop(0, 'rgba(255,224,130,0.75)');
    glow.addColorStop(1, 'rgba(255,224,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -62, 42, 0, Math.PI * 2); ctx.fill();
    ellipse(ctx, 0, -49, 24, 4.5, shade(o.colour, -34));
    for (let i = 0; i < o.count; i++) ellipse(ctx, -16 + i * (32 / Math.max(1, o.count - 1)), -45, 2.2, 3.4, '#ffd166');
  },
  jar(ctx, o) {
    shape(ctx, 'rgba(205,232,238,0.55)', () => ctx.roundRect(-19, -64, 38, 64, 9));
    ellipse(ctx, 0, -18, 15, 14, shade(o.colour, 6));
    const rng = mulberry32(o.seed);
    for (let i = 0; i < o.count + 3; i++) {
      ellipse(ctx, -11 + rng() * 22, -12 - rng() * 26, 4.6, 4.6, i % 2 ? o.colour : shade(o.colour, 38));
    }
    rect(ctx, -21, -74, 42, 12, '#8a6a42', 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-12, -56); ctx.lineTo(-12, -18); ctx.stroke();
  },
  bookStack(ctx, o) {
    const widths = [46, 40, 34, 28, 23, 19];
    let y = 0;
    for (let i = 0; i < Math.min(o.count + 1, 6); i++) {
      const h = 11;
      rect(ctx, -widths[i] / 2 + (i % 2 ? 2 : -2), y - h, widths[i], h, i === 1 ? shade(o.colour, -36) : o.colour, 2);
      rect(ctx, -widths[i] / 2 + 5 + (i % 2 ? 2 : -2), y - h + 2.5, widths[i] - 12, 2.4, 'rgba(255,246,220,0.85)', 1);
      y -= h + 1.5;
    }
    ellipse(ctx, 14, y - 4, 5, 5, '#ffd166');
  },
  clock(ctx, o) {
    shape(ctx, shade(o.colour, -16), () => ctx.roundRect(-23, -84, 46, 84, 20));
    ellipse(ctx, 0, -58, 19, 19, '#fdf6e0');
    ellipse(ctx, 0, -58, 19, 19, 'rgba(0,0,0,0)');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 15.5, -58 + Math.sin(a) * 15.5, 1.5, 1.5, '#5a4632');
    }
    ctx.strokeStyle = '#3a2c1e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(7, -68); ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-4, -72); ctx.stroke();
    ellipse(ctx, 0, -58, 3, 3, '#c0392b');
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(6, -16); ctx.stroke();
    ellipse(ctx, 7, -13, 6.5, 6.5, '#ffd166');
    for (let i = 0; i < o.count; i++) ellipse(ctx, -14 + i * (28 / Math.max(1, o.count - 1)), -6, 2, 2, '#ffe9a8');
  },
  bird(ctx, o) {
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, -8); ctx.quadraticCurveTo(0, -14, 24, -10); ctx.stroke();
    shape(ctx, shade(o.colour, -22), () => {
      ctx.moveTo(-14, -34); ctx.lineTo(-34, -18); ctx.lineTo(-12, -20); ctx.closePath();
    });
    ellipse(ctx, 0, -34, 19, 15, o.colour, -0.25);
    ellipse(ctx, 15, -48, 11, 10, shade(o.colour, 22));
    shape(ctx, '#f2a03d', () => { ctx.moveTo(24, -50); ctx.lineTo(35, -46); ctx.lineTo(24, -42); ctx.closePath(); });
    ellipse(ctx, 17, -50, 2.6, 2.6, '#26201a');
    ellipse(ctx, 18, -51, 1, 1, '#ffffff');
    ellipse(ctx, -2, -36, 11, 7.5, shade(o.colour, -34), -0.5);
    for (let i = 0; i < o.count; i++) ellipse(ctx, 4 + i * 3.4, -28 - i * 1.4, 1.7, 1.7, 'rgba(255,255,255,0.8)');
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-3, -20); ctx.lineTo(-3, -11); ctx.moveTo(5, -20); ctx.lineTo(5, -11); ctx.stroke();
  },
  teapot(ctx, o) {
    ellipse(ctx, 0, -26, 26, 21, o.colour);
    shape(ctx, shade(o.colour, -18), () => {
      ctx.moveTo(-22, -36); ctx.quadraticCurveTo(-42, -46, -40, -58);
      ctx.lineTo(-31, -60); ctx.quadraticCurveTo(-30, -46, -16, -42); ctx.closePath();
    });
    ctx.strokeStyle = shade(o.colour, -30); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(28, -32, 12, -1.2, 1.2); ctx.stroke();
    ellipse(ctx, 0, -46, 13, 5, shade(o.colour, -26));
    ellipse(ctx, 0, -52, 4.6, 4.6, '#ffd166');
    ellipse(ctx, -8, -34, 7, 10, 'rgba(255,255,255,0.28)', 0.4);
    for (let i = 0; i < o.count; i++) ellipse(ctx, -14 + i * (28 / Math.max(1, o.count - 1)), -20, 2.4, 2.4, 'rgba(255,246,220,0.9)');
  },
  bottle(ctx, o) {
    shape(ctx, shade(o.colour, 4), () => {
      ctx.moveTo(-15, 0); ctx.lineTo(-15, -38);
      ctx.quadraticCurveTo(-15, -52, -6, -58); ctx.lineTo(-6, -76);
      ctx.lineTo(6, -76); ctx.lineTo(6, -58);
      ctx.quadraticCurveTo(15, -52, 15, -38); ctx.lineTo(15, 0); ctx.closePath();
    });
    rect(ctx, -7, -84, 14, 10, '#c9a35f', 2);
    rect(ctx, -11, -36, 22, 24, '#fdf6e0', 2);
    for (let i = 0; i < o.count; i++) ellipse(ctx, -6 + (i % 3) * 6, -29 + Math.floor(i / 3) * 8, 2.1, 2.1, o.colour);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-9, -44); ctx.lineTo(-9, -8); ctx.stroke();
  },
  gear(ctx, o) {
    ctx.save(); ctx.translate(0, -36);
    for (let i = 0; i < o.count + 5; i++) {
      ctx.save(); ctx.rotate((i / (o.count + 5)) * Math.PI * 2);
      rect(ctx, -5, -38, 10, 15, shade(o.colour, -8), 2);
      ctx.restore();
    }
    ellipse(ctx, 0, 0, 28, 28, o.colour);
    ellipse(ctx, 0, 0, 17, 17, shade(o.colour, -34));
    ellipse(ctx, 0, 0, 8, 8, '#fdf6e0');
    ctx.restore();
    rect(ctx, -20, -6, 40, 6, '#5a4632', 2);
  },
  key(ctx, o) {
    ctx.save(); ctx.translate(0, -40); ctx.rotate(0.5);
    ctx.strokeStyle = o.colour; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-14, 0, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-14, 0, 16.5, 0, Math.PI * 2); ctx.stroke();
    rect(ctx, -2, -3.5, 40, 7, o.colour, 3);
    for (let i = 0; i < o.count; i++) rect(ctx, 18 + i * 6, 3, 4.4, 10 + (i % 2) * 5, shade(o.colour, -18), 1.5);
    ellipse(ctx, -14, 0, 4, 4, '#ffd166');
    ctx.restore();
  },
  hat(ctx, o) {
    ellipse(ctx, 0, -8, 32, 8, shade(o.colour, -14));
    shape(ctx, o.colour, () => {
      ctx.moveTo(-19, -10); ctx.quadraticCurveTo(-18, -46, 0, -48);
      ctx.quadraticCurveTo(18, -46, 19, -10); ctx.closePath();
    });
    rect(ctx, -19, -20, 38, 9, shade(o.colour, -44), 2);
    for (let i = 0; i < o.count; i++) {
      const x = -14 + i * (28 / Math.max(1, o.count - 1));
      ellipse(ctx, x, -15.5, 2.6, 2.6, '#ffd166');
    }
    ellipse(ctx, 15, -34, 6, 4, '#ef476f', 0.6);
    ellipse(ctx, 19, -30, 5, 3.4, '#ffd166', 0.9);
  },
  fishbowl(ctx, o) {
    ellipse(ctx, 0, -34, 29, 29, 'rgba(190,228,240,0.6)');
    shape(ctx, 'rgba(70,150,190,0.5)', () => {
      ctx.moveTo(-27, -42); ctx.quadraticCurveTo(0, -34, 27, -42);
      ctx.quadraticCurveTo(24, -12, 0, -6); ctx.quadraticCurveTo(-24, -12, -27, -42);
    });
    for (let i = 0; i < Math.min(o.count, 5); i++) {
      const fx = -15 + (i % 3) * 14, fy = -26 - Math.floor(i / 3) * 14;
      ellipse(ctx, fx, fy, 8, 4.6, i % 2 ? o.colour : '#ffd166');
      shape(ctx, shade(o.colour, -20), () => {
        ctx.moveTo(fx - 7, fy); ctx.lineTo(fx - 14, fy - 5); ctx.lineTo(fx - 14, fy + 5); ctx.closePath();
      });
      ellipse(ctx, fx + 4.5, fy - 1, 1.4, 1.4, '#26201a');
    }
    leaf(ctx, -16, -8, 26, -0.25, '#2a9d8f');
    leaf(ctx, 16, -8, 20, 0.3, '#57a05a');
    ellipse(ctx, 0, -63, 17, 4.5, 'rgba(220,242,248,0.9)');
    rect(ctx, -18, -6, 36, 6, '#5a4632', 2);
  },
  telescope(ctx, o) {
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -34); ctx.lineTo(-18, 0);
    ctx.moveTo(0, -34); ctx.lineTo(2, 0);
    ctx.moveTo(0, -34); ctx.lineTo(20, 0);
    ctx.stroke();
    ctx.save(); ctx.translate(0, -44); ctx.rotate(-0.62);
    rect(ctx, -34, -9, 62, 18, o.colour, 7);
    rect(ctx, 20, -11, 13, 22, shade(o.colour, -34), 4);
    ellipse(ctx, 33, 0, 3.4, 9, '#bfe8ff');
    for (let i = 0; i < o.count; i++) rect(ctx, -26 + i * 11, -9, 3.4, 18, '#ffd166', 1);
    ctx.restore();
  },
  candle(ctx, o) {
    rect(ctx, -11, -52, 22, 52, o.colour, 5);
    for (let i = 0; i < o.count; i++) ellipse(ctx, -6 + (i % 3) * 6, -42 + Math.floor(i / 3) * 15, 2.2, 3.4, 'rgba(255,246,220,0.85)');
    ellipse(ctx, 0, -3, 19, 5, '#8a6a42');
    const glow = ctx.createRadialGradient(0, -66, 1, 0, -66, 36);
    glow.addColorStop(0, 'rgba(255,214,110,0.8)');
    glow.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -66, 36, 0, Math.PI * 2); ctx.fill();
    shape(ctx, '#ffb703', () => {
      ctx.moveTo(0, -82); ctx.quadraticCurveTo(7, -66, 0, -57);
      ctx.quadraticCurveTo(-7, -66, 0, -82);
    });
    ellipse(ctx, 0, -64, 2.6, 4.4, '#fff3c4');
  },
  wateringCan(ctx, o) {
    shape(ctx, o.colour, () => ctx.roundRect(-21, -44, 42, 44, 8));
    shape(ctx, shade(o.colour, -20), () => {
      ctx.moveTo(-19, -36); ctx.lineTo(-40, -56); ctx.lineTo(-33, -63); ctx.lineTo(-13, -44); ctx.closePath();
    });
    ellipse(ctx, -38, -60, 7, 5, shade(o.colour, -38), -0.7);
    ctx.strokeStyle = shade(o.colour, -30); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(24, -30, 13, -1.3, 1.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -44, 15, Math.PI, 0); ctx.stroke();
    for (let i = 0; i < o.count; i++) ellipse(ctx, -13 + i * (26 / Math.max(1, o.count - 1)), -16, 2.6, 2.6, 'rgba(255,246,220,0.9)');
    ellipse(ctx, -8, -30, 6, 9, 'rgba(255,255,255,0.25)', 0.3);
  },
  globe(ctx, o) {
    rect(ctx, -4, -26, 8, 22, '#5a4632', 2);
    ellipse(ctx, 0, -3, 19, 5, '#5a4632');
    ellipse(ctx, 0, -52, 27, 27, '#7fc4d8');
    const rng = mulberry32(o.seed);
    for (let i = 0; i < o.count + 2; i++) {
      ellipse(ctx, -17 + rng() * 34, -68 + rng() * 32, 6 + rng() * 7, 4.5 + rng() * 5, i % 2 ? '#7fb069' : o.colour, rng());
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, -52, 27, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -52, 11, 27, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, -52, 30, 0.4, Math.PI * 1.25); ctx.stroke();
  },
  butterfly(ctx, o) {
    const wing = (side, upper) => {
      ellipse(ctx, side * 15, upper ? -52 : -30, 16, upper ? 11 : 9, o.colour, side * (upper ? -0.55 : 0.5));
      ellipse(ctx, side * 16, upper ? -53 : -30, 7, 5, shade(o.colour, 44), side * (upper ? -0.55 : 0.5));
    };
    wing(-1, true); wing(1, true); wing(-1, false); wing(1, false);
    for (let i = 0; i < o.count; i++) {
      const side = i % 2 ? 1 : -1;
      ellipse(ctx, side * (10 + (i % 3) * 6), -56 + Math.floor(i / 2) * 9, 2.2, 2.2, '#fdf6e0');
    }
    ellipse(ctx, 0, -42, 4.6, 17, '#3a2c1e');
    ellipse(ctx, 0, -61, 5.4, 5.4, '#3a2c1e');
    ctx.strokeStyle = '#3a2c1e'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -65); ctx.quadraticCurveTo(-12, -78, -17, -76);
    ctx.moveTo(2, -65); ctx.quadraticCurveTo(12, -78, 17, -76);
    ctx.stroke();
    ellipse(ctx, -17, -76, 2.6, 2.6, '#ffd166');
    ellipse(ctx, 17, -76, 2.6, 2.6, '#ffd166');
  },
  snail(ctx, o) {
    ellipse(ctx, 2, -12, 27, 11, '#a8c686');
    ellipse(ctx, 24, -22, 9, 10, '#bcd69a');
    ctx.strokeStyle = '#7fae5a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(20, -30); ctx.lineTo(15, -46);
    ctx.moveTo(27, -30); ctx.lineTo(29, -47);
    ctx.stroke();
    ellipse(ctx, 15, -48, 3.6, 3.6, '#3a2c1e');
    ellipse(ctx, 29, -49, 3.6, 3.6, '#3a2c1e');
    ellipse(ctx, 27, -20, 1.8, 1.8, '#3a2c1e');
    ellipse(ctx, -8, -34, 24, 24, o.colour);
    for (let i = 0; i < o.count; i++) {
      ctx.strokeStyle = shade(o.colour, -36 - i * 6);
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(-8, -34, Math.max(2.5, 19 - i * 4.4), 0.4, Math.PI * 1.75); ctx.stroke();
    }
    ellipse(ctx, -16, -46, 6, 4, 'rgba(255,255,255,0.4)', -0.6);
  },
};

export const KEEPSAKE_KINDS = Object.keys(DRAWERS);

// Draw one keepsake with its catalogue label and pattern band. The pattern
// band and numbered brass label are part of the fiction: gardeners tag every
// piece, which is exactly what makes pattern and label differences fair.
export function drawKeepsake(ctx, object) {
  if (object.hidden) return;
  ctx.save();
  ctx.translate(object.x, object.y);
  // soft shelf shadow
  ctx.fillStyle = 'rgba(30,20,12,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 2, 30 * object.size, 6 * object.size, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(object.flip * object.size, object.size);
  ctx.rotate(object.turn);
  DRAWERS[object.kind](ctx, object);
  ctx.restore();

  // pattern band on a little stand card in front of the piece
  ctx.save();
  ctx.translate(object.x, object.y);
  const cardW = 30 * object.size;
  ctx.fillStyle = '#fdf6e0';
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.roundRect(-cardW / 2, -13 * object.size, cardW, 13 * object.size, 3);
  ctx.fill(); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(-cardW / 2, -13 * object.size, cardW, 13 * object.size, 3); ctx.clip();
  if (object.pattern === 'stripes') {
    ctx.fillStyle = object.colour;
    for (let x = -cardW / 2; x < cardW / 2; x += 7) ctx.fillRect(x, -13 * object.size, 3.4, 13 * object.size);
  } else if (object.pattern === 'dots') {
    ctx.fillStyle = object.colour;
    for (let x = -cardW / 2 + 4; x < cardW / 2; x += 8) {
      ctx.beginPath(); ctx.arc(x, -6.5 * object.size, 2.3, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(120,95,60,0.35)';
    ctx.fillRect(-cardW / 2, -8 * object.size, cardW, 2.2);
  }
  ctx.restore();
  // brass number label
  ctx.fillStyle = '#c9a35f';
  ctx.strokeStyle = 'rgba(90,64,25,0.7)';
  ctx.beginPath(); ctx.roundRect(cardW / 2 - 15, -24 * object.size, 17, 12, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2a12';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(object.label), cardW / 2 - 6.5, -17.5 * object.size);
  ctx.restore();
}
