// Eras 8–10: past the galaxy, past the others, and back to where it started.
import { H, W, columns, dais, disc, glow, ground, line, mix, nebula, poly, rgba, seeded, sky, stars, twinkle, wrap } from './kit.js';
import { planetfall } from './ground.js';

const TAU = Math.PI * 2;

// A tilted spiral galaxy, built from its stars.
function galaxy(ctx, seed, x, y, r, { tilt = -0.35, flat = 0.36, arms = 2, core = '#ffe9c4', inner = '#e8b8ff', outer = '#7aa8ff', count = 1500, turn = 4.4 }) {
  const rng = seeded(seed);
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(1, flat);
  glow(ctx, 0, 0, r * 1.15, outer, 0.22); glow(ctx, 0, 0, r * 0.6, inner, 0.4);
  for (let i = 0; i < count; i++) {
    const d = rng() ** 0.75, arm = Math.floor(rng() * arms) / arms * TAU, q = arm + d * turn + (rng() - 0.5) * (0.35 + (1 - d) * 1.1) * (rng() < 0.25 ? 2.4 : 1), rr = d * r;
    const size = r * (0.003 + rng() ** 3 * 0.011);
    ctx.fillStyle = rgba(d < 0.35 ? mix(core, inner, d / 0.35) : mix(inner, outer, (d - 0.35) / 0.65), (0.3 + rng() * 0.6) * (1 - d * 0.55));
    ctx.beginPath(); ctx.ellipse(Math.cos(q) * rr, Math.sin(q) * rr, size, size / flat * 0.8, 0, 0, TAU); ctx.fill();
  }
  for (let i = 0; i < count / 60; i++) { const d = 0.25 + rng() * 0.7, q = Math.floor(rng() * arms) / arms * TAU + d * turn, rr = d * r; glow(ctx, Math.cos(q) * rr, Math.sin(q) * rr, r * (0.05 + rng() * 0.09), rng() < 0.3 ? '#ff8ab8' : outer, 0.32); }
  ctx.restore();
  glow(ctx, x, y, r * 0.3, core, 1, 0.62);
}

// --- Era 8: Galactic. The hall where every world sends a voice. -------------

const HUBS = [[52, 34], [92, 72], [84, 26], [118, 92], [160, 22], [196, 78], [214, 32], [236, 62], [40, 78], [176, 96], [140, 14], [252, 26]];
const LINKS = [[0, 2], [2, 4], [1, 2], [1, 3], [4, 6], [6, 7], [5, 7], [0, 8], [5, 9], [3, 9], [2, 10], [6, 11], [1, 8], [10, 4]];

export const galactic = {
  cap: [12, 10],
  back(ctx) {
    const rng = seeded(161);
    sky(ctx, [[0, '#080511'], [0.6, '#1b0f2a'], [1, '#2d1a3c']]);
    stars(ctx, rng, 420, { bottom: 140, tint: '#ffe8fb' });
    nebula(ctx, rng, 140, 60, 130, ['#4a2a6a', '#6a3a6a', '#2f3a7a'], 50, 0.1);
    galaxy(ctx, 8, 140, 56, 112, { count: 3600 });
  },
  liveBack(ctx, t, { a }) {
    twinkle(ctx, t, 163, 30, { bottom: 110, color: '#ffe6fa' });
    // Hyperlanes: each one you own joins more of the galaxy.
    for (let i = 0; i < Math.min(LINKS.length, a + (a > 1 ? 2 : 0)); i++) {
      const [from, to] = LINKS[i].map(n => HUBS[n]), mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 - 7;
      ctx.strokeStyle = 'rgba(255,214,246,0.55)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(...from); ctx.quadraticCurveTo(mx, my, ...to); ctx.stroke();
      for (let k = 0; k < 2; k++) { const p = wrap(t * 0.2 + i * 0.31 + k * 0.5, 1), q = 1 - p; glow(ctx, q * q * from[0] + 2 * q * p * mx + p * p * to[0], q * q * from[1] + 2 * q * p * my + p * p * to[1], 3.2, '#fff0b8', 0.95); }
    }
    const lit = new Set(LINKS.slice(0, Math.min(LINKS.length, a + (a > 1 ? 2 : 0))).flat());
    for (const n of lit) { const [x, y] = HUBS[n]; glow(ctx, x, y, 7, '#ffc4f0', 0.6 + 0.2 * Math.sin(t * 2 + n)); disc(ctx, x, y, 1.3, '#ffffff'); ctx.strokeStyle = 'rgba(255,220,248,0.7)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.stroke(); }
  },
  front(ctx, { b }) {
    const rng = seeded(162);
    // Tiers of the hall curve away on both sides.
    for (const side of [-1, 1]) for (let k = 3; k >= 0; k--) {
      const x = 140 + side * (64 + k * 26), top = 120 - k * 13;
      const g = ctx.createLinearGradient(0, top, 0, 134); g.addColorStop(0, mix('#a87aa8', '#4a2c52', k / 5)); g.addColorStop(1, '#22122c'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, 134); ctx.lineTo(x, top + 3); ctx.quadraticCurveTo(x + side * 30, top - 4, x + side * 90, top - 6); ctx.lineTo(x + side * 90, 134); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,240,0.55)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x, top + 3); ctx.quadraticCurveTo(x + side * 30, top - 4, x + side * 90, top - 6); ctx.stroke();
      // Delegates fill the seats as the archives grow.
      for (let i = 0; i < 13; i++) { if (rng() > 0.12 + b * 0.09) continue; const px = x + side * (4 + i * 5.2), py = top + 2.4 - Math.min(6, i * 0.75), s = 0.9 + rng() * 0.7; ctx.fillStyle = ['#e8a8d8', '#a8b8f0', '#f0cf9a', '#9ae0c8', '#c8a0f0'][Math.floor(rng() * 5)]; ctx.beginPath(); ctx.ellipse(px, py, 1.7 * s, 2.3 * s, 0, Math.PI, 0); ctx.fill(); disc(ctx, px, py - 2.9 * s, 1.05 * s, ctx.fillStyle); }
    }
    ground(ctx, rng, 127, '#1a0e24', '#6a4470', { speck: 40, edge: 'rgba(255,220,240,0.6)' });
    ctx.strokeStyle = 'rgba(255,214,240,0.13)'; ctx.lineWidth = 0.6;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(140, 150, 92 + i * 20, 20 + i * 5, 0, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 28; i++) { const q = i / 28 * TAU; line(ctx, [[140 + Math.cos(q) * 78, 150 + Math.sin(q) * 16], [140 + Math.cos(q) * 190, 150 + Math.sin(q) * 44]], 'rgba(20,8,28,0.35)', 0.5); }
    columns(ctx, { stone: '#a8829f', dark: '#3a2142', light: '#ffe2f2' });
    dais(ctx, { stone: '#94688c', dark: '#2c1734', light: '#ffd8ee', rune: 'rgba(255,235,190,0.95)' });
  },
  live(ctx, t, { b }) {
    // Banners, one for each archive.
    for (let i = 0; i < b; i++) {
      const side = i % 2 ? 1 : -1, x = 140 + side * (82 + Math.floor(i / 2) * 13), y = 58 + Math.floor(i / 2) * 1.5, sway = Math.sin(t * 0.9 + i) * 1.6, c = ['#e07ab0', '#7a9af0', '#e8b45a', '#5ac0a0', '#a878e0'][Math.floor(i / 2)];
      line(ctx, [[x, 0], [x, y - 24]], 'rgba(255,230,245,0.2)', 0.4);
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 4, y - 24); ctx.lineTo(x + 4, y - 24); ctx.quadraticCurveTo(x + 4 + sway * 0.4, y - 8, x + 4 + sway, y + 8); ctx.lineTo(x + sway, y + 4); ctx.lineTo(x - 4 + sway, y + 8); ctx.quadraticCurveTo(x - 4 + sway * 0.4, y - 8, x - 4, y - 24); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x - 4, y - 24, 2.4, 24); ctx.strokeStyle = '#fff0d0'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(x + sway * 0.3, y - 13, 2, 0, TAU); ctx.stroke();
    }
  },
};

// --- Era 9: Intergalactic. A bridge across nothing. -------------------------

const ISLANDS = [[44, 34, 24, 21, 0.5], [236, 30, 28, 22, -0.6], [92, 16, 11, 23, 0.9], [188, 14, 9, 24, -0.2], [24, 76, 13, 25, -0.9], [258, 74, 12, 26, 0.3], [74, 56, 7, 27, 0.2], [206, 60, 7, 28, 1.1]];

export const intergalactic = {
  cap: [10, 5],
  back(ctx) {
    const rng = seeded(181);
    sky(ctx, [[0, '#020207'], [0.7, '#090818'], [1, '#14122c']]);
    // The web that everything hangs on.
    const knots = Array.from({ length: 26 }, () => [rng() * W, rng() * 125]);
    for (const [x, y] of knots) {
      const near = [...knots].sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y)).slice(1, 4);
      for (const [nx, ny] of near) for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(150,130,255,${0.05 + rng() * 0.05})`; ctx.lineWidth = 0.4 + rng() * 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + nx) / 2 + (rng() - 0.5) * 16, (y + ny) / 2 + (rng() - 0.5) * 16, nx, ny); ctx.stroke(); }
      glow(ctx, x, y, 6 + rng() * 8, '#8a7aff', 0.22);
    }
    for (let i = 0; i < 90; i++) { const s = 0.3 + rng() * 0.9; ctx.save(); ctx.translate(rng() * W, rng() * 130); ctx.rotate(rng() * 3); ctx.fillStyle = rgba(['#ffd8b0', '#c0ccff', '#e8c8ff'][i % 3], 0.35 + rng() * 0.4); ctx.beginPath(); ctx.ellipse(0, 0, s * 1.8, s * 0.6, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ISLANDS.forEach(([x, y, r, seed, tilt], i) => galaxy(ctx, seed, x, y, r, { tilt, flat: 0.3 + (i % 3) * 0.2, arms: 2 + i % 3, count: r * 30, inner: ['#ffc8a0', '#b8a8ff', '#a0e0e8', '#ffb0d0'][i % 4], outer: ['#8a9aff', '#c890ff', '#7ac8ff', '#ff9ac0'][i % 4], core: '#fff4dc' }));
    // The far end, already lit.
    glow(ctx, 140, 108, 70, '#b8a8ff', 0.5); glow(ctx, 140, 110, 26, '#fff4e0', 0.95, 0.6);
  },
  front(ctx, { a }) {
    const rng = seeded(182);
    const span = d => { const e = d ** 2.2; return { y: 111 + e * 72, w: 3 + e * 190 }; };
    // Underside, then the deck running out to the light.
    poly(ctx, [[137, 111], [143, 111], [140 + 193, H + 4], [140 - 193, H + 4]], '#0d0b1e');
    const g = ctx.createLinearGradient(0, 110, 0, H); g.addColorStop(0, '#d8ccff'); g.addColorStop(0.2, '#6a60a8'); g.addColorStop(1, '#1d1938'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(137.5, 111); ctx.lineTo(142.5, 111); for (let d = 0; d <= 1.001; d += 0.05) { const s = span(d); ctx.lineTo(140 + s.w, s.y); } for (let d = 1; d >= 0; d -= 0.05) { const s = span(d); ctx.lineTo(140 - s.w, s.y); } ctx.closePath(); ctx.fill();
    for (let i = 1; i < 16; i++) { const s = span(i / 16); line(ctx, [[140 - s.w, s.y], [140 + s.w, s.y]], 'rgba(12,8,32,0.4)', 0.3 + i * 0.05); }
    for (let i = 0; i < 90; i++) { const s = span(0.35 + rng() * 0.65); ctx.fillStyle = 'rgba(10,8,28,0.25)'; ctx.beginPath(); ctx.ellipse(140 + (rng() - 0.5) * 2 * s.w, s.y, 1 + rng() * 2, 0.5, 0, 0, TAU); ctx.fill(); }
    // Pylons and cables: more of the span stands with every bridge.
    for (let i = 0; i < Math.min(8, a + 1); i++) {
      const d = 0.74 - i * 0.085, s = span(d), h = 10 + d ** 2 * 104, w = 1 + d * 4.4;
      for (const side of [-1, 1]) {
        const x = 140 + side * s.w;
        poly(ctx, [[x - w, s.y + 1], [x - w * 0.5, s.y - h], [x + w * 0.5, s.y - h], [x + w, s.y + 1]], side < 0 ? '#8f84cc' : '#4a4288'); poly(ctx, [[x - w, s.y + 1], [x - w * 0.5, s.y - h], [x, s.y - h], [x, s.y + 1]], side < 0 ? '#c4baf4' : '#6a60ac');
        const n = span(Math.max(0, d - 0.17)); ctx.strokeStyle = 'rgba(210,200,255,0.5)'; ctx.lineWidth = 0.3 + d * 0.5; ctx.beginPath(); ctx.moveTo(x, s.y - h); ctx.quadraticCurveTo((x + 140 + side * n.w) / 2, n.y, 140 + side * n.w, n.y - (10 + (d - 0.085) ** 2 * 104) * 0.8); ctx.stroke();
      }
    }
    columns(ctx, { stone: '#8278c4', dark: '#231d48', light: '#ece6ff' });
    dais(ctx, { stone: '#6d63ae', dark: '#1a1636', light: '#dcd2ff', rune: 'rgba(235,225,255,0.95)' });
  },
  live(ctx, t, { a, b }) {
    twinkle(ctx, t, 183, 24, { bottom: 105, color: '#e6e0ff' });
    const span = d => { const e = d ** 2.2; return { y: 111 + e * 72, w: 3 + e * 190 }; };
    for (let i = 0; i < Math.min(8, a + 1); i++) { const d = 0.74 - i * 0.085, s = span(d), h = 10 + d ** 2 * 104; for (const side of [-1, 1]) glow(ctx, 140 + side * s.w, s.y - h - 1, 3 + d * 8, '#fff0c8', 0.55 + 0.35 * Math.sin(t * 2.4 - i * 0.7)); }
    // Travelers, all walking toward the light.
    for (let i = 0; i < 12; i++) { const d = 1 - wrap(t * 0.02 + i * 0.083, 1), s = span(d), x = 140 + s.w * (((i * 37) % 17) / 8.5 - 1) * 0.72, h = 1 + d ** 2 * 11; if (d > 0.9 || (Math.abs(x - 140) < 74 && d > 0.6)) continue; ctx.fillStyle = 'rgba(20,14,46,0.85)'; ctx.beginPath(); ctx.ellipse(x, s.y - h * 0.4, h * 0.2, h * 0.42, 0, 0, TAU); ctx.fill(); disc(ctx, x, s.y - h * 0.95, h * 0.17, 'rgba(20,14,46,0.9)'); }
    // The loom's threads, woven across the dark.
    for (let i = 0; i < b * 2; i++) {
      const y0 = 26 + (i * 23) % 78, hue = ['#8affea', '#ffb8e0', '#b8b0ff', '#ffe0a0'][i % 4];
      ctx.strokeStyle = rgba(hue, 0.34); ctx.lineWidth = 0.55; ctx.beginPath();
      for (let x = -10; x <= W + 10; x += 7) { const y = y0 + Math.sin(x * 0.026 + i * 1.3 + t * 0.22) * 13 + Math.sin(x * 0.06 - t * 0.3 + i) * 4; if (x === -10) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
      const x = wrap(t * 17 + i * 61, W + 20) - 10; glow(ctx, x, y0 + Math.sin(x * 0.026 + i * 1.3 + t * 0.22) * 13 + Math.sin(x * 0.06 - t * 0.3 + i) * 4, 3.4, hue, 0.95);
    }
  },
};

// --- Era 10: Multiverse. Every version of the crash site at once. ------------

const WORLDS = [[48, 46, 26, 0], [232, 42, 28, 1], [104, 22, 14, 2], [182, 20, 13, 3], [20, 92, 13, 4], [262, 90, 13, 5], [78, 80, 10, 3], [204, 82, 10, 2], [140, 12, 8, 1], [152, 92, 6, 4]];
const SKIES = [['#2f3563', '#f7b26b', '#33423a'], ['#5a2a38', '#ffb060', '#3a2028'], ['#06202a', '#3ad0b8', '#08262c'], ['#0a1838', '#9ac8ff', '#4a586e'], ['#3a1a34', '#ff9a78', '#6a3028'], ['#160f44', '#c8a8ff', '#3a3474']];

export const multiverse = {
  cap: [10, 9],
  back(ctx) {
    const rng = seeded(201);
    sky(ctx, [[0, '#1c1024'], [0.4, '#4a2a4c'], [0.68, '#c07a6a'], [0.78, '#f6d49a'], [1, '#f6d49a']]);
    stars(ctx, rng, 260, { bottom: 80, tint: '#fff0e0' });
    nebula(ctx, rng, 140, 40, 130, ['#7a3a6a', '#c86a5a', '#4a3a8a', '#e0a060'], 60, 0.1);
    glow(ctx, 140, 118, 120, '#ffe6b0', 0.7, 0.6);
    // The valley again, hanging upside down in the sky.
    ctx.save(); ctx.globalAlpha = 0.2; ctx.translate(0, 84); ctx.scale(1, -0.62); ctx.beginPath(); ctx.rect(0, 0, W, 135); ctx.clip(); ctx.globalCompositeOperation = 'screen'; planetfall.back(ctx); ctx.restore();
  },
  liveBack(ctx, t, { a }) {
    twinkle(ctx, t, 203, 24, { bottom: 90, color: '#fff2dc' });
    // Neighboring universes, each with its own small dusk.
    for (let i = 0; i < a; i++) {
      const [bx, by, r, k] = WORLDS[i], x = bx + Math.sin(t * 0.13 + i * 2) * 3, y = by + Math.cos(t * 0.17 + i) * 2.5, [top, low, land] = SKIES[k];
      glow(ctx, x, y, r * 1.5, low, 0.5);
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      const g = ctx.createLinearGradient(0, y - r, 0, y + r * 0.6); g.addColorStop(0, top); g.addColorStop(1, low); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      disc(ctx, x + r * 0.35, y - r * 0.05, r * 0.14, '#fff6d8');
      ctx.fillStyle = land; ctx.beginPath(); ctx.moveTo(x - r, y + r); for (let q = -1; q <= 1.01; q += 0.1) ctx.lineTo(x + q * r, y + r * (0.36 + Math.sin(q * 5 + i * 2) * 0.09)); ctx.lineTo(x + r, y + r); ctx.fill();
      ctx.fillStyle = mix(land, '#ffffff', 0.35); for (const q of [-0.55, -0.3, 0.45]) ctx.fillRect(x + q * r, y + r * 0.16, r * 0.09, r * 0.3); ctx.beginPath(); ctx.ellipse(x, y + r * 0.62, r * 0.42, r * 0.09, 0, 0, TAU); ctx.fill(); disc(ctx, x, y + r * 0.44, r * 0.17, '#8a7a68');
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,248,232,0.65)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(x, y, r * 0.86, -2.5, -1.9); ctx.stroke();
    }
  },
  front(ctx) {
    const rng = seeded(202);
    // Pale grass, and the paving finally cleared.
    ground(ctx, rng, 124, '#4a3440', '#e0ae84', { speck: 160, edge: 'rgba(255,250,225,0.8)' });
    for (let r = 0; r < 7; r++) for (let i = 0; i < 26; i++) { const y = 127 + r * r * 1.05, s = 5 + r * 2.3, x = 140 + (i - 13 + (r % 2) * 0.5) * s * 2; if (rng() < 0.22) continue; poly(ctx, [[x - s * 0.9, y], [x + s * 0.9, y], [x + s * 0.98, y + 1 + r * 0.75], [x - s * 0.98, y + 1 + r * 0.75]], `rgba(255,236,204,${0.05 + rng() * 0.12})`); }
    columns(ctx, { stone: '#d8b094', dark: '#6a4650', light: '#fff4dc', scale: 1.15 });
    dais(ctx, { stone: '#cda386', dark: '#58394a', light: '#fff0d4', rune: 'rgba(120,60,90,0.85)', wear: 0.3 });
    for (let i = 0; i < 170; i++) { const x = rng() * W, y = 160 + rng() * 24, h = 2 + rng() * 6; line(ctx, [[x, y], [x + (rng() - 0.5) * 3, y - h]], rgba(rng() < 0.3 ? '#fff0c0' : '#6a4a54', 0.6), 0.5); if (rng() < 0.12) disc(ctx, x, y - h, 0.9, rng() < 0.5 ? '#ffe9a8' : '#ffc0c8'); }
  },
  live(ctx, t, { b }) {
    // Echoes of yourself, standing where you stand.
    const PLACES = [[92, 140], [190, 140], [74, 148], [206, 149], [110, 134], [171, 134], [58, 156], [224, 157], [140, 131]];
    for (let i = 0; i < b; i++) {
      const [x, y] = PLACES[i], s = 0.8 + (y - 130) * 0.035, breath = Math.sin(t * 1.1 + i * 0.4) * 0.3, a = 0.62 + 0.2 * Math.sin(t * 0.7 + i * 1.9);
      glow(ctx, x, y - 9 * s, 15 * s, '#fff0c0', 0.5 * a);
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
      ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.moveTo(-3.4, 0); ctx.quadraticCurveTo(-4, -12 - breath, 0, -13 - breath); ctx.quadraticCurveTo(4, -12 - breath, 3.4, 0); ctx.closePath(); ctx.fill(); disc(ctx, 0, -16 - breath, 2.5, '#fff6dc');
      ctx.restore();
    }
    for (let i = 0; i < 26; i++) { const age = wrap(t * 0.05 + i * 0.29, 1); glow(ctx, (i * 71) % W + Math.sin(t * 0.3 + i) * 9, 178 - age * 150, 1.8, ['#ffe6a8', '#ffc8d8', '#c8d8ff'][i % 3], 0.85 * Math.sin(age * Math.PI)); }
  },
};
