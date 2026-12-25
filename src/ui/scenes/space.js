// Eras 4–7: out of the atmosphere, and the ruins are already there.
import { H, W, columns, dais, disc, glow, ground, haze, line, mix, nebula, poly, puff, rgba, ridge, seeded, sky, stars, twinkle, wrap } from './kit.js';

const TAU = Math.PI * 2;

// A lit sphere with banding or continents, clipped to its disc.
function planet(ctx, x, y, r, { base, dark, light, paint, air }) {
  if (air) glow(ctx, x, y, r * 1.35, air, 0.55);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.fillStyle = base; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  paint?.(ctx);
  const shade = ctx.createRadialGradient(x - r * 0.45, y - r * 0.5, r * 0.1, x - r * 0.1, y - r * 0.1, r * 1.35);
  shade.addColorStop(0, rgba(light, 0.45)); shade.addColorStop(0.45, rgba(dark, 0.05)); shade.addColorStop(1, rgba(dark, 0.95));
  ctx.fillStyle = shade; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// --- Era 4: Space Age. A launch field on the airless moon. ------------------

const PADS = [[38, 126], [250, 127], [84, 123], [204, 123], [14, 130], [270, 131]];
const STATIONS = [[196, 40, 1], [118, 26, 0.62], [252, 62, 0.75], [160, 62, 0.45], [226, 22, 0.42], [100, 54, 0.4]];

export const orbit = {
  cap: [6, 6],
  back(ctx) {
    const rng = seeded(81);
    sky(ctx, [[0, '#02040c'], [0.6, '#081327'], [1, '#13284a']]);
    stars(ctx, rng, 420, { bottom: 130 });
    nebula(ctx, rng, 220, 40, 80, ['#1b2f5c', '#2a2456'], 40, 0.12);
    planet(ctx, 64, 60, 44, {
      base: '#2f78b8', dark: '#030818', light: '#d8f2ff', air: '#5fb4ff',
      paint(c) {
        const land = seeded(7);
        for (let i = 0; i < 26; i++) { const cx = 26 + land() * 80, cy = 22 + land() * 78; for (let j = 0; j < 7; j++) { c.fillStyle = mix('#3f7f4c', '#9c8a58', land()); c.beginPath(); c.ellipse(cx + (land() - 0.5) * 11, cy + (land() - 0.5) * 6, 1.5 + land() * 4, 1 + land() * 2.4, land() * 3, 0, TAU); c.fill(); } if (i > 9) i += 2; }
        for (let i = 0; i < 34; i++) { c.fillStyle = `rgba(255,255,255,${0.12 + land() * 0.3})`; c.beginPath(); c.ellipse(20 + land() * 90, 16 + land() * 90, 4 + land() * 12, 0.7 + land() * 1.8, -0.25, 0, TAU); c.fill(); }
      },
    });
    // The debris ring that salvage crews work.
    ctx.save(); ctx.translate(64, 60); ctx.rotate(-0.28);
    for (let i = 0; i < 420; i++) { const a = rng() * TAU, r = 58 + rng() * 16; const y = Math.sin(a) * r * 0.2; if (y < 0 && Math.hypot(Math.cos(a) * r, y) < 44) continue; disc(ctx, Math.cos(a) * r, y, 0.25 + rng() ** 4 * 1, rgba(rng() < 0.3 ? '#ffd9a0' : '#c4d4e8', 0.35 + rng() * 0.6)); }
    ctx.restore();
  },
  front(ctx, { a }) {
    const rng = seeded(82);
    ridge(ctx, { seed: 23, base: 126, height: 22, scale: 0.028, color: '#5c6a80', shade: '#2c3648', sharp: true, lit: 'rgba(210,230,255,0.35)' });
    ground(ctx, rng, 125, '#1e2532', '#59667a', { speck: 220 });
    for (let i = 0; i < 20; i++) { const x = rng() * W, y = 128 + rng() ** 0.8 * 48, r = 1.5 + (y - 124) * 0.15 * rng(); ctx.fillStyle = 'rgba(12,16,26,0.45)'; ctx.beginPath(); ctx.ellipse(x, y, r * 2.4, r * 0.6, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(205,222,245,0.3)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.ellipse(x, y + 0.3, r * 2.4, r * 0.6, 0, 0.2, Math.PI - 0.2); ctx.stroke(); }
    for (let i = 0; i < a; i++) {
      const [x, y] = PADS[i], s = 0.75 + (y - 122) * 0.05;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.fillStyle = '#232c3c'; ctx.beginPath(); ctx.ellipse(0, 0, 19, 3.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7888a0'; ctx.beginPath(); ctx.ellipse(0, -1.2, 17, 3, 0, 0, TAU); ctx.fill();
      for (let yy = 0; yy < 46; yy += 5) { line(ctx, [[-13, -yy], [-8, -yy - 5]], '#93a4bd', 0.6); line(ctx, [[-8, -yy], [-13, -yy - 5]], '#5b6a82', 0.6); }
      line(ctx, [[-13, 0], [-13, -50]], '#b8c8de', 1); line(ctx, [[-8, 0], [-8, -50]], '#6e7f98', 1); line(ctx, [[-8, -34], [-3, -34]], '#93a4bd', 1); disc(ctx, -10.5, -51, 1.1, '#ff7a6a');
      ctx.restore();
    }
    columns(ctx, { stone: '#7b8ba3', dark: '#262f40', light: '#d8e6fa' });
    dais(ctx, { stone: '#6f7f97', dark: '#20283a', light: '#cfe0f7', rune: 'rgba(150,210,255,0.8)' });
  },
  live(ctx, t, { a, b }) {
    twinkle(ctx, t, 83, 26, { bottom: 100, color: '#dcebff' });
    for (let i = 0; i < b; i++) {
      const [sx, sy, s] = STATIONS[i], x = sx + Math.sin(t * 0.05 + i) * 7, y = sy + Math.cos(t * 0.07 + i * 2) * 2;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.2);
      line(ctx, [[-20, 0], [20, 0]], '#9fb2cc', 1.2);
      for (const side of [-1, 1]) for (const k of [11, 18]) { ctx.fillStyle = '#e3b65e'; ctx.fillRect(side * k - 2.7, -8, 5.4, 16); ctx.fillStyle = '#7d5a24'; for (let r = -7; r < 8; r += 3) ctx.fillRect(side * k - 2.7, r, 5.4, 0.4); }
      ctx.save(); ctx.scale(1, 0.42 + 0.08 * Math.sin(t * 0.4)); ctx.strokeStyle = '#dfeaf8'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#f3f8ff'; ctx.fillRect(-2.4, -6, 4.8, 12); disc(ctx, 0, -1, 1.1, '#ffd98a');
      if (Math.sin(t * 3 + i) > 0.6) glow(ctx, 0, -7, 4, '#ff6a5a', 0.9);
      ctx.restore();
    }
    for (let i = 0; i < a; i++) {
      const [x, y] = PADS[i], s = 0.75 + (y - 122) * 0.05, cycle = wrap(t / 13 + i * 0.29, 1);
      const rise = cycle < 0.55 ? 0 : ((cycle - 0.55) / 0.45) ** 2.2 * 190;
      if (cycle > 0.5) {
        const burn = Math.min(1, (cycle - 0.5) * 12);
        for (let p = 0; p < 12; p++) { const f = p / 12, py = y - 2 - rise * (1 - f) ** 1.2; if (rise > 1) puff(ctx, x + 2 * s + Math.sin(p * 2 + t * 3) * (1 + f * 2), py, (3 + f * 7) * s, f < 0.15 ? '#ffd9a0' : '#c9d4e6', 0.3 * (1 - cycle) * 2.2); }
        glow(ctx, x + 2 * s, y - 2, 26 * s, '#ffb25a', 0.5 * burn * Math.max(0, 1 - rise / 60), 0.4);
        const flame = (9 + Math.sin(t * 40) * 2) * s; poly(ctx, [[x - 0.4 * s, y - 3 - rise], [x + 2 * s, y - 3 - rise + flame], [x + 4.4 * s, y - 3 - rise]], '#ffcf6a'); glow(ctx, x + 2 * s, y - rise, 12 * s, '#ff9a4a', 0.8);
      }
      ctx.save(); ctx.translate(x + 2 * s, y - 3 - rise); ctx.scale(s, s); ctx.globalAlpha = cycle < 0.06 ? cycle / 0.06 : 1;
      poly(ctx, [[-3.4, 0], [-3.4, -22], [0, -33], [0, 0]], '#f7fbff'); poly(ctx, [[3.4, 0], [3.4, -22], [0, -33], [0, 0]], '#94a5bf'); poly(ctx, [[-3.4, -9], [-7, 1], [-3.4, 0]], '#d96a5a'); poly(ctx, [[3.4, -9], [7, 1], [3.4, 0]], '#8f3f3c'); disc(ctx, 0, -19, 1.5, '#2c4d77');
      ctx.restore();
    }
  },
};

// --- Era 5: Solar System. Domes on red ground, a ringed giant above. --------

const DOMES = [[36, 127, 15], [246, 128, 17], [84, 123, 10], [203, 123, 11], [12, 132, 11], [268, 122, 9], [62, 122, 7], [224, 122, 7], [112, 122, 6], [170, 122, 6]];

export const solar = {
  cap: [10, 10],
  back(ctx) {
    const rng = seeded(101);
    sky(ctx, [[0, '#0c0a1a'], [0.35, '#2a1a30'], [0.6, '#74403c'], [0.75, '#c97a50'], [1, '#c97a50']]);
    stars(ctx, rng, 220, { bottom: 80, tint: '#ffe9d8' });
    glow(ctx, 40, 34, 34, '#fff0c8', 0.8); disc(ctx, 40, 34, 4.6, '#fffaf0');
    // The giant, with rings that pass behind and in front.
    const ring = (from, to) => { ctx.save(); ctx.translate(196, 56); ctx.rotate(-0.32); for (let r = 47; r < 78; r += 1.5) { const n = Math.abs(Math.sin(r * 1.7) * Math.cos(r * 0.6)); ctx.strokeStyle = rgba(mix('#f0cf9c', '#a06a4c', n), r > 60 && r < 63 ? 0.1 : 0.3 + n * 0.35); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.23, 0, from, to); ctx.stroke(); } ctx.restore(); };
    ring(Math.PI, TAU);
    planet(ctx, 196, 56, 35, {
      base: '#d9a066', dark: '#1d0d18', light: '#fff0d0', air: '#e9a868',
      paint(c) { const n = seeded(5); c.save(); c.translate(196, 56); c.rotate(-0.32); for (let y = -36; y < 36; y += 2.6) { c.fillStyle = rgba(mix('#f3d3a0', '#a85a3c', n()), 0.75); c.fillRect(-40, y, 80, 1.4 + n() * 2.2); } c.fillStyle = 'rgba(160,60,40,0.75)'; c.beginPath(); c.ellipse(-12, 12, 7, 3.2, 0, 0, TAU); c.fill(); c.restore(); },
    });
    ring(0, Math.PI);
    haze(ctx, 112, 24, '#ffb07a', 0.35);
    ridge(ctx, { seed: 33, base: 122, height: 36, scale: 0.016, color: '#a35a44', shade: '#c8764e' });
    haze(ctx, 118, 8, '#ffbf8a', 0.3);
  },
  front(ctx, { a, b }) {
    const rng = seeded(102);
    ridge(ctx, { seed: 38, base: 127, height: 16, scale: 0.03, color: '#7a3c33', shade: '#5a2a28', sharp: true });
    ground(ctx, rng, 124, '#331519', '#8c4635', { speck: 300 });
    for (let i = 0; i < 9; i++) { ctx.strokeStyle = 'rgba(255,190,140,0.09)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-10, 130 + i * 5.4); ctx.bezierCurveTo(70, 127 + i * 5.6, 190, 134 + i * 5.2, W + 10, 129 + i * 5.6); ctx.stroke(); }
    for (let i = b - 1; i >= 0; i--) {
      const [x, y, r] = DOMES[i];
      ctx.fillStyle = 'rgba(20,6,10,0.4)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 0.6, r * 1.2, r * 0.2, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.clip();
      const g = ctx.createLinearGradient(0, y - r, 0, y); g.addColorStop(0, '#9fdcc9'); g.addColorStop(1, '#3f7f6a'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r);
      for (let k = 0; k < 7; k++) disc(ctx, x - r + rng() * r * 2, y - rng() * r * 0.25, r * (0.12 + rng() * 0.12), rng() < 0.5 ? '#2f6a3c' : '#5a9a4a');
      ctx.fillStyle = '#f2e6cf'; ctx.fillRect(x - r * 0.35, y - r * 0.5, r * 0.28, r * 0.5); ctx.fillRect(x + r * 0.05, y - r * 0.68, r * 0.26, r * 0.68); ctx.fillStyle = '#ffcf7a'; ctx.fillRect(x - r * 0.28, y - r * 0.4, r * 0.1, r * 0.1); ctx.fillRect(x + r * 0.12, y - r * 0.55, r * 0.1, r * 0.1); ctx.fillRect(x + r * 0.12, y - r * 0.3, r * 0.1, r * 0.1);
      ctx.restore();
      ctx.strokeStyle = 'rgba(225,255,245,0.75)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.stroke();
      ctx.lineWidth = 0.3; for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(r * k) + 0.01, r, 0, k < 0 ? Math.PI : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : 0); ctx.stroke(); }
      line(ctx, [[x - r * 0.75, y - r * 0.4], [x - r * 0.4, y - r * 0.8]], 'rgba(255,255,255,0.7)', 0.8);
      ctx.fillStyle = '#d8c4ac'; ctx.fillRect(x - r - 1, y - 1, r * 2 + 2, 1.8);
    }
    if (a > 0) { // The rig that hauls ore down.
      line(ctx, [[104, 128], [112, 98], [120, 128]], '#e8c9a0', 1); line(ctx, [[107, 117], [117, 117]], '#e8c9a0', 0.8); line(ctx, [[109, 108], [115, 108]], '#e8c9a0', 0.8); disc(ctx, 112, 97, 1.6, '#ffdf9a');
    }
    columns(ctx, { stone: '#9a5a45', dark: '#3a1a1e', light: '#f0b088' });
    dais(ctx, { stone: '#8f5341', dark: '#35181c', light: '#e8a67c', rune: 'rgba(170,240,190,0.7)' });
  },
  live(ctx, t, { a, b }) {
    twinkle(ctx, t, 103, 16, { bottom: 60, color: '#fff0dc' });
    // Mined asteroids tumble past, each cut by a drill beam.
    for (let i = 0; i < a; i++) {
      const s = 2.4 + (i * 5 % 7) * 0.7, x = wrap(i * 67 + t * (1.4 + (i % 3) * 0.7), W + 40) - 20, y = 20 + (i * 37) % 62 + Math.sin(t * 0.2 + i) * 3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.12 * (i % 2 ? 1 : -1) + i);
      const n = seeded(200 + i), pts = Array.from({ length: 9 }, (_, k) => { const r = s * (0.75 + n() * 0.45), q = k / 9 * TAU; return [Math.cos(q) * r, Math.sin(q) * r]; });
      poly(ctx, pts, '#4a343a'); poly(ctx, pts.map(([px, py]) => [px * 0.72 - s * 0.14, py * 0.72 - s * 0.14]), '#8a6a5e'); disc(ctx, s * 0.2, s * 0.15, s * 0.22, '#3a262c'); disc(ctx, -s * 0.3, -s * 0.1, s * 0.12, '#ffcf7a');
      ctx.restore();
      if (Math.sin(t * 0.7 + i * 1.9) > 0.1) { const mx = x + 13, my = y - 7; line(ctx, [[mx, my], [x + s * 0.5, y]], 'rgba(150,255,210,0.75)', 0.5); glow(ctx, x + s * 0.5, y, 5, '#a8ffd8', 0.8); poly(ctx, [[mx - 1, my + 1], [mx + 3, my - 1.6], [mx + 4, my + 1]], '#e8ecf4'); }
    }
    for (let i = 0; i < b; i++) { const [x, y, r] = DOMES[i]; glow(ctx, x, y - r * 0.3, r * 1.6, '#ffdca0', 0.14 + 0.05 * Math.sin(t * 0.8 + i)); }
    for (let i = 0; i < 12; i++) { const age = wrap(t * 0.07 + i * 0.13, 1); puff(ctx, age * (W + 60) - 30, 134 + (i * 17) % 40, 12 + (i % 4) * 5, '#e09068', 0.09 * Math.sin(age * Math.PI)); }
  },
};

// --- Era 6: Interstellar. The gate, and the dark behind it. -----------------

export const interstellar = {
  cap: [8, 8],
  back(ctx) {
    const rng = seeded(121);
    sky(ctx, [[0, '#03030f'], [0.6, '#0d0a26'], [1, '#1a1440']]);
    nebula(ctx, rng, 60, 50, 90, ['#3a2a8a', '#5a3aa8', '#1f3f8a'], 60, 0.16);
    nebula(ctx, rng, 230, 70, 80, ['#8a3a7a', '#4a2a8a', '#2a4aa0'], 55, 0.14);
    stars(ctx, rng, 520, { bottom: 140, tint: '#e4e0ff' });
    for (const [x, y, r, c] of [[34, 28, 9, '#ffcf9a'], [246, 36, 11, '#9ac4ff'], [88, 18, 6, '#ffffff']]) { glow(ctx, x, y, r * 2, c, 0.8); disc(ctx, x, y, r * 0.14, '#ffffff'); line(ctx, [[x - r, y], [x + r, y]], rgba(c, 0.35), 0.35); line(ctx, [[x, y - r], [x, y + r]], rgba(c, 0.35), 0.35); }
  },
  front(ctx, { a }) {
    const rng = seeded(122);
    ridge(ctx, { seed: 51, base: 128, height: 24, scale: 0.045, color: '#4b4790', shade: '#211d4c', sharp: true, lit: 'rgba(190,190,255,0.45)' });
    ground(ctx, rng, 125, '#100d2a', '#3a3678', { speck: 120 });
    for (let i = 0; i < 26; i++) { const x = rng() * W, y = 127 + rng() * 50; line(ctx, [[x, y], [x + 8 + rng() * 20, y + (rng() - 0.5) * 5], [x + 26 + rng() * 14, y + (rng() - 0.5) * 7]], 'rgba(180,185,255,0.14)', 0.5); }
    // The gate itself.
    ctx.save(); ctx.translate(140, 78);
    const g = ctx.createLinearGradient(-50, -50, 50, 50); g.addColorStop(0, '#c8c6ff'); g.addColorStop(0.5, '#6a66b8'); g.addColorStop(1, '#26224f');
    ctx.strokeStyle = '#17143a'; ctx.lineWidth = 11; ctx.beginPath(); ctx.ellipse(0, 0, 56, 58, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = g; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 0, 56, 58, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,16,50,0.7)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(0, 0, 56, 58, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 16; i++) { const q = i / 16 * TAU + 0.1; ctx.save(); ctx.translate(Math.cos(q) * 56, Math.sin(q) * 58); ctx.rotate(q); ctx.fillStyle = i < a * 2 ? '#fff2c0' : '#3a3570'; ctx.fillRect(-3, -2, 6, 4); ctx.fillStyle = '#1b1742'; ctx.fillRect(4, -3.4, 3, 6.8); ctx.restore(); }
    ctx.restore();
    ground(ctx, rng, 137, 'rgba(16,13,42,0.9)', 'rgba(50,46,108,0)', { speck: 0 });
    columns(ctx, { stone: '#5a559c', dark: '#1b1742', light: '#c4c2ff' });
    dais(ctx, { stone: '#4c4890', dark: '#15123a', light: '#b4b2f4', rune: 'rgba(200,205,255,0.95)' });
  },
  liveBack(ctx, t, { a }) {
    // What shows through the gate deepens with every one you open.
    twinkle(ctx, t, 123, 30, { bottom: 120, color: '#e8e6ff' });
    ctx.save();
    ctx.beginPath(); ctx.ellipse(140, 78, 54, 56, 0, 0, TAU); ctx.clip();
    glow(ctx, 140, 78, 62, '#6a5cff', 0.25 + a * 0.05); glow(ctx, 140, 78, 26, '#ffffff', 0.15 + a * 0.05);
    for (let i = 0; i < 46; i++) { const age = wrap(t * 0.22 + i * 0.618, 1), q = i * i * 1.37 + t * 0.05, r = age ** 1.8 * 62, r2 = Math.max(0, age - 0.07) ** 1.8 * 62; line(ctx, [[140 + Math.cos(q) * r2, 78 + Math.sin(q) * r2], [140 + Math.cos(q) * r, 78 + Math.sin(q) * r]], rgba(i % 5 ? '#b9b6ff' : '#ffd9a8', age * 0.85), 0.3 + age * 0.9); }
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(170,165,255,${0.16})`; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 40; i++) { const q = i * 0.17 + k * TAU / 3 - t * 0.25, r = i * 1.45; const p = [140 + Math.cos(q) * r, 78 + Math.sin(q) * r]; if (i) ctx.lineTo(...p); else ctx.moveTo(...p); } ctx.stroke(); }
    ctx.restore();
  },
  live(ctx, t, { b }) {
    for (let i = 0; i < 16; i++) { const q = i / 16 * TAU + 0.1, on = Math.max(0, Math.sin(t * 1.6 - i * 0.8)); if (on > 0.4) glow(ctx, 140 + Math.cos(q) * 56, 78 + Math.sin(q) * 58, 6, '#dcd8ff', on * 0.6); }
    // Seed ships leave through the gate and grow small.
    for (let i = 0; i < b; i++) {
      const age = wrap(t * 0.045 + i / b, 1), e = 1 - age, side = i % 2 ? 1 : -1, x = 140 + side * e ** 1.6 * 150, y = 74 + (i % 3 - 1) * 16 * e - e * 18, s = 0.12 + e * 0.95;
      ctx.save(); ctx.translate(x, y); ctx.scale(-side * s, s); ctx.globalAlpha = Math.min(1, age * 8, e * 7);
      glow(ctx, -13, 0, 12, '#8fc0ff', 0.9, 0.5); line(ctx, [[-36, 0], [-12, 0]], 'rgba(150,190,255,0.5)', 1.2);
      poly(ctx, [[14, 0], [2, -4.6], [-11, -3.6], [-13, 0]], '#eeecff'); poly(ctx, [[14, 0], [2, 4.2], [-11, 3.6], [-13, 0]], '#6d69a8'); poly(ctx, [[-4, -4], [-11, -10], [-12, -3.6]], '#aaa6ea'); disc(ctx, 4, -1.2, 1.4, '#a8f0c0');
      ctx.restore();
    }
  },
};

// --- Era 7: Dyson Era. A sun in a cage. --------------------------------------

const SUN = { x: 140, y: 58 };

export const dyson = {
  cap: [12, 8],
  back(ctx) {
    const rng = seeded(141);
    sky(ctx, [[0, '#150a08'], [0.5, '#2c1508'], [1, '#5a2c0c']]);
    stars(ctx, rng, 200, { bottom: 140, tint: '#ffe6c0' });
    glow(ctx, SUN.x, SUN.y, 175, '#ff9a2c', 0.6); glow(ctx, SUN.x, SUN.y, 90, '#ffd06a', 0.9);
    disc(ctx, SUN.x, SUN.y, 39, '#ffdf8a'); glow(ctx, SUN.x - 6, SUN.y - 8, 44, '#fffbe8', 1);
    ctx.save(); ctx.beginPath(); ctx.arc(SUN.x, SUN.y, 39, 0, TAU); ctx.clip();
    for (let i = 0; i < 130; i++) { const q = rng() * TAU, r = Math.sqrt(rng()) * 39; glow(ctx, SUN.x + Math.cos(q) * r, SUN.y + Math.sin(q) * r, 2 + rng() * 5, rng() < 0.6 ? '#ff9a30' : '#fff6cc', 0.28); }
    ctx.restore();
  },
  liveBack(ctx, t, { a }) {
    // Prominences.
    for (let i = 0; i < 7; i++) { const q = i * 0.9 + Math.sin(t * 0.05 + i) * 0.3, lift = 5 + 4 * Math.sin(t * 0.3 + i * 1.7); ctx.save(); ctx.translate(SUN.x + Math.cos(q) * 38, SUN.y + Math.sin(q) * 38); ctx.rotate(q + Math.PI / 2); ctx.strokeStyle = 'rgba(255,170,70,0.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 0, 6, lift, 0, Math.PI, TAU); ctx.stroke(); ctx.restore(); }
    // The swarm: one ring of collectors after another.
    for (let k = 0; k < a; k++) {
      const r = 47 + (k % 6) * 7.5, tilt = k * 0.55 + 0.2, flat = 0.22 + (k % 4) * 0.13, count = 12 + (k % 3) * 4;
      ctx.save(); ctx.translate(SUN.x, SUN.y); ctx.rotate(tilt);
      ctx.strokeStyle = 'rgba(255,205,120,0.35)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(0, 0, r, r * flat, 0, 0, TAU); ctx.stroke();
      for (let i = 0; i < count; i++) {
        const q = i / count * TAU + t * (0.05 + (k % 3) * 0.02) * (k % 2 ? 1 : -1), px = Math.cos(q) * r, py = Math.sin(q) * r * flat;
        if (Math.sin(q) < 0 && Math.hypot(px, py) < 38) continue;
        const s = 1.3 + Math.sin(q) * 0.45, across = Math.hypot(px, py) < 39;
        ctx.fillStyle = across ? '#3a1c08' : Math.sin(q * 3 + t) > 0.7 ? '#fffbe0' : '#e0a23c'; ctx.fillRect(px - s * 1.5, py - s, s * 3, s * 2); ctx.fillStyle = across ? '#5a3010' : '#7d4c14'; ctx.fillRect(px - 0.2, py - s, 0.4, s * 2);
      }
      ctx.restore();
    }
  },
  front(ctx, { b }) {
    const rng = seeded(142);
    // A deck of old collectors, plated edge to edge.
    ground(ctx, rng, 125, '#1c0e08', '#7a4a1c', { speck: 40, edge: 'rgba(255,220,140,0.85)' });
    ctx.save(); ctx.beginPath(); ctx.rect(-10, 125, W + 20, 70); ctx.clip();
    for (let i = -14; i <= 14; i++) line(ctx, [[140 + i * 10, 125], [140 + i * 48, H + 6]], 'rgba(20,8,2,0.5)', 0.7);
    for (let i = 1; i < 8; i++) { const y = 125 + 56 * (i / 8) ** 1.7; line(ctx, [[-10, y], [W + 10, y]], 'rgba(20,8,2,0.5)', 0.6); line(ctx, [[-10, y + 0.7], [W + 10, y + 0.7]], 'rgba(255,205,120,0.16)', 0.4); }
    ctx.restore();
    const FORGES = [[30, 127, 1], [250, 127, 1], [84, 125, 0.6], [198, 125, 0.6], [8, 125, 0.7], [272, 125, 0.7], [58, 124, 0.45], [224, 124, 0.45]];
    for (let i = 0; i < b; i++) {
      const [x, y, s] = FORGES[i]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      poly(ctx, [[-14, 0], [-9, -34], [9, -34], [14, 0]], '#3a1f10'); poly(ctx, [[-14, 0], [-9, -34], [-3, -34], [-6, 0]], '#a86a2a'); poly(ctx, [[-13, -34], [13, -34], [10, -39], [-10, -39]], '#c98a3c'); poly(ctx, [[-5, 0], [-4, -13], [4, -13], [5, 0]], '#ffcf6a'); glow(ctx, 0, -6, 16, '#ff9a30', 0.8);
      for (let r = -18; r > -34; r -= 5) line(ctx, [[-9.5, r], [10.5, r]], 'rgba(255,200,110,0.35)', 0.6);
      ctx.restore();
    }
    columns(ctx, { stone: '#8f5f2a', dark: '#2a1408', light: '#ffd27a' });
    dais(ctx, { stone: '#84571f', dark: '#271206', light: '#ffce74', rune: 'rgba(255,245,200,0.95)' });
  },
  live(ctx, t, { a, b }) {
    const F = [[30, 88, 1], [250, 88, 1], [84, 101, 0.6], [198, 101, 0.6], [8, 98, 0.7], [272, 98, 0.7], [58, 106, 0.45], [224, 106, 0.45]];
    for (let i = 0; i < b; i++) { const [x, y, s] = F[i], p = 0.6 + 0.4 * Math.sin(t * 2.2 + i * 1.3); glow(ctx, x, y - 6 * s, 13 * s, '#fff0b0', p); disc(ctx, x, y - 6 * s, 3.4 * s * (0.8 + 0.2 * p), '#fffbe6'); line(ctx, [[SUN.x + (x - SUN.x) * 0.3, SUN.y + (y - SUN.y) * 0.3], [x, y - 6 * s]], `rgba(255,225,140,${0.12 + 0.1 * p})`, 1.6 * s); }
    // Light beamed down to the ring.
    const beam = 0.08 + Math.min(0.14, a * 0.012); ctx.save(); ctx.globalCompositeOperation = 'lighter'; poly(ctx, [[132, 90], [148, 90], [196, 150], [84, 150]], `rgba(255,205,110,${beam + 0.02 * Math.sin(t)})`); ctx.restore();
    for (let i = 0; i < 18; i++) { const age = wrap(t * 0.06 + i * 0.37, 1); glow(ctx, 20 + (i * 53) % 240 + Math.sin(t * 0.4 + i) * 6, 172 - age * 80, 1.6, '#ffe6a0', 0.7 * Math.sin(age * Math.PI)); }
  },
};
