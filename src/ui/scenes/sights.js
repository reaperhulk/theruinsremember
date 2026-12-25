// Something passes behind the ruins now and then: one sight for each era,
// and another in `strangers.js`, about once a minute and a half. `p` runs from 0 to 1 while it crosses.
import { getSightId } from '../../game/engine.js';
import { H, W, disc, glow, line, poly, rgba } from './kit.js';
import { STRANGERS } from './strangers.js';

const TAU = Math.PI * 2;
const EVERY = 85;
const LASTS = { 1: 16, 2: 38, 3: 26, 4: 11, 5: 9, 6: 7, 7: 13, 8: 24, 9: 28, 10: 15 };
const rise = p => Math.min(1, p * 6, (1 - p) * 6);
const across = (p, from, to) => from + (to - from) * p;

// Where each sight is, and how wide it is to point at. Those that fly keep to
// this path as they are drawn.
const PATHS = {
  1: (t, p) => [across(p, -30, W + 60) - 16, 52 - p * 14, 24],
  2: (t, p) => [across(p, W + 40, -45), 34 + Math.sin(t * 0.3) * 1.5, 26],
  3: (t, p) => [across(p, -70, W + 70), 48 + Math.sin(t * 0.4) * 5, 34],
  4: (t, p) => [across(p, W + 30, 60), across(p, 8, 62), 22],
  5: (t, p) => [across(p, 4, 78), across(p, 40, 26), 14],
  6: (t, p) => { const far = Math.max(0, (p - 0.1) / 0.9) ** 2.6; return [W / 2 + far * 190, 62 - far * 70, 20]; },
  7: (t, p) => [W / 2 + 40, 57 - 34, 14 + Math.sin(p * Math.PI) * 26],
  8: (t, p) => { const u = Math.min(1, Math.max(0, p * 1.5 - 0.12)); return [across(u, -10, W + 10), 84 - Math.sin(u * Math.PI) * 58, 26]; },
  9: (t, p) => [across(p, W + 45, -45), 46 + Math.sin(t * 0.5) * 9, 26],
  10: (t, p) => [across(p, 20, 226), 14 + p * p * 92, 20],
};

const SIGHTS = {
  // A flock going home, in no hurry.
  1(ctx, t, p) {
    for (let i = 0; i < 9; i++) {
      const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
      const x = across(p, -30, W + 60) - row * 8, y = 52 - p * 14 + row * 3.6 * side + Math.sin(t * 0.9 + i) * 1.5;
      const flap = Math.sin(t * 5 + i * 0.8) * 2.2;
      line(ctx, [[x - 4, y - flap], [x - 1.4, y - 0.8], [x, y], [x + 1.4, y - 0.8], [x + 4, y - flap]], 'rgba(28,22,44,0.85)', 0.9);
    }
  },
  // A freight airship, running lights on.
  2(ctx, t, p) {
    const [x, y] = PATHS[2](t, p);
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#3a2a2c'; ctx.beginPath(); ctx.ellipse(0, 0, 27, 7.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(232,150,96,0.35)'; ctx.beginPath(); ctx.ellipse(-1, 2.6, 23, 4, 0, 0, TAU); ctx.fill();
    for (const k of [-14, -5, 5, 14]) line(ctx, [[k, -6.6], [k * 1.06, 0], [k, 6.6]], 'rgba(20,14,18,0.5)', 0.5);
    poly(ctx, [[20, -2], [32, -8], [31, 0], [32, 8], [20, 2]], '#2b1f23');
    poly(ctx, [[-9, 9], [9, 9], [7, 13], [-7, 13]], '#231a1e');
    for (let i = -2; i <= 2; i++) disc(ctx, i * 3, 11, 0.8, '#ffd58a');
    line(ctx, [[-6, 7], [-6, 9]], '#231a1e', 0.6); line(ctx, [[6, 7], [6, 9]], '#231a1e', 0.6);
    if (t % 1.6 < 0.25) glow(ctx, 32, 0, 6, '#ff5a3c', 0.9);
    glow(ctx, -28, 3, 9, '#ffe2a0', 0.4);
    ctx.restore();
  },
  // Something large, made of whatever the network forgot.
  3(ctx, t, p) {
    const [x, y] = PATHS[3](t, p), a = 0.75 * rise(p);
    ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, 0, 60, '#2ad0b0', 0.16 * a, 0.45);
    for (let i = 0; i < 190; i++) {
      const u = (i * 0.618034) % 1, v = ((i * 0.754877) % 1) * 2 - 1;
      // A whale's outline: blunt head on the right, tapering to a tail.
      const half = 11 * Math.sqrt(Math.max(0, 1 - ((u - 0.66) / (u > 0.66 ? 0.34 : 0.72)) ** 2));
      const sway = Math.sin(t * 1.3 - (1 - u) * 3.4) * (1 - u) * 5;
      const px = -44 + u * 84, py = v * half + sway;
      const lit = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + i * 1.7));
      ctx.fillStyle = rgba(v < -0.1 ? '#5ff0d0' : '#2a9d8f', a * lit);
      ctx.fillRect(px, py, 1.5, 1.5);
    }
    const tail = Math.sin(t * 1.3 - 3.4) * 5;
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { ctx.fillStyle = rgba('#5ff0d0', a * 0.7); ctx.fillRect(-46 - i * 1.6, tail + s * i * 1.3, 1.5, 1.5); }
    for (let i = 0; i < 6; i++) { ctx.fillStyle = rgba('#5ff0d0', a * 0.6); ctx.fillRect(10 - i * 2, 11 + i * 1.7 + Math.sin(t) * 1.5, 1.5, 1.5); }
    disc(ctx, 27, -1, 1, rgba('#eafff8', a));
    ctx.restore();
  },
  // A comet, close enough to see it boil.
  4(ctx, t, p) {
    const [x, y] = PATHS[4](t, p), a = rise(p);
    ctx.globalCompositeOperation = 'lighter';
    for (const [bend, color, length] of [[0, '#9fd4ff', 95], [14, '#ffe9c8', 70]]) {
      for (let i = 0; i < 26; i++) {
        const u = i / 26;
        glow(ctx, x + u * length, y - u * length * 0.38 - bend * u * u, 2 + u * 8, color, a * 0.24 * (1 - u));
      }
    }
    glow(ctx, x, y, 9, '#dff2ff', a); disc(ctx, x, y, 1.6, rgba('#ffffff', a));
  },
  // Another moon crosses the pale sun.
  5(ctx, t, p) {
    const [x, y] = PATHS[5](t, p), a = rise(p);
    ctx.globalAlpha = a;
    disc(ctx, x, y, 7, '#3a2430'); disc(ctx, x - 1.8 * Math.sign(x - 38), y - 0.6, 5.8, '#1c1119');
    ctx.globalAlpha = 1;
    // A thin ring of light at the moment they line up.
    const near = Math.max(0, 1 - Math.hypot(x - 38, y - 32) / 7);
    if (near) glow(ctx, 38, 32, 34, '#fff3d6', near * 0.9);
  },
  // A ship comes home through the gate.
  6(ctx, t, p) {
    const cx = W / 2, cy = 62;
    ctx.globalCompositeOperation = 'lighter';
    const flash = Math.max(0, 1 - Math.abs(p - 0.12) / 0.12);
    glow(ctx, cx, cy, 64, '#cfd0ff', flash * 0.85);
    if (p > 0.1) {
      const u = (p - 0.1) / 0.9, far = u ** 2.6;
      const x = cx + far * 190, y = cy - far * 70, s = 0.35 + far * 4.5;
      line(ctx, [[cx + far * 90, cy - far * 33], [x, y]], rgba('#aab4ff', 0.5 * (1 - u)), 1 + far * 2);
      ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35); ctx.scale(s, s);
      poly(ctx, [[7, 0], [-4, -3.4], [-2.6, 0], [-4, 3.4]], '#dcdcff'); poly(ctx, [[7, 0], [-2.6, 0], [-4, 3.4]], '#8884c8');
      glow(ctx, -4, 0, 4, '#9fd0ff', 0.9);
      ctx.restore();
    }
  },
  // The star throws an arc of itself into the dark and takes it back.
  7(ctx, t, p) {
    const lift = Math.sin(p * Math.PI), cx = W / 2, cy = 57;
    ctx.globalCompositeOperation = 'lighter';
    for (let strand = 0; strand < 4; strand++) {
      const reach = lift * (26 + strand * 5);
      for (let i = 0; i <= 44; i++) {
        const u = i / 44, angle = across(u, -1.25 - strand * 0.03, -0.15 + strand * 0.03);
        const out = 35 + Math.sin(u * Math.PI) * reach;
        const x = cx + Math.cos(angle) * out, y = cy + Math.sin(angle) * out + Math.sin(t * 3 + i + strand) * 0.7;
        glow(ctx, x, y, 4.6 - strand * 0.6, strand % 2 ? '#ffb45c' : '#ff7a3c', lift * 0.34);
      }
    }
  },
  // A procession of lights: some embassy, on its way to a vote.
  8(ctx, t, p) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) {
      const u = p * 1.5 - i * 0.04;
      if (u <= 0 || u >= 1) continue;
      const x = across(u, -10, W + 10), y = 84 - Math.sin(u * Math.PI) * 58 + (i % 3 - 1) * 2.5;
      line(ctx, [[x - 9, y + Math.cos(u * Math.PI) * 5], [x, y]], rgba('#d9b8ff', 0.35), 0.8);
      glow(ctx, x, y, i ? 3.2 : 5.5, i ? '#e2c4ff' : '#fff0c8', 0.95);
    }
  },
  // It swims between galaxies, and does not mind being seen.
  9(ctx, t, p) {
    const [x, y] = PATHS[9](t, p), a = rise(p), beat = Math.sin(t * 1.7);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x, y, 30, '#7f6cff', 0.4 * a);
    for (let k = 0; k < 9; k++) {
      const pts = [];
      for (let i = 0; i <= 12; i++) pts.push([x - 11 + k * 2.75 + Math.sin(t * 1.4 - i * 0.5 + k) * i * 0.35 + i * 1.6, y + 3 + i * (3.1 + (k % 3) * 0.5)]);
      line(ctx, pts, rgba(k % 2 ? '#8fd8ff' : '#c9a6ff', 0.4 * a), 0.7);
    }
    const w = 15 + beat * 1.6, h = 13 - beat * 1.4;
    const g = ctx.createRadialGradient(x - 3, y - 5, 1, x, y, 17);
    g.addColorStop(0, rgba('#f2ecff', 0.8 * a)); g.addColorStop(0.55, rgba('#9a86ff', 0.45 * a)); g.addColorStop(1, rgba('#5a8cff', 0.12 * a));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - w, y + 4); ctx.bezierCurveTo(x - w, y - h * 1.4, x + w, y - h * 1.4, x + w, y + 4);
    for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(x + w - (i + 0.5) * w * 0.4, y + 7.5, x + w - (i + 1) * w * 0.4, y + 4);
    ctx.fill();
  },
  // In another sky, a ship you know is falling for the first time.
  10(ctx, t, p) {
    const [x, y] = PATHS[10](t, p), a = rise(p);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 30; i++) {
      const u = i / 30, q = Math.max(0, p - u * 0.28);
      glow(ctx, across(q, 20, 226), 14 + q * q * 92, 5 * (1 - u) + 1, i < 6 ? '#ffe0a0' : '#ff8a4a', a * 0.4 * (1 - u));
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(184 * p, 206)); ctx.globalAlpha = a;
    poly(ctx, [[9, 0], [2, -2.6], [-8, -2.6], [-8, 2.6], [2, 2.6]], '#5d5560'); poly(ctx, [[-3, -2.4], [-9, -6.5], [-8, -2.4]], '#7c7480');
    glow(ctx, 8, 0, 6, '#ffd08a', 0.9);
    ctx.restore();
  },
};

// When the sight of this stretch of time begins, spread so it can't be set a
// watch by.
function begins(slot) {
  const spread = Math.sin(slot * 127.1) * 43758.5453;
  return slot * EVERY + 18 + (spread - Math.floor(spread)) * 28;
}

// What is passing and how far along it is, or null while nothing is. Every
// other time, whoever has been here before sees something else.
function passing(t, era, again) {
  const slot = Math.floor(t / EVERY), later = again && slot % 2 === 1;
  const p = (t - begins(slot)) / (later ? STRANGERS[era].lasts : LASTS[era]);
  return p > 0 && p < 1 ? { p, later } : null;
}

// With `calm`, it holds still in the middle of its path instead of crossing.
const pose = (t, p, calm) => (calm ? [0, 0.45] : [t, p]);

export function drawSight(ctx, t, era, again, calm = false) {
  const sight = passing(t, era, again);
  if (!sight) return;
  const [when, p] = pose(t, sight.p, calm);
  ctx.save();
  ctx.beginPath(); ctx.rect(-20, -20, W + 40, H + 40); ctx.clip();
  if (sight.later) {
    const [x, y] = STRANGERS[era].path(when, p);
    STRANGERS[era].draw(ctx, when, x, y, rise(p), p);
  } else SIGHTS[era](ctx, when, p);
  ctx.restore();
}

// The passer-by in scene units, or null while there is nothing to see.
export function sightAt(t, era, again, calm = false) {
  const sight = passing(t, era, again);
  if (!sight || sight.p < 0.06 || sight.p > 0.94) return null;
  const [x, y, reach] = (sight.later ? STRANGERS[era].path : PATHS[era])(...pose(t, sight.p, calm));
  return x < 0 || x > W || y < 0 ? null : { x, y, reach, id: getSightId(era, sight.later), p: sight.p };
}
