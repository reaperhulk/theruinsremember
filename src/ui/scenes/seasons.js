// Three smaller festivals than midwinter, so that every season brings one:
// the planting in March, midsummer in June and the lanterns at the end of
// October. Like midwinter, they change nothing but how the place looks and
// what is said there.
import { H, W, disc, glow, line, poly, rgba, seeded, wrap } from './kit.js';
import { STRINGS, isMidwinter, onString } from './midwinter.js';

// Month (from 0), first day, last day.
const DAYS = { planting: [[2, 17, 26]], midsummer: [[5, 17, 26]], lanterns: [[9, 25, 31], [10, 1, 2]] };

export function festivalOf(date = new Date()) {
  if (isMidwinter(date)) return 'midwinter';
  const month = date.getMonth(), day = date.getDate();
  return Object.keys(DAYS).find(id => DAYS[id].some(([m, from, to]) => m === month && day >= from && day <= to)) ?? null;
}

const PETALS = ['#ffd6e4', '#fff2b8', '#f7a8c0', '#c9b8ff', '#ffffff'];
// Where there is air for a petal to fall through.
const AIRY = { 1: 34, 2: 22, 3: 16, 10: 34 };
// At the feet of the columns, and here and there in front of the ring.
const BEDS = [[36, 143, 7], [56, 145, 6], [70, 136, 4], [207, 136, 4], [224, 144, 6], [246, 143, 6], [22, 166, 6], [68, 176, 5], [150, 177, 5], [214, 176, 6], [262, 165, 6]];

function drawPlanting(ctx, t, era, calm) {
  const rng = seeded(311), clock = calm ? 40 : t;
  for (const [x, y, count] of BEDS) {
    for (let i = 0; i < count; i++) {
      const at = x + (rng() - 0.5) * 17, foot = y + rng() * 3, tall = 3.4 + rng() * 3.6, color = PETALS[Math.floor(rng() * PETALS.length)];
      const top = at + Math.sin(clock * 0.9 + at) * 0.5;
      line(ctx, [[at, foot], [top, foot - tall]], '#4d8a4a', 0.5);
      line(ctx, [[at, foot - tall * 0.35], [at + (i % 2 ? 1.6 : -1.6), foot - tall * 0.6]], '#5fa055', 0.6);
      for (let p = 0; p < 5; p++) disc(ctx, top + Math.cos(p * 1.257) * 0.95, foot - tall + Math.sin(p * 1.257) * 0.8, 0.72, color);
      disc(ctx, top, foot - tall, 0.6, '#e8a83a');
    }
  }
  for (let i = 0; i < (AIRY[era] ?? 0); i++) {
    const speed = 5 + rng() * 5, phase = rng() * 6.3;
    const x = wrap(rng() * W + clock * 5 + Math.sin(clock * 0.8 + phase) * 7, W + 8) - 4, y = wrap(rng() * H + clock * speed, H + 6) - 3;
    ctx.save(); ctx.translate(x, y); ctx.rotate(clock * 0.9 + phase); ctx.fillStyle = PETALS[i % 3];
    ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(0, 0, 1.15, 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

const BLOOMS = ['#ffcf5a', '#ff8f6b', '#fff4d0', '#e87aa8'];
function drawMidsummer(ctx, t, era, calm) {
  const rng = seeded(613), clock = calm ? 40 : t;
  // Leaves all along the string, with a flower every so often.
  let n = 0;
  for (const string of STRINGS) {
    const steps = string[5] * 5;
    line(ctx, Array.from({ length: 25 }, (_, i) => onString(string, i / 24)), '#2f5a34', 0.8);
    for (let i = 1; i < steps; i++, n++) {
      const [x, y] = onString(string, i / steps);
      const lean = (i % 2 ? 0.9 : -0.9) + rng() * 0.4;
      ctx.fillStyle = i % 3 ? '#5c9a4e' : '#7dba5e';
      ctx.beginPath(); ctx.ellipse(x, y + 0.7, 1.7, 0.7, lean, 0, Math.PI * 2); ctx.fill();
      if (n % 5 === 2) { const color = BLOOMS[Math.floor(n / 5) % BLOOMS.length]; for (let p = 0; p < 5; p++) disc(ctx, x + Math.cos(p * 1.257) * 1.15, y + 1 + Math.sin(p * 1.257) * 1.15, 0.85, color); disc(ctx, x, y + 1, 0.7, '#8a5a2a'); }
    }
  }
  // Fireflies, or whatever it is out there that comes to a garland.
  for (let i = 0; i < 26; i++) {
    const phase = rng() * 6.3, x = 14 + rng() * (W - 28) + Math.sin(clock * (0.23 + rng() * 0.2) + phase) * 12, y = 98 + rng() * 74 + Math.sin(clock * (0.31 + rng() * 0.2) + phase * 2) * 7;
    const lit = Math.max(0, Math.sin(clock * (0.8 + (i % 4) * 0.17) + phase)) ** 2;
    glow(ctx, x, y, 4.2, '#e8ff8a', 0.75 * lit); disc(ctx, x, y, 0.45, rgba('#fbffd0', 0.25 + 0.75 * lit));
  }
}

// Where the carved lanterns stand, and how big each one is. The parcel's place stays free.
const GOURDS = [[30, 157, 1.15], [47, 87, 0.7], [62, 172, 1], [140, 175.5, 1.25], [216, 92, 0.75], [222, 171, 1.05], [252, 156, 1.1]];
function drawLanterns(ctx, t, era, calm) {
  GOURDS.forEach(([x, y, size], n) => {
    const flicker = calm ? 0.9 : 0.8 + 0.2 * Math.sin(t * 5.3 + n * 2.1) * Math.sin(t * 3.1 + n);
    glow(ctx, x, y - 3 * size, 19 * size, '#ff9a3c', 0.5 * flicker, 0.8);
    ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0.2, 6, 1.2, 0, 0, Math.PI * 2); ctx.fill();
    for (const [at, wide, color] of [[-3, 2.6, '#a84a18'], [3, 2.6, '#96400f'], [-1.6, 2.8, '#cc6420'], [1.6, 2.8, '#bb5718'], [0, 2.4, '#e07a2a']]) { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(at, -3.6, wide, 3.7, 0, 0, Math.PI * 2); ctx.fill(); }
    line(ctx, [[0, -7], [0.7, -8.8]], '#5a6a30', 1.1);
    ctx.fillStyle = rgba('#ffe9a0', 0.75 + 0.25 * flicker);
    // Every face is somebody's own work.
    if (n % 3 === 0) { poly(ctx, [[-3, -4], [-1.8, -5.8], [-0.8, -4]], ctx.fillStyle); poly(ctx, [[3, -4], [1.8, -5.8], [0.8, -4]], ctx.fillStyle); }
    else if (n % 3 === 1) { ctx.beginPath(); ctx.arc(-1.9, -4.7, 0.95, 0, 7); ctx.arc(1.9, -4.7, 0.95, 0, 7); ctx.fill(); }
    else { ctx.fillRect(-3, -5.1, 2, 0.8); ctx.beginPath(); ctx.arc(1.9, -4.7, 1, 0, 7); ctx.fill(); }
    poly(ctx, n % 2 ? [[-3.2, -2.9], [-1.5, -2], [0, -2.7], [1.5, -2], [3.2, -2.9], [1.6, -0.9], [-1.6, -0.9]] : [[-3, -2.9], [3, -2.9], [1.7, -1], [0.7, -1], [0.7, -1.8], [-0.4, -1.8], [-0.4, -1], [-1.7, -1]], ctx.fillStyle);
    ctx.restore();
  });
}

export const FESTIVALS = { planting: drawPlanting, midsummer: drawMidsummer, lanterns: drawLanterns };
